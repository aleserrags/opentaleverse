import re
from concurrent.futures import ThreadPoolExecutor

from .content import (
    InvalidContent, annotations, digest, folders, json_bytes, load_story, read_json, require, validate_schema, write,
)
from .images import project_image
from .sound import project_audio, project_titles, publish_vocabulary

# Detect common credential encodings independently of the export allowlist.
SECRET = re.compile(
    rb"-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})"
    rb"|(?:AKIA|ASIA)[A-Z0-9]{16}|(?:CLOUDFLARE_API_TOKEN|AWS_SECRET_ACCESS_KEY)\s*[=:]\s*['\"]?[A-Za-z0-9_/+-]{16,}"
)


def reject_secrets(data, location):
    require(not SECRET.search(data), f"Possível credencial privada: {location}")


def asset_url(directory, prefix, extension, data):
    return f"/{directory}/{prefix}{digest(data)[:32]}.{extension}"


def story_projection(folder, emit, strict, inspect=None):
    draft, images = load_story(folder)
    release = {key: value for key, value in draft.items() if key not in ("cover", "scenes", "titleSpeech")}
    image_projection = {}
    for image_id, request in images.items():
        image, _ = project_image(folder, image_id, request, emit, strict, cover=image_id == draft["cover"])
        image_projection[image_id] = image
    if cover := image_projection[draft["cover"]]:
        release["cover"] = cover
    scenes = []
    groups = []
    spoken = []
    for scene in draft["scenes"]:
        view = {key: scene[key] for key in ("id", "title")}
        if "titlePt" in scene:
            view["titlePt"] = scene["titlePt"]
        if image := image_projection[scene["image"]]:
            view["image"] = image
        narration, pronunciations, audio_record = project_audio(folder, scene, emit, strict, groups, inspect)
        if narration:
            view["narration"] = narration
        sentences = []
        for sentence in scene["sentences"]:
            sentence_id = sentence["id"]
            words = annotations(sentence, full_coverage=strict)
            for word in words:
                if checksum := pronunciations.get(sentence_id, {}).get(word["id"]):
                    spoken.append((word, checksum))
            rendered = {key: sentence[key] for key in ("id", "en", "pt")}
            if audio_record:
                rendered["cue"] = audio_record["cues"][sentence_id]
            sentences.append({**rendered, "words": words})
        scenes.append({**view, "sentences": sentences})
    titles = project_titles(folder, draft, strict, groups, inspect)
    # Fora os blocos, a história ocupa as ilustrações, as narrações, o próprio JSON e a página.
    other_files = (len({image["url"] for image in image_projection.values() if image})
                   + sum("narration" in scene for scene in scenes) + 2)
    vocabulary = publish_vocabulary(groups, emit, other_files, folder.name)
    for word, checksum in spoken:
        word["audio"] = vocabulary[checksum]
    if checksum := titles.get(None):
        release["titleAudio"] = vocabulary[checksum]
    for scene in scenes:
        if checksum := titles.get(scene["id"]):
            scene["titleAudio"] = vocabulary[checksum]
    release["scenes"] = scenes
    validate_schema(release, "Story")
    reject_secrets(json_bytes(release), folder.name)
    return release


def export(strict, output=None, check_audio=True):
    """Exporta todos os contos; strict exige as mídias e o vocabulário completos.

    No modo strict, ffprobe e ffmpeg analisam os áudios em paralelo. Use check_audio=False ao conferir
    um dist já compilado: a comparação dos hashes basta, e a análise ficou com a exportação que o gerou.
    """
    files = {}

    def emit(directory, prefix, extension, data):
        url = asset_url(directory, prefix, extension, data)
        path = url[1:]
        checksum = digest(data)
        require(files.get(path, checksum) == checksum, f"Colisão de nome: {path}")
        if output:
            destination = output / path
            if not destination.is_file() or destination.read_bytes() != data:
                write(destination, data)
        files[path] = checksum
        return url

    books = []
    checks = []
    pool = ThreadPoolExecutor()
    inspect = (lambda check, *args: checks.append(pool.submit(check, *args))) if strict and check_audio else None
    try:
        for folder in folders():
            story = story_projection(folder, emit, strict, inspect)
            book = {key: story[key] for key in ("id", "title", "titlePt", "level", "description")}
            if "cover" in story:
                book["cover"] = story["cover"]
            book["story"] = emit("data", f"{story['id']}.", "json", json_bytes(story))
            books.append(book)
        # Levanta a primeira falha na ordem dos contos, como na análise em série.
        for check in checks:
            check.result()
    finally:
        pool.shutdown(cancel_futures=True)

    if strict and not books:
        raise InvalidContent("Nenhuma história em content-source/.")
    catalog = {"schemaVersion": 1, "books": books}
    validate_schema(catalog, "Catalog")
    data = json_bytes(catalog)
    if output:
        write(output / "catalog.json", data)
    files["catalog.json"] = digest(data)
    return catalog, files
