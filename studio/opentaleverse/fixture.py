"""Synthetic browser fixtures; never part of the editorial source or a release."""

import io
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw

from .content import digest, json_bytes, validate_schema, write
from .export import asset_url
from .sound import command, pack_clips


def create(output):
    def save(directory, prefix, extension, data):
        url = asset_url(directory, prefix, extension, data)
        write(output / url[1:], data)
        return url

    def art(width, height, color):
        image = Image.new("RGB", (width, height), color)
        ImageDraw.Draw(image).ellipse((20, 20, 130, 130), fill="#fff6db")
        data = io.BytesIO()
        image.save(data, "WEBP")
        return {
            "url": save("media", "", "webp", data.getvalue()), "width": width, "height": height,
            "alt": "Círculo de teste", "credit": "Fixture gerada localmente", "license": "CC0",
        }

    def render_tone(frequency, seconds):
        with TemporaryDirectory() as temporary:
            target = Path(temporary) / "fixture.mp3"
            command(
                "ffmpeg", "-v", "error", "-f", "lavfi", "-i",
                f"sine=frequency={frequency}:duration={seconds}:sample_rate=24000",
                "-c:a", "libmp3lame", str(target),
            )
            return target.read_bytes()

    def tone(frequency, seconds):
        return save("media", "", "mp3", render_tone(frequency, seconds))

    can, build = render_tone(380, 1), render_tone(440, 1)
    name, heading = render_tone(520, 1), render_tone(640, 1)
    vocabulary = pack_clips({digest(data): data for data in (can, build)}, save)
    titles = pack_clips({digest(data): data for data in (name, heading)}, save)

    scenes = [
        {
            "id": "door", "title": "A Yellow Door", "titlePt": "Uma porta amarela", "image": art(320, 240, "#b6a2d2"),
            "titleAudio": titles[digest(heading)],
            "narration": {"url": tone(220, 6), "durationMs": 6000, "voice": "fixture: tom de teste"},
            "sentences": [
                {
                    "id": "ability", "en": "“I can build a house,” says Jo. It's next to a very big yellow door.",
                    "pt": "“Eu sei construir uma casa”, diz Jo. Ela fica perto de uma porta amarela bem grande.",
                    "cue": {"startMs": 0, "endMs": 2600},
                    "words": [
                        {"id": "can-verb", "start": 3, "end": 6, "meaning": "consigo", "audio": vocabulary[digest(can)]},
                        {"id": "build", "start": 7, "end": 20, "meaning": "construir uma casa", "audio": vocabulary[digest(build)]},
                    ],
                },
                {
                    "id": "object", "en": "Jo has a can of paint.", "pt": "Jo tem uma lata de tinta.",
                    "cue": {"startMs": 3000, "endMs": 6000},
                    "words": [{"id": "can-noun", "start": 9, "end": 12, "meaning": "lata", "audio": tone(580, 1)}],
                },
            ],
        },
        {
            "id": "key", "title": "Uma chave", "image": art(320, 240, "#99b69a"), "titleAudio": tone(700, 1),
            "narration": {"url": tone(330, 3), "durationMs": 3000, "voice": "fixture: tom de teste"},
            "sentences": [{
                "id": "key", "en": "Jo has a key.", "pt": "Jo tem uma chave.", "words": [],
                "cue": {"startMs": 0, "endMs": 3000},
            }],
        },
    ]
    books = []
    for book_id, title in (("yellow-door", "The Yellow Door"), ("green-door", "The Green Door")):
        book = {
            "id": book_id, "title": title, "titlePt": "Uma porta", "level": "A1",
            "description": "História sintética de teste.", "cover": art(320, 400, "#b6a2d2"),
        }
        story = {
            "schemaVersion": 1, "version": "1.0.0", "license": "CC0", **book, "scenes": scenes,
            "titleAudio": titles[digest(name)],
            "sources": [{"title": "Fixture", "url": "https://example.org/", "license": "CC0"}],
        }
        validate_schema(story, "Story")
        books.append({**book, "story": save("data", f"{book_id}.", "json", json_bytes(story))})
    catalog = {"schemaVersion": 1, "books": books}
    validate_schema(catalog, "Catalog")
    write(output / "catalog.json", json_bytes(catalog))
