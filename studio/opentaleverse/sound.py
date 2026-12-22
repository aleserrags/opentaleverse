import json
import subprocess

from .content import SHA, asset, read_json, require, scene_fingerprint

REPO = "hexgrad/Kokoro-82M"
REVISION = "f3ff3571791e39611d31c381e3a41a3af07b4987"
WEIGHTS_SHA = "496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4"
VOICES = ("af_heart", "af_bella", "am_michael")
RATE = 24_000
GAP_MS = 380
MAX_PACK_BYTES = 96 * 1024


def command(*args, input=None):
    result = subprocess.run(args, input=input, capture_output=True)
    require(result.returncode == 0, f"{args[0]}: {result.stderr.decode(errors='replace').strip()}")
    return result.stdout


def probe(data):
    info = json.loads(command(
        "ffprobe", "-v", "error", "-show_entries", "stream=codec_name,sample_rate,channels",
        "-of", "json", "pipe:0", input=data,
    ))
    require(
        info["streams"] == [{"codec_name": "mp3", "sample_rate": str(RATE), "channels": 1}],
        "Áudio deve ser MP3 mono a 24 kHz",
    )


def check_duration(source, duration_ms, record):
    # Decode from a seekable source so MP3 encoder padding is honored.
    decoded = command("ffmpeg", "-v", "error", "-i", str(source), "-f", "s16le", "pipe:1")
    require(abs(len(decoded) / 2 / RATE * 1000 - duration_ms) <= 1, f"{record}: duração não corresponde ao MP3")


def pack_clips(clips, emit):
    published = {}
    pack = bytearray()
    ranges = {}

    def flush():
        if not pack:
            return
        url = emit("media", "", "bin", bytes(pack))
        for checksum, (start, length) in ranges.items():
            published[checksum] = {"url": url, "startByte": start, "byteLength": length}
        pack.clear()
        ranges.clear()

    for checksum, data in clips.items():
        if len(data) > MAX_PACK_BYTES:
            published[checksum] = emit("media", "", "mp3", data)
            continue
        if len(pack) + len(data) > MAX_PACK_BYTES:
            flush()
        ranges[checksum] = (len(pack), len(data))
        pack.extend(data)
    flush()
    return published


def project_audio(folder, scene, emit, strict, vocabulary, inspect=None):
    """inspect(função, *argumentos) agenda a análise do MP3; sem ele, só os hashes são conferidos."""
    target = folder / "media" / "audio"
    record = target / f"{scene['id']}.json"
    if not record.exists():
        require(not strict, f"{folder.name}: áudio pendente: {scene['id']}")
        return None, {}, None
    info = read_json(record)
    if info["textSha256"] != scene_fingerprint(scene):
        require(not strict, f"Regenere áudio após a alteração: {folder.name}/{scene['id']}")
        print(f"Áudio desatualizado ignorado: {folder.name}/{scene['id']}")
        return None, {}, None
    synthesis = info["synthesis"]
    require(
        synthesis["engine"] == "kokoro" and synthesis["revision"] == REVISION
        and synthesis["weightsSha256"] == WEIGHTS_SHA and synthesis["voice"] in VOICES
        and synthesis["lang"] == "en-US",
        f"{record}: origem do áudio inválida",
    )
    cues = info["cues"]
    sentences = scene["sentences"]
    require(cues.keys() == {s["id"] for s in sentences}, f"{record}: frases e marcas de tempo divergentes")
    previous_end = 0
    for sentence in sentences:
        cue = cues[sentence["id"]]
        require(
            set(cue) == {"startMs", "endMs"}
            and type(cue["startMs"]) is int and type(cue["endMs"]) is int
            and previous_end <= cue["startMs"] < cue["endMs"] <= info["durationMs"],
            f"{record}: marca fora de ordem ou do áudio",
        )
        previous_end = cue["endMs"]
    require(cues[sentences[0]["id"]]["startMs"] == 0 and previous_end == info["durationMs"], f"{record}: marcas incompletas")
    pronunciation_checksums = info["words"]
    require(pronunciation_checksums.keys() == cues.keys(), f"{record}: pronúncias e frases divergentes")

    def load(checksum):
        require(isinstance(checksum, str) and SHA.fullmatch(checksum), f"{record}: SHA-256 inválido")
        data = asset(target / f"{checksum}.mp3", checksum)
        if inspect:
            inspect(probe, data)
        return data

    narration_data = load(info["sha256"])
    narration = {
        "url": emit("media", "", "mp3", narration_data), "durationMs": info["durationMs"], "voice": synthesis["voice"],
    }
    new_clips = {}
    for sentence in sentences:
        words = pronunciation_checksums[sentence["id"]]
        require(words.keys() == {word["id"] for word in sentence["words"]}, f"{record}: pronúncias e palavras divergentes")
        for word in sentence["words"]:
            checksum = words[word["id"]]
            if checksum not in vocabulary and checksum not in new_clips:
                new_clips[checksum] = load(checksum)
    vocabulary.update(pack_clips(new_clips, emit))
    pronunciations = {
        sentence_id: {word_id: vocabulary[checksum] for word_id, checksum in words.items()}
        for sentence_id, words in pronunciation_checksums.items()
    }
    if inspect:
        inspect(check_duration, target / f"{info['sha256']}.mp3", info["durationMs"], record)
    return narration, pronunciations, info
