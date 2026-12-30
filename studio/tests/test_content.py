import io
import shutil
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

from PIL import Image, ImageDraw

from opentaleverse.banner import HEIGHT, MAX_BYTES, WIDTH, import_banner, load_banner
from opentaleverse.content import SOURCE, InvalidContent, annotations, json_bytes, load_story, read_json, write
from opentaleverse.export import asset_url, export, story_projection
from opentaleverse.sound import TITLES_RECORD, pack_clips, publish_vocabulary
from opentaleverse.static import SITE, generated, scan

TEMPLATE = b"<head><!-- page --><title>x</title><!-- /page --></head><!-- loading --><!-- /loading -->"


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

    def test_audio_packs_grow_only_after_the_first_scene_to_fit_the_story_budget(self):
        groups = [{f"{group}-{index}": bytes([index]) * (56 * 1024) for index in range(4)}
                  for group in ("first", "later", "titles")]
        # A primeira cena e os títulos mantêm quatro blocos cada. Só a cena intermediária varia.
        cases = (
            (53, [56] * 4, ""),  # 65 arquivos sem agrupar
            (55, [112, 112], "128 KiB (65 arquivos)"),
            (56, [224], "224 KiB (65 arquivos)"),
            (57, [224], "Aviso: story usa 66 arquivos, acima de 65"),
        )
        for other_files, middle_sizes, message in cases:
            with self.subTest(other_files=other_files):
                blocks = []

                def emit(_directory, _prefix, _extension, data):
                    blocks.append(data)
                    return str(len(blocks))

                with redirect_stdout(io.StringIO()) as output:
                    published = publish_vocabulary(groups, emit, other_files, "story")
                sizes = [56] * 4 + middle_sizes + [56] * 4
                self.assertEqual([len(block) for block in blocks], [size * 1024 for size in sizes])
                self.assertEqual(published.keys(), {key for group in groups for key in group})
                if message:
                    self.assertIn(message, output.getvalue())
                else:
                    self.assertEqual(output.getvalue(), "")

    def test_build_requires_complete_media_and_development_does_not(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary) / "the-three-little-pigs"
            shutil.copytree(SOURCE / folder.name, folder, ignore=shutil.ignore_patterns("media", "originals"))
            with patch("opentaleverse.export.folders", return_value=[folder]):
                with self.assertRaisesRegex(InvalidContent, "pendente"):
                    export(strict=True)
                catalog, _ = export(strict=False)
            self.assertEqual([book["id"] for book in catalog["books"]], [folder.name])

    def test_titles_need_current_audio_in_the_build_but_not_in_development(self):
        with tempfile.TemporaryDirectory() as temporary:
            folder = Path(temporary) / "the-three-little-pigs"
            shutil.copytree(SOURCE / folder.name, folder, ignore=shutil.ignore_patterns("originals", "voice-samples"))
            story = story_projection(folder, asset_url, strict=True)
            self.assertIn("titleAudio", story)
            self.assertTrue(all("titleAudio" in scene for scene in story["scenes"]))

            draft = read_json(folder / "story.json")
            draft["scenes"][0]["titleSpeech"] = "Another way to say it"
            write(folder / "story.json", json_bytes(draft))
            with self.assertRaisesRegex(InvalidContent, "Regenere o áudio dos títulos"):
                story_projection(folder, asset_url, strict=True)
            with patch("opentaleverse.sound.print", create=True):
                story = story_projection(folder, asset_url, strict=False)
            self.assertNotIn("titleAudio", story["scenes"][0])
            self.assertIn("titleAudio", story["scenes"][1])
            self.assertNotIn(b"titleSpeech", json_bytes(story))

            (folder / "media" / "audio" / TITLES_RECORD).unlink()
            with self.assertRaisesRegex(InvalidContent, "áudio dos títulos pendente"):
                story_projection(folder, asset_url, strict=True)
            self.assertNotIn("titleAudio", story_projection(folder, asset_url, strict=False))

    def test_audio_is_inspected_on_export_but_not_when_only_comparing_hashes(self):
        with patch("opentaleverse.export.folders", return_value=[SOURCE / "the-three-little-pigs"]):
            with patch("opentaleverse.sound.command", side_effect=InvalidContent("áudio inválido")) as command:
                export(strict=True, check_audio=False)
                command.assert_not_called()
                with self.assertRaisesRegex(InvalidContent, "áudio inválido"):
                    export(strict=True)

    def test_build_requires_a_story(self):
        with patch("opentaleverse.export.folders", return_value=[]):
            with self.assertRaisesRegex(InvalidContent, "Nenhuma história"):
                export(strict=True)

    def test_page_metadata_is_escaped_and_rendering_is_stable(self):
        origin = read_json(SITE)["origin"]
        book = {"id": "sample", "title": 'A "Door"', "titlePt": r"Porta <azul> & \1", "level": "A1",
                "description": "Uma <porta> & duas chaves."}
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            write(output / "index.html", TEMPLATE)
            write(output / "catalog.json", json_bytes({"schemaVersion": 1, "books": [book]}))
            files = generated(output)
            page = files["historia/sample/index.html"].decode()
            self.assertIn(r"<title>Porta &lt;azul&gt; &amp; \1 em inglês", page)
            self.assertIn("A &quot;Door&quot;", page)
            self.assertIn(f'<link rel="canonical" href="{origin}/historia/sample/">', page)
            self.assertIn("story-loading", page)
            self.assertIn(b"shelf-loading", files["index.html"])
            directory = files["historias/index.html"].decode()
            self.assertIn('<a href="/historia/sample/">', directory)
            self.assertIn('<strong lang="en-US">A &quot;Door&quot;</strong>', directory)
            self.assertIn(r"Porta &lt;azul&gt; &amp; \1", directory)
            self.assertIn('<p>Uma &lt;porta&gt; &amp; duas chaves.</p>', directory)
            self.assertIn(f"<loc>{origin}/historias/</loc>".encode(), files["sitemap.xml"])
            self.assertNotIn(b'role="status"', files["privacidade/index.html"])
            self.assertIn(f"<loc>{origin}/historia/sample/</loc>".encode(), files["sitemap.xml"])
            # A verificação do build refaz as páginas a partir do index.html já preenchido.
            write(output / "index.html", files["index.html"])
            self.assertEqual(generated(output), files)

    def test_static_scan_counts_shared_files_toward_the_build_limit(self):
        with tempfile.TemporaryDirectory() as temporary, patch("opentaleverse.static.MAX_FILES", 2):
            output = Path(temporary)
            write(output / "historia/sample/index.html", TEMPLATE)
            write(output / "media/sample.webp", b"image")
            files, _ = scan(output)
            self.assertEqual(len(files), 2)
            write(output / "catalog.json", b"{}")
            with self.assertRaisesRegex(InvalidContent, "Dist excede 2 arquivos"):
                scan(output)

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


def png(width, height, color="#283fb5"):
    image = Image.new("RGB", (width, height), color)
    ImageDraw.Draw(image).ellipse((width // 3, height // 4, 2 * width // 3, 3 * height // 4), fill="#fff6db")
    data = io.BytesIO()
    image.save(data, "PNG")
    return data.getvalue()


class BannerTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.brand = Path(temporary.name)
        for patcher in (patch("opentaleverse.banner.BRAND", self.brand), patch("opentaleverse.banner.print", create=True)):
            patcher.start()
            self.addCleanup(patcher.stop)

    def original(self, data):
        write(self.brand / "originals" / "banner.png", data)

    def test_import_crops_from_the_center_and_records_rights(self):
        self.assertIsNone(load_banner())
        self.original(png(1536, 1024))
        import_banner("Crédito de teste", "CC BY 4.0")
        data, info = load_banner()
        with Image.open(io.BytesIO(data)) as picture:
            self.assertEqual((picture.format, picture.size), ("JPEG", (WIDTH, HEIGHT)))
            # O círculo central sobrevive ao recorte: o miolo é claro e a borda é azul.
            self.assertGreater(sum(picture.getpixel((WIDTH // 2, HEIGHT // 2))), 600)
            self.assertLess(sum(picture.getpixel((5, 5))), 400)
        self.assertLessEqual(len(data), MAX_BYTES)
        self.assertEqual((info["credit"], info["license"]), ("Crédito de teste", "CC BY 4.0"))
        self.assertEqual([path.name for path in (self.brand / "media").glob("*.jpg")], [f"{info['sha256']}.jpg"])

    def test_reimport_keeps_only_the_current_banner(self):
        self.original(png(1536, 1024))
        import_banner("Crédito", "CC BY 4.0")
        first = load_banner()[1]["sha256"]
        self.original(png(1536, 1024, "#c4d6ac"))
        import_banner("Crédito", "CC BY 4.0")
        second = load_banner()[1]["sha256"]
        self.assertNotEqual(first, second)
        self.assertEqual([path.name for path in (self.brand / "media").glob("*.jpg")], [f"{second}.jpg"])

    def test_import_rejects_wrong_sizes_missing_rights_and_oversized_files(self):
        cases = [
            (png(1000, 600), "pelo menos"),
            (png(1200, 1200), "proporção"),
            (png(3000, 1000), "proporção"),
        ]
        for data, message in cases:
            with self.subTest(message=message):
                self.original(data)
                with self.assertRaisesRegex(InvalidContent, message):
                    import_banner("Crédito", "CC BY 4.0")
        self.original(png(1536, 1024))
        with self.assertRaisesRegex(InvalidContent, "Registre origem"):
            import_banner(" ", "CC BY 4.0")
        with patch("opentaleverse.banner.MAX_BYTES", 100):
            with self.assertRaisesRegex(InvalidContent, "mesmo com qualidade"):
                import_banner("Crédito", "CC BY 4.0")
        self.assertIsNone(load_banner())
        (self.brand / "originals" / "banner.png").write_bytes(b"nao e uma imagem")
        with self.assertRaises(Exception):
            import_banner("Crédito", "CC BY 4.0")

    def test_load_rejects_a_changed_original_or_a_tampered_file(self):
        self.original(png(1536, 1024))
        import_banner("Crédito", "CC BY 4.0")
        self.original(png(1536, 1024, "#c4d6ac"))
        with self.assertRaisesRegex(InvalidContent, "Reimporte o banner alterado"):
            load_banner()
        (self.brand / "originals" / "banner.png").unlink()
        info = read_json(self.brand / "media" / "banner.json")
        (self.brand / "media" / f"{info['sha256']}.jpg").write_bytes(b"adulterado")
        with self.assertRaisesRegex(InvalidContent, "Mídia alterada"):
            load_banner()


class SharePreviewTests(unittest.TestCase):
    cover = {"url": "/media/cover.webp", "width": 640, "height": 800, "alt": "Capa de teste", "credit": "x", "license": "y"}

    def pages(self, banner):
        books = [
            {"id": "with-cover", "title": "One", "titlePt": "Um", "level": "A1", "description": "Primeira.", "cover": self.cover},
            {"id": "no-cover", "title": "Two", "titlePt": "Dois", "level": "A1", "description": "Segunda."},
        ]
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            write(output / "index.html", TEMPLATE)
            write(output / "catalog.json", json_bytes({"schemaVersion": 1, "books": books}))
            with patch("opentaleverse.static.load_banner", return_value=banner):
                return generated(output)

    def test_site_banner_is_used_by_home_and_privacy_but_stories_keep_their_covers(self):
        origin = read_json(SITE)["origin"]
        image = io.BytesIO()
        Image.new("RGB", (WIDTH, HEIGHT), "#283fb5").save(image, "JPEG")
        data = image.getvalue()
        files = self.pages((data, {"width": WIDTH, "height": HEIGHT}))
        url = asset_url("media", "", "jpg", data)
        self.assertEqual(files[url[1:]], data)
        banner = [
            f'<meta property="og:image" content="{origin}{url}">',
            f'<meta property="og:image:width" content="{WIDTH}">',
            f'<meta name="twitter:image" content="{origin}{url}">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]
        for page in ("index.html", "historias/index.html", "privacidade/index.html", "historia/no-cover/index.html"):
            for tag in banner:
                self.assertIn(tag, files[page].decode(), page)
        story = files["historia/with-cover/index.html"].decode()
        self.assertIn(f'<meta property="og:image" content="{origin}/media/cover.webp">', story)
        self.assertIn('<meta name="twitter:card" content="summary">', story)
        self.assertNotIn(url, story)

    def test_without_a_banner_the_first_cover_is_the_preview(self):
        origin = read_json(SITE)["origin"]
        files = self.pages(None)
        cover = f'<meta property="og:image" content="{origin}/media/cover.webp">'
        for page in ("index.html", "historias/index.html", "privacidade/index.html", "historia/with-cover/index.html", "historia/no-cover/index.html"):
            self.assertIn(cover, files[page].decode(), page)
        self.assertFalse([name for name in files if name.endswith(".jpg")])
