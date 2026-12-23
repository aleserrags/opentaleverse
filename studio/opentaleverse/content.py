import hashlib
import json
import re
from pathlib import Path
from tempfile import NamedTemporaryFile

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "content-source"
SCHEMA = json.loads((ROOT / "schemas/content-v1.schema.json").read_text())
ID = re.compile(SCHEMA["$defs"]["Id"]["pattern"])
SHA = re.compile(r"[a-f0-9]{64}")


class InvalidContent(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise InvalidContent(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode()


def read_json(path):
    require(path.is_file() and not path.is_symlink(), f"Arquivo esperado: {path}")
    return json.loads(path.read_text())


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as file:
        temporary = Path(file.name)
    try:
        temporary.write_bytes(data)
        temporary.chmod(0o644)
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


def validate_schema(value, name):
    schema = {key: definition for key, definition in SCHEMA.items() if key != "oneOf"}
    schema["$ref"] = f"#/$defs/{name}"
    error = next(Draft202012Validator(schema, format_checker=FormatChecker()).iter_errors(value), None)
    if error is not None:
        raise InvalidContent(f"{name}: {error.json_path}: {error.message}")


def unique(items, location):
    ids = [item["id"] for item in items]
    require(len(ids) == len(set(ids)), f"IDs repetidos em {location}")


def annotations(sentence, *, full_coverage=False):
    """Compile editorial selectors to half-open Unicode code point offsets."""
    text = sentence["en"]
    words = []
    unique(sentence["words"], sentence["id"])
    for word in sentence["words"]:
        match = word["match"]
        # Apostrophes between word characters join a contraction; quotes do not.
        matches = list(re.finditer(rf"(?<!\w)(?<!\w['’]){re.escape(match)}(?!\w)(?!['’]\w)", text))
        index = word.get("occurrence", 1)
        require(
            len(matches) >= index and ("occurrence" in word or len(matches) == 1),
            f"{sentence['id']}/{word['id']}: seletor ausente ou ambíguo: {match!r}",
        )
        start, end = matches[index - 1].span()
        words.append({"id": word["id"], "meaning": word["meaning"], "start": start, "end": end})
    words.sort(key=lambda word: word["start"])
    require(
        all(left["end"] <= right["start"] for left, right in zip(words, words[1:])),
        f"{sentence['id']}: anotações sobrepostas",
    )
    if full_coverage:
        cursor = 0
        spans = [(word["start"], word["end"]) for word in words]
        for start, end in [*spans, (len(text), len(text))]:
            gap = text[cursor:start]
            require(
                not any(character.isalnum() for character in gap),
                f"{sentence['id']}: vocabulário sem anotação: {gap.strip()!r}",
            )
            cursor = end
    return words


def load_story(folder):
    story = read_json(folder / "story.json")
    validate_schema(story, "EditorialStory")
    require(story["id"] == folder.name, f"{folder}: ID difere do nome do diretório")
    unique(story["scenes"], story["id"])
    for scene in story["scenes"]:
        unique(scene["sentences"], scene["id"])
        for sentence in scene["sentences"]:
            annotations(sentence)
    images = read_json(folder / "images.json")
    image_ids = dict.fromkeys([story["cover"], *(scene["image"] for scene in story["scenes"])])
    require(isinstance(images, dict) and images.keys() == image_ids.keys(), f"{folder}: referências de imagem divergentes")
    for order, image_id in enumerate(image_ids, start=1):
        image = images[image_id]
        require(
            isinstance(image, dict)
            and image.get("original") == f"{image_id}.png"
            and image.get("prompt") in (f"prompts/{order:02d}-{image_id}.md", f"prompts/{image_id}.md")
            and (folder / image["prompt"]).is_file()
            and isinstance(image.get("alt"), str) and image["alt"].strip()
            and all(type(image.get(key)) is int and image[key] > 0 for key in ("width", "height")),
            f"{folder}: pedido de imagem inválido: {image_id}",
        )
    return story, images


def folders():
    return sorted(folder for folder in SOURCE.iterdir() if folder.is_dir() and (folder / "story.json").is_file())


def scene_fingerprint(scene):
    return digest(json_bytes(scene["sentences"]))


def title_fingerprint(item):
    """item é a história ou uma cena: o áudio do título depende do título e da forma de síntese."""
    return digest(json_bytes({key: item[key] for key in ("title", "titleSpeech") if key in item}))


def asset(path, checksum):
    require(isinstance(checksum, str) and SHA.fullmatch(checksum), f"SHA-256 inválido: {path}")
    require(not path.parent.is_symlink() and not path.is_symlink() and path.is_file(), f"Mídia ausente: {path}")
    require(path.stat().st_size <= 20 * 1024**2, f"Mídia excede 20 MiB: {path}")
    data = path.read_bytes()
    require(digest(data) == checksum, f"Mídia alterada: {path}")
    return data
