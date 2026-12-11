import io

from PIL import Image, ImageOps

from .content import ROOT, SHA, asset, digest, json_bytes, read_json, require, write

BRAND = ROOT / "brand"
WIDTH, HEIGHT = 1200, 630
MAX_BYTES = 250 * 1024
RECORD = "banner.json"


def import_banner(credit, license_name):
    """Recorta do centro o original em brand/originals/banner.png e publica um JPEG 1200 × 630 com registro de direitos."""
    require(credit.strip() and license_name.strip(), "Registre origem/autoria e direitos de publicação")
    original = BRAND / "originals" / "banner.png"
    require(original.is_file(), f"Salve a imagem em {original}")
    original_data = original.read_bytes()
    with Image.open(io.BytesIO(original_data)) as image:
        require(image.format == "PNG" and not getattr(image, "is_animated", False), f"PNG estático esperado: {original}")
        picture = ImageOps.exif_transpose(image).convert("RGB")
    require(
        picture.width >= WIDTH and picture.height >= HEIGHT and 1.4 <= picture.width / picture.height <= 2.2,
        f"banner: esperado pelo menos {WIDTH} × {HEIGHT} px, em proporção entre 1,4:1 e 2,2:1; "
        f"recebido {picture.width} × {picture.height}",
    )
    picture = ImageOps.fit(picture, (WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    data = b""
    for quality in range(90, 64, -5):
        output = io.BytesIO()
        picture.save(output, "JPEG", quality=quality, optimize=True, progressive=True)
        data = output.getvalue()
        if len(data) <= MAX_BYTES:
            break
    require(len(data) <= MAX_BYTES, f"banner: {len(data):,} bytes mesmo com qualidade {quality}; o limite é {MAX_BYTES:,}")
    checksum = digest(data)
    target = BRAND / "media"
    write(target / f"{checksum}.jpg", data)
    write(target / RECORD, json_bytes({
        "sha256": checksum, "originalSha256": digest(original_data), "credit": credit,
        "license": license_name, "width": WIDTH, "height": HEIGHT,
    }))
    # O Git guarda as versões anteriores; a pasta publicada mantém só o banner atual.
    for previous in target.glob("*.jpg"):
        if previous.name != f"{checksum}.jpg":
            previous.unlink()
    print(f"banner: {WIDTH} × {HEIGHT}, {len(data):,} bytes (qualidade {quality})")


def load_banner():
    """Banner publicado como (bytes, registro), ou None enquanto não houver importação."""
    target = BRAND / "media"
    record = target / RECORD
    if not record.is_file():
        return None
    info = read_json(record)
    checksum = info.get("sha256")
    require(isinstance(checksum, str) and SHA.fullmatch(checksum), f"{record}: SHA-256 inválido")
    require(
        all(isinstance(info.get(key), str) and info[key].strip() for key in ("credit", "license", "originalSha256")),
        f"{record}: registre origem, direitos e o SHA-256 do original",
    )
    original = BRAND / "originals" / "banner.png"
    if original.is_file():
        require(digest(original.read_bytes()) == info["originalSha256"], f"Reimporte o banner alterado: {original}")
    data = asset(target / f"{checksum}.jpg", checksum)
    require(len(data) <= MAX_BYTES, f"banner: {len(data):,} bytes; o limite é {MAX_BYTES:,}")
    with Image.open(io.BytesIO(data)) as picture:
        require(
            picture.format == "JPEG" and picture.size == (WIDTH, HEIGHT)
            and (info.get("width"), info.get("height")) == (WIDTH, HEIGHT),
            f"{record}: JPEG {WIDTH} × {HEIGHT} esperado",
        )
        picture.verify()
    return data, info
