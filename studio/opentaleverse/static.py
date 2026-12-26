import fcntl
import re
import shutil
import unicodedata
from contextlib import contextmanager
from datetime import date
from html import escape
from pathlib import Path

from .banner import load_banner
from .content import ROOT, digest, json_bytes, read_json, require, write
from .export import asset_url, export, reject_secrets

WORK = ROOT / ".work"
DIST = ROOT / "dist"
RECEIPT = WORK / "dist-receipt.json"
MAX_FILES = 18_000
MAX_BYTES = 20 * 1024**2
BUNDLE = re.compile(r"assets/(?:index)-[a-f0-9]{16}\.(?:js|css)")
SITE = ROOT / "apps/web/src/site.json"
HEAD = re.compile(r"<!-- page -->.*?<!-- /page -->", re.S)
LOADING = re.compile(r"<!-- loading -->.*?<!-- /loading -->", re.S)
STATIC = {
    "_headers": "apps/web/static/_headers",
    "404.html": "apps/web/static/404.html",
    "favicon.svg": "apps/web/favicon.svg",
    "fonts.txt": "apps/web/static/fonts.txt",
}


def validate_config():
    wrangler = read_json(ROOT / "wrangler.jsonc")
    require(wrangler == {
        "name": wrangler.get("name"),
        "compatibility_date": wrangler.get("compatibility_date"),
        "workers_dev": False,
        "preview_urls": False,
        "assets": {
            "directory": "./dist", "html_handling": "auto-trailing-slash", "not_found_handling": "404-page",
        },
    }, "wrangler.jsonc: configuração divergente de Static Assets (workers.dev desativado)")
    name = wrangler["name"]
    compatibility = wrangler["compatibility_date"]
    require(isinstance(name, str) and re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", name),
            "wrangler.jsonc: nome de Worker inválido")
    require(isinstance(compatibility, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", compatibility)
            and date.fromisoformat(compatibility) <= date.today(),
            "wrangler.jsonc: data de compatibilidade inválida")


def scan(output):
    require(output.is_dir() and not output.is_symlink(), f"Saída ausente: {output}")
    files = {}
    total = 0
    for path in sorted(output.rglob("*")):
        name = path.relative_to(output).as_posix()
        require(not path.is_symlink() and not any(part.startswith(".") for part in Path(name).parts), f"Arquivo privado: {name}")
        if path.is_dir():
            continue
        require(path.is_file(), f"Recurso especial em dist: {name}")
        size = path.stat().st_size
        require(0 < size <= MAX_BYTES, f"Tamanho inválido: {name}: {size} bytes")
        total += size
        data = path.read_bytes()
        if path.suffix not in (".bin", ".mp3", ".webp", ".jpg"):
            reject_secrets(data, name)
        files[name] = digest(data)
        require(len(files) <= MAX_FILES, f"Dist excede {MAX_FILES:,} arquivos")
    return files, total


def render(template, site, path, title, description, image=None, loading=""):
    """Preenche os metadados e a tela inicial da rota sem depender do JavaScript."""
    url = site["origin"] + path
    properties = {
        "og:type": "website", "og:locale": "pt_BR", "og:site_name": site["name"],
        "og:title": title, "og:description": description, "og:url": url,
    }
    cards = {}
    if image:
        picture = site["origin"] + image["url"]
        properties |= {
            "og:image": picture, "og:image:width": str(image["width"]),
            "og:image:height": str(image["height"]), "og:image:alt": image["alt"],
        }
        # O X recorta o cartão grande em 2:1; capas verticais usam o cartão pequeno.
        cards = {
            "twitter:card": "summary_large_image" if image["width"] >= 1.5 * image["height"] else "summary",
            "twitter:image": picture, "twitter:image:alt": image["alt"],
        }
    block = "\n    ".join([
        "<!-- page -->",
        f"<title>{escape(title)} · {escape(site['name'])}</title>",
        f'<meta name="description" content="{escape(description)}">',
        f'<link rel="canonical" href="{escape(url)}">',
        *(f'<meta property="{name}" content="{escape(value)}">' for name, value in properties.items()),
        *(f'<meta name="{name}" content="{escape(value)}">' for name, value in cards.items()),
        "<!-- /page -->",
    ])
    html, count = HEAD.subn(lambda _: block, template)
    require(count == 1, "index.html: bloco de metadados ausente ou repetido")
    html, count = LOADING.subn(lambda _: f"<!-- loading -->{loading}<!-- /loading -->", html)
    require(count == 1, "index.html: bloco de carregamento ausente ou repetido")
    return html.encode()


def story_index(books, directory):
    """Índice navegável sem JavaScript, na ordem dos títulos em inglês."""
    def sort_key(book):
        text = unicodedata.normalize("NFD", book["title"].strip().casefold())
        return "".join(char for char in text if not unicodedata.combining(char))

    groups = {}
    for book in sorted(books, key=sort_key):
        initial = sort_key(book)[:1].upper()
        letter = initial if re.fullmatch("[A-Z]", initial) else "#"
        groups.setdefault(letter, []).append(book)

    parts = [
        '<main><article class="shell story-index" id="story-index">',
        f'<h1>{escape(directory["heading"])}</h1>',
        f'<p class="muted">{escape(directory["intro"])}</p>',
        '<nav aria-label="Ir para a letra">',
    ]
    anchors = {letter: "letra-" + (letter if letter != "#" else "outros") for letter in groups}
    for letter, anchor in anchors.items():
        parts.append(f'<a href="#{anchor}">{letter}</a>')
    parts.append('</nav>')
    for letter, entries in groups.items():
        parts.append(f'<section><h2 id="{anchors[letter]}" tabindex="-1">{letter}</h2><ul>')
        for book in entries:
            level = escape(book["level"])
            title_pt = escape(book["titlePt"])
            parts.append(
                f'<li><a href="/historia/{escape(book["id"])}/">'
                f'<strong lang="en-US">{escape(book["title"])}</strong>'
                f'<span class="book-title-pt">{title_pt}</span>'
                f'<span class="level-badge" data-level="{level}"><span class="visually-hidden">Nível </span>{level}</span>'
                '</a><details>'
                f'<summary><span class="visually-hidden">Sinopse de {title_pt}</span></summary>'
                f'<p>{escape(book["description"])}</p>'
                '</details></li>'
            )
        parts.append('</ul></section>')
    parts.append('</article></main>')
    return "\n".join(parts)


def generated(output):
    """Arquivos derivados do leitor compilado e do catálogo: páginas, sitemap, robots.txt e fixos."""
    site = read_json(SITE)
    books = read_json(output / "catalog.json")["books"]
    template = (output / "index.html").read_bytes().decode()
    texts = site["pages"]
    files = {}
    if banner := load_banner():
        data, info = banner
        alt = site.get("image", {}).get("alt")
        require(isinstance(alt, str) and alt.strip(), "site.json: informe o texto alternativo do banner em image.alt")
        url = asset_url("media", "", "jpg", data)
        files[url[1:]] = data
        share = {"url": url, "width": info["width"], "height": info["height"], "alt": alt}
    else:
        # Sem banner, a estante usa a primeira capa disponível como imagem de prévia.
        share = next((book["cover"] for book in books if "cover" in book), None)
    # Os mesmos fragmentos são usados pelo Vue enquanto aguarda os dados.
    loading = SITE.parent / "loading"
    shelf_loading = (loading / "shelf.html").read_text()
    if len({book["level"] for book in books}) < 2:
        # O filtro de nível só aparece na estante com dois níveis ou mais.
        shelf_loading = shelf_loading.replace('    <span class="level-choice skeleton"></span>\n', "")
    story_loading = (loading / "story.html").read_text()
    directory = story_index(books, texts["directory"])
    pages = [("/", texts["library"], share, shelf_loading), ("/historias/", texts["directory"], share, directory)]
    for book in books:
        story = {key: text.format(**book) for key, text in texts["story"].items()}
        pages.append((f"/historia/{book['id']}/", story, book.get("cover") or share, story_loading))
    pages.append(("/privacidade/", texts["privacy"], share, ""))
    files |= {
        f"{path[1:]}index.html": render(
            template, site, path, text["title"], text["description"], image=image, loading=fragment
        )
        for path, text, image, fragment in pages
    }
    locations = "".join(f"  <url><loc>{escape(site['origin'] + path)}</loc></url>\n" for path, *_ in pages)
    files["sitemap.xml"] = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{locations}</urlset>\n'
    ).encode()
    files["robots.txt"] = f"User-agent: *\nAllow: /\n\nSitemap: {site['origin']}/sitemap.xml\n".encode()
    for name, source in STATIC.items():
        files[name] = (ROOT / source).read_bytes()
    return files


def assemble(output):
    for name, data in generated(output).items():
        write(output / name, data)


def verify_output(output):
    validate_config()
    # O release já analisou o áudio; qualquer mudança desde então aparece na comparação dos hashes.
    catalog, expected = export(strict=True, check_audio=False)
    files, total = scan(output)
    require("index.html" in files, "Leitor não compilado")
    expected.update({name: digest(data) for name, data in generated(output).items()})
    bundles = {name: value for name, value in files.items() if BUNDLE.fullmatch(name)}
    require({Path(name).suffix for name in bundles} == {".js", ".css"} and len(bundles) == 2, "Bundle Vite incompleto")
    index_html = (output / "index.html").read_text()
    require(set(re.findall(r'(?:src|href)="/(assets/[^"]+)"', index_html)) == bundles.keys(), "HTML e bundle divergentes")
    expected.update(bundles)
    # O Vite renomeia as fontes com hash. Só aceite os originais locais usados pela folha de estilos.
    css = next(output / name for name in bundles if name.endswith(".css")).read_text()
    for family in ("fraunces", "nunito"):
        fonts = [name for name in files if re.fullmatch(rf"assets/{family}-[a-f0-9]{{16}}\.woff2", name)]
        require(len(fonts) == 1 and f"/{fonts[0]}" in css, f"Fonte ausente ou divergente: {family}")
        expected[fonts[0]] = digest((ROOT / f"apps/web/src/fonts/{family}.woff2").read_bytes())
    unexpected = files.keys() - expected.keys()
    require(not unexpected, f"Arquivos inesperados em dist: {', '.join(sorted(unexpected))}")
    require(files == expected, "Dist incompleto ou desatualizado em relação ao conteúdo")
    print(f"Static Assets: {len(files):,} arquivos; {total:,} bytes; {len(catalog['books'])} história(s)")
    return files


@contextmanager
def lock_dist():
    WORK.mkdir(exist_ok=True)
    with (WORK / "dist.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def finish(work):
    output = work / "output"
    with lock_dist():
        files = verify_output(output)
        previous = work / "previous-dist"
        if DIST.exists():
            require(DIST.is_dir() and not DIST.is_symlink(), "dist/ precisa ser um diretório")
            DIST.rename(previous)
        try:
            output.rename(DIST)
            write(RECEIPT, json_bytes(files))
        except OSError:
            if DIST.exists():
                DIST.rename(output)
            if previous.exists():
                previous.rename(DIST)
            raise


def verify(snapshot=None):
    with lock_dist():
        files = verify_output(DIST)
        require(files == read_json(RECEIPT), "Dist alterado após o build; execute ./run build novamente")
        if snapshot:
            shutil.copytree(DIST, snapshot)
            copied, _ = scan(snapshot)
            require(copied == files, "Dist mudou durante a cópia; execute ./run build novamente")
