import argparse
import shutil
import sys
import unittest
from pathlib import Path

from . import static
from .banner import import_banner, load_banner
from .content import ID, ROOT, SOURCE, load_story, read_json, require, write
from .export import export
from .images import import_image
from .sound import VOICES


def work_path(path):
    resolved = Path(path).resolve()
    require(resolved.is_relative_to(static.WORK) and resolved != static.WORK, f"Saída temporária inválida: {path}")
    return resolved


def arguments():
    parser = argparse.ArgumentParser(description="Studio local do OpenTaleVerse")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("validate", help="Valida schema, referências, vocabulário e mídias")
    sub.add_parser("export", help="Exporta o conteúdo para o desenvolvimento local em .content/")
    sub.add_parser("test", help="Roda os testes do Studio")
    for name in ("fixture", "release", "assemble", "finish", "clean-build"):
        sub.add_parser(name).add_argument("output")
    sub.add_parser("verify").add_argument("--snapshot")
    sub.add_parser("voice-samples", help="Gera três amostras de voz en-US do Kokoro").add_argument("story")
    audio = sub.add_parser("audio", help="Gera narração, marcas de tempo, vocabulário e títulos em CPU")
    audio.add_argument("story")
    selection = audio.add_mutually_exclusive_group()
    selection.add_argument("--scene", action="append", help="ID da cena; repita para selecionar várias")
    selection.add_argument("--titles", action="store_true", help="Gera só o nome da história e os títulos das cenas")
    audio.add_argument("--voice", choices=VOICES, default=VOICES[0])
    image = sub.add_parser("import-image", help="Otimiza um original PNG e registra os direitos")
    image.add_argument("story")
    image.add_argument("image")
    image.add_argument("--credit", required=True)
    image.add_argument("--license", required=True)
    banner = sub.add_parser("import-banner", help="Recorta o banner do site (1200 × 630, JPEG) e registra os direitos")
    banner.add_argument("--credit", required=True)
    banner.add_argument("--license", required=True)
    return parser.parse_args()


def main():
    args = arguments()
    cmd = args.command
    if cmd in ("validate", "export", "release"):
        output = ROOT / ".content" if cmd == "export" else work_path(args.output) if cmd == "release" else None
        catalog, files = export(strict=cmd != "export", output=output)
        if cmd == "export":
            title = read_json(static.SITE)["pages"]["directory"]["title"]
            write(output / "story-index.html", static.story_index(catalog["books"], title).encode())
        else:
            load_banner()
        print(f"{len(catalog['books'])} história(s), {len(files)} arquivo(s) validados.")
    elif cmd == "verify":
        static.verify(work_path(args.snapshot) if args.snapshot else None)
    elif cmd == "assemble":
        static.assemble(work_path(args.output))
    elif cmd == "finish":
        static.finish(work_path(args.output))
    elif cmd == "clean-build":
        shutil.rmtree(work_path(args.output), ignore_errors=False)
    elif cmd == "fixture":
        from .fixture import create
        create(work_path(args.output))
    elif cmd == "test":
        tests = unittest.defaultTestLoader.discover(str(ROOT / "studio/tests"))
        return 0 if unittest.TextTestRunner(verbosity=2).run(tests).wasSuccessful() else 1
    elif cmd == "import-banner":
        import_banner(args.credit, args.license)
    else:
        require(ID.fullmatch(args.story), "ID da história inválido")
        folder = SOURCE / args.story
        story, images = load_story(folder)
        if cmd == "import-image":
            require(args.image in images, f"Ilustração desconhecida: {args.image}")
            import_image(folder, args.image, images[args.image], args.credit, args.license, cover=args.image == story["cover"])
        elif cmd == "voice-samples":
            from .kokoro_audio import samples
            samples(folder)
        elif cmd == "audio":
            from .kokoro_audio import generate
            scenes = [scene for scene in story["scenes"] if not args.scene or scene["id"] in args.scene]
            require(not args.scene or set(args.scene) == {scene["id"] for scene in scenes}, "ID de cena desconhecido")
            generate(folder, args.voice, () if args.titles else scenes, None if args.scene else story)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, KeyError, TypeError, ValueError, ImportError) as error:
        print(f"Studio: {error}", file=sys.stderr)
        sys.exit(1)
