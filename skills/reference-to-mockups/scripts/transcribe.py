"""Transcribe the spoken narration of reference videos, so the sound is not lost.

    python transcribe.py <out-dir> <video> [<video> ...]

Writes <out-dir>/<video-name>.txt with one timestamped line per segment, e.g.
    [12.4-15.0] Space between groups, not a line.

Why: design reels caption their narration word by word, so frames at one per second keep only
fragments of it. On 2026-12-13, 17 reels were read from frames alone at first; most of each
reel's argument was in the narration.

Uses faster-whisper (CPU, int8). If it is not importable, installs it into a private folder
under the system temp directory; nothing is installed globally. The first run downloads the
model (~140 MB for base). The default is multilingual and prints the language it heard: on
2026-12-13 an English-only model turned a Hindi-English reel into nonsense. Set WHISPER_MODEL=small
for better accuracy (slower), or base.en when every clip is known to be English.
"""
import os
import subprocess
import sys
import tempfile

LIB = os.path.join(tempfile.gettempdir(), "frames-whisper")


def load_model():
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        os.makedirs(LIB, exist_ok=True)
        sys.path.insert(0, LIB)
        try:
            from faster_whisper import WhisperModel
        except ImportError:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--target", LIB, "faster-whisper"])
            from faster_whisper import WhisperModel
    name = os.environ.get("WHISPER_MODEL", "base")
    return WhisperModel(name, device="cpu", compute_type="int8")


def find_ffmpeg():
    """ffmpeg from PATH, else the private copy extract-frames.sh installs (imageio-ffmpeg)."""
    import shutil
    if shutil.which("ffmpeg"):
        return "ffmpeg"
    lib = os.path.join(tempfile.gettempdir(), "frames-ffmpeg")
    sys.path.insert(0, lib)
    try:
        import imageio_ffmpeg
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--target", lib, "imageio-ffmpeg"])
        import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def load_audio(ffmpeg, video):
    # Decode with ffmpeg rather than faster-whisper's PyAV path: on 2026-12-13 a newer PyAV
    # rejected faster-whisper's open() arguments and every file failed.
    import numpy as np
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", video, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    model = load_model()
    ffmpeg = find_ffmpeg()
    for video in sys.argv[2:]:
        name = os.path.splitext(os.path.basename(video))[0]
        segments, info = model.transcribe(load_audio(ffmpeg, video), vad_filter=True)
        lines = [f"[{s.start:.1f}-{s.end:.1f}] {s.text.strip()}" for s in segments]
        with open(os.path.join(out, name + ".txt"), "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        # An empty transcript usually means music only: say so rather than imply narration was read.
        lang = f"{info.language} {info.language_probability:.0%}"
        print(f"{name}: {len(lines)} segments, {lang}" + ("" if lines else " (no speech found: music only?)"))


if __name__ == "__main__":
    main()
