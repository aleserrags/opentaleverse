import io
from math import gcd

from PIL import Image, ImageOps

from .content import SHA, asset, digest, json_bytes, read_json, require, write


def published_size(request, cover):
    width, height = request["width"], request["height"]
    units = gcd(width, height)
    aspect_width, aspect_height = width // units, height // units
    width_limit = 640 if cover else 960
    units = max(1, min(units, width_limit // aspect_width))
    return aspect_width * units, aspect_height * units


def import_image(folder, image_id, request, credit, license_name, *, cover):
    require(credit.strip() and license_name.strip(), "Registre origem/autoria e direitos de publicação")
    original = folder / "originals" / request["original"]
    require(original.is_file(), f"Salve a imagem em {original}")
    original_data = original.read_bytes()
    with Image.open(io.BytesIO(original_data)) as image:
        require(image.format == "PNG" and not getattr(image, "is_animated", False), f"PNG estático esperado: {original}")
        picture = ImageOps.exif_transpose(image)
        width, height = request["width"], request["height"]
        require(
            picture.width * height == picture.height * width and picture.width >= width,
            f"{image_id}: proporção ou resolução incorreta; esperado pelo menos {width} × {height}",
        )
        picture = picture.convert("RGB")
        picture.thumbnail(published_size(request, cover), Image.Resampling.LANCZOS)
        output = io.BytesIO()
        picture.save(output, "WEBP", quality=80, method=6)
    data = output.getvalue()
    target = folder / "media" / "images"
    checksum = digest(data)
    write(target / f"{checksum}.webp", data)
    write(target / f"{image_id}.json", json_bytes({
        "sha256": checksum, "originalSha256": digest(original_data), "credit": credit,
        "license": license_name, "width": picture.width, "height": picture.height,
    }))
    print(f"{image_id}: {picture.width} × {picture.height}, {len(data):,} bytes")


def project_image(folder, image_id, request, emit, strict, *, cover):
    target = folder / "media" / "images"
    record = target / f"{image_id}.json"
    if not record.exists():
        require(not strict, f"{folder.name}: ilustração pendente: {image_id}")
        return None, None
    info = read_json(record)
    checksum = info["sha256"]
    require(isinstance(checksum, str) and SHA.fullmatch(checksum), f"{record}: SHA-256 inválido")
    original = folder / "originals" / request["original"]
    if original.is_file():
        require(digest(original.read_bytes()) == info["originalSha256"], f"Reimporte a ilustração alterada: {original}")
    path = target / f"{checksum}.webp"
    data = asset(path, checksum)
    dimensions = (info["width"], info["height"])
    legacy_size = (request["width"], request["height"])
    with Image.open(io.BytesIO(data)) as picture:
        require(
            picture.format == "WEBP" and picture.size == dimensions
            and dimensions in (published_size(request, cover), legacy_size),
            f"{path}: WebP ou dimensões incompatíveis",
        )
        picture.verify()
    return {
        "url": emit("media", "", "webp", data),
        "alt": request["alt"],
        **{key: info[key] for key in ("width", "height", "credit", "license")},
    }, info
