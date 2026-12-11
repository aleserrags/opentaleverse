import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from opentaleverse.content import SOURCE, InvalidContent, annotations, json_bytes, load_story, read_json, write
from opentaleverse.export import export
from opentaleverse.sound import pack_clips
from opentaleverse.static import SITE, generated, scan


class EditorialTests(unittest.TestCase):
    def test_offsets_keep_quotes_whitespace_and_contractions(self):
        sentence = {
            "id": "example", "en": "🌿 “Let's go!”  A can. A can.",
            "words": [
                {"id": "second", "match": "can", "occurrence": 2, "meaning": "lata"},
                {"id": "expression", "match": "Let's go", "meaning": "vamos"},
            ],
        }
        first, second = annotations(sentence)
        self.assertEqual(sentence["en"][first["start"]:first["end"]], "Let's go")
        self.assertEqual(first["start"], 3)
        self.assertEqual(second["start"], sentence["en"].rfind("can"))

    def test_missing_ambiguous_and_overlapping_annotations_fail(self):
        cases = [["an"], ["can"], ["a can", "can."]]
        for matches in cases:
            with self.subTest(matches=matches):
                with self.assertRaises(InvalidContent):
                    annotations({
                        "id": "test", "en": "I can see a can.",
                        "words": [{"id": f"word-{index}", "match": match, "meaning": "Teste"} for index, match in enumerate(matches)],
                    })

    def test_quote_is_a_boundary_but_contraction_is_not(self):
        sentence = {
            "id": "quoted", "en": "'Let' is in Let's go.",
            "words": [{"id": "word", "match": "Let", "meaning": "deixar"}],
        }
        self.assertEqual(annotations(sentence)[0]["start"], 1)

    def test_full_vocabulary_coverage_requires_words_but_not_punctuation(self):
        sentence = {
            "id": "example", "en": "“Let me in, Pip!”",
            "words": [{"id": "let-me-in", "match": "Let me in", "meaning": "me deixe entrar"}],
        }
        self.assertEqual(len(annotations(sentence)), 1)
        with self.assertRaisesRegex(InvalidContent, "vocabulário sem anotação:.*Pip"):
            annotations(sentence, full_coverage=True)
        sentence["words"].append({"id": "pip", "match": "Pip", "meaning": "nome de um dos porquinhos"})
        self.assertEqual(len(annotations(sentence, full_coverage=True)), 2)

    def test_prompt_order_accepts_legacy_paths_and_rejects_wrong_numbers(self):
        story, images = load_story(SOURCE / "the-three-little-pigs")
        cover = images["cover"]
        cover["prompt"] = "prompts/cover.md"
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary) / story["id"]
            write(folder / "story.json", json_bytes(story))
            write(folder / "images.json", json_bytes(images))
            for image in images.values():
                write(folder / image["prompt"], b"Prompt de teste")
            self.assertEqual(load_story(folder), (story, images))

            cover["prompt"] = "prompts/02-cover.md"
            write(folder / "images.json", json_bytes(images))
            write(folder / cover["prompt"], b"Prompt de teste")
            with self.assertRaisesRegex(InvalidContent, "pedido de imagem inválido: cover"):
                load_story(folder)

    def test_audio_packs_preserve_bytes_and_keep_oversized_clips_individual(self):
        files = {}

        def emit(_directory, _prefix, extension, data):
            path = f"{len(files)}.{extension}"
            files[path] = data
            return path

        clips = {"first": b"abc", "second": b"defg", "third": b"ij", "large": b"0123456789"}
        with patch("opentaleverse.sound.MAX_PACK_BYTES", 8):
            packed = pack_clips(clips, emit)
        self.assertEqual(packed["first"]["url"], packed["second"]["url"])
        self.assertNotEqual(packed["second"]["url"], packed["third"]["url"])
        for key in ("first", "second", "third"):
            part = packed[key]
            start = part["startByte"]
            self.assertEqual(files[part["url"]][start:start + part["byteLength"]], clips[key])
        self.assertTrue(packed["large"].endswith(".mp3"))
        self.assertEqual(files[packed["large"]], clips["large"])

    def test_build_requires_complete_media_and_development_does_not(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary) / "the-three-little-pigs"
            shutil.copytree(SOURCE / folder.name, folder, ignore=shutil.ignore_patterns("media", "originals"))
            with patch("opentaleverse.export.folders", return_value=[folder]):
                with self.assertRaisesRegex(InvalidContent, "pendente"):
                    export(strict=True)
                catalog, _ = export(strict=False)
            self.assertEqual([book["id"] for book in catalog["books"]], [folder.name])

    def test_build_requires_a_story(self):
        with patch("opentaleverse.export.folders", return_value=[]):
            with self.assertRaisesRegex(InvalidContent, "Nenhuma história"):
                export(strict=True)

    def test_page_metadata_is_escaped_and_rendering_is_stable(self):
        origin = read_json(SITE)["origin"]
        book = {"id": "sample", "title": 'A "Door"', "titlePt": r"Porta <azul> & \1", "level": "A1", "description": "Uma porta."}
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            write(output / "index.html", b"<head><!-- page --><title>x</title><!-- /page --></head>")
            write(output / "catalog.json", json_bytes({"schemaVersion": 1, "books": [book]}))
            files = generated(output)
            page = files["historia/sample/index.html"].decode()
            self.assertIn(r"<title>Porta &lt;azul&gt; &amp; \1 em inglês", page)
            self.assertIn("A &quot;Door&quot;", page)
            self.assertIn(f'<link rel="canonical" href="{origin}/historia/sample/">', page)
            self.assertIn(f"<loc>{origin}/historia/sample/</loc>".encode(), files["sitemap.xml"])
            # A verificação do build refaz as páginas a partir do index.html já preenchido.
            write(output / "index.html", files["index.html"])
            self.assertEqual(generated(output), files)

    def test_static_scan_rejects_private_files_and_credentials(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            file = output / ".env"
            write(file, b"fixture")
            with self.assertRaisesRegex(InvalidContent, "privado"):
                scan(output)
            file.rename(output / "asset.js")
            write(output / "asset.js", b"-----BEGIN " + b"PRIVATE KEY-----")
            with self.assertRaisesRegex(InvalidContent, "credencial"):
                scan(output)
