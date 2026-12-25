from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory

from .content import digest, json_bytes, require, scene_fingerprint, title_fingerprint, write
from .sound import GAP_MS, RATE, REPO, REVISION, TITLES_RECORD, VOICES, WEIGHTS_SHA, command, probe

SPEED = 0.92
BITRATE_KBPS = 48
SAMPLE = "Three little pigs live near a big tree. “I can build a house,” says Pip. Pop has a can of paint. “Let's go!”"


class Kokoro:
    def __init__(self):
        import torch
        from huggingface_hub import hf_hub_download
        from kokoro import KModel, KPipeline

        self.torch = torch
        torch.set_num_threads(4)
        torch.manual_seed(0)
        self.download = hf_hub_download
        weights = self.file("kokoro-v1_0.pth")
        require(digest(Path(weights).read_bytes()) == WEIGHTS_SHA, "SHA-256 do modelo Kokoro não confere")
        model = KModel(repo_id=REPO, config=self.file("config.json"), model=weights).to("cpu").eval()
        self.pipeline = KPipeline(lang_code="a", repo_id=REPO, model=model, device="cpu")

    def file(self, filename):
        return self.download(repo_id=REPO, filename=filename, revision=REVISION)

    def voice(self, voice):
        path = self.file(f"voices/{voice}.pt")
        self.metadata = {
            "engine": "kokoro", "model": REPO, "revision": REVISION, "weightsSha256": WEIGHTS_SHA,
            "voice": voice, "voiceSha256": digest(Path(path).read_bytes()), "lang": "en-US",
            "speed": SPEED, "device": "cpu", "rate": RATE, "gapMs": GAP_MS,
            "kokoro": version("kokoro"), "misaki": version("misaki"), "torch": version("torch"),
            "enCoreWebSm": version("en-core-web-sm"), "seed": 0, "bitrateKbps": BITRATE_KBPS,
            "ffmpeg": command("ffmpeg", "-version").decode().splitlines()[0],
        }
        self.voice_path = path

    def render(self, text, phonemes=None):
        with self.torch.inference_mode():
            chunks = list(
                self.pipeline.generate_from_tokens(phonemes, voice=self.voice_path, speed=SPEED)
                if phonemes else self.pipeline(text, voice=self.voice_path, speed=SPEED)
            )
        require(chunks and all(chunk.audio is not None for chunk in chunks), f"Kokoro não gerou áudio: {text}")
        waveform = self.torch.cat([chunk.audio for chunk in chunks])
        require(waveform.numel() and waveform.isfinite().all() and waveform.abs().max() > 0.001, f"Trilha inválida: {text}")
        estimates = [token.end_ts for chunk in chunks for token in (chunk.tokens or []) if token.end_ts is not None]
        trace = {
            "text": text, "phonemes": " ".join(chunk.phonemes for chunk in chunks),
            "samples": waveform.numel(), "lastTokenEstimate": estimates[-1] if len(chunks) == 1 and estimates else None,
        }
        return waveform, trace

    def mp3(self, waveform):
        # A seekable output lets LAME record gapless encoder delay and padding.
        with TemporaryDirectory() as temporary:
            output = Path(temporary) / "clip.mp3"
            command(
                "ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
                "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", f"{BITRATE_KBPS}k", str(output),
                input=waveform.float().numpy().tobytes(),
            )
            data = output.read_bytes()
            probe(data)
            decoded = command("ffmpeg", "-v", "error", "-i", str(output), "-f", "s16le", "pipe:1")
            # LAME can leave a few padding samples after gapless trimming.
            require(
                abs(len(decoded) // 2 - waveform.numel()) <= RATE // 1000,
                "A duração decodificada difere do PCM original em mais de 1 ms",
            )
        return data


def samples(folder):
    kokoro = Kokoro()
    target = folder / "voice-samples"
    for voice in VOICES:
        kokoro.voice(voice)
        pcm, trace = kokoro.render(SAMPLE)
        write(target / f"{voice}.mp3", kokoro.mp3(pcm))
        write(target / f"{voice}.json", json_bytes({"synthesis": kokoro.metadata, "trace": trace}))
        print(f"{voice}: {pcm.numel() / RATE:.2f} s ({target / f'{voice}.mp3'})")


def save(kokoro, folder, waveform):
    data = kokoro.mp3(waveform)
    checksum = digest(data)
    write(folder / "media" / "audio" / f"{checksum}.mp3", data)
    return checksum


def generate(folder, voice, scenes=(), story=None):
    """Narra as cenas informadas; com story, grava também o nome da história e os títulos."""
    kokoro = Kokoro()
    kokoro.voice(voice)
    if scenes:
        narrate(kokoro, folder, scenes)
    if story:
        narrate_titles(kokoro, folder, story)


def narrate_titles(kokoro, folder, story):
    def clip(item):
        waveform, trace = kokoro.render(item.get("titleSpeech", item["title"]))
        print(f"{item['title']}: {trace['phonemes']}", flush=True)
        return {"sha256": save(kokoro, folder, waveform), "textSha256": title_fingerprint(item), "trace": trace}

    info = {
        "synthesis": kokoro.metadata, "story": clip(story),
        "scenes": {scene["id"]: clip(scene) for scene in story["scenes"]},
    }
    write(folder / "media" / "audio" / TITLES_RECORD, json_bytes(info))


def narrate(kokoro, folder, scenes):
    target = folder / "media" / "audio"
    gap = kokoro.torch.zeros(RATE * GAP_MS // 1000)
    pronunciation_clips = {}

    for scene in scenes:
        cursor = 0
        parts, trace, cues, pronunciations = [], {}, {}, {}
        for sentence in scene["sentences"]:
            if parts:
                parts.append(gap)
                cursor += gap.numel()
            pcm, details = kokoro.render(sentence.get("speech", sentence["en"]))
            parts.append(pcm)
            sentence_id = sentence["id"]
            trace[sentence_id] = details
            cues[sentence_id] = {"startMs": round(cursor * 1000 / RATE)}
            cursor += pcm.numel()
            cues[sentence_id]["endMs"] = round(cursor * 1000 / RATE)
            words = {}
            for word in sentence["words"]:
                pronunciation = (word["match"], word.get("phonemes"))
                if pronunciation not in pronunciation_clips:
                    audio, details = kokoro.render(*pronunciation)
                    pronunciation_clips[pronunciation] = (save(kokoro, folder, audio), details)
                checksum, details = pronunciation_clips[pronunciation]
                words[word["id"]] = checksum
                trace[f"{sentence_id}/{word['id']}"] = details
            pronunciations[sentence_id] = words
        info = {
            "sha256": save(kokoro, folder, kokoro.torch.cat(parts)), "textSha256": scene_fingerprint(scene),
            "synthesis": kokoro.metadata, "cues": cues, "words": pronunciations, "trace": trace,
            "durationMs": round(cursor * 1000 / RATE),
        }
        write(target / f"{scene['id']}.json", json_bytes(info))
        print(f"{scene['id']}: {info['durationMs'] / 1000:.2f} s, {len(cues)} frases", flush=True)
