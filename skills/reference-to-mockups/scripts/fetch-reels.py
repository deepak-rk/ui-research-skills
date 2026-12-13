"""Download public reels or videos (Instagram, YouTube, TikTok...) with their captions.

    python fetch-reels.py <out-dir> <url> [<url> ...]

For each link writes <out-dir>/<id>.mp4 and <id>.info.json, then prints one line per video:
id, account, length, and the first 300 characters of the post caption. The caption often
names the rules the reel teaches, which makes frames and transcripts easier to read.

Uses yt-dlp. If it is not importable, installs it into a private folder under the system temp
directory; nothing is installed globally. Run with `python -I` when the out-dir holds other
downloads (see the project rule on untrusted files).

Why a script: on 2026-12-13, nine Instagram links were given. A first attempt set PYTHONPATH and
ran `python -I`, which ignores PYTHONPATH, so nothing loaded; and printing captions with emoji
crashed on a Windows console. Both are handled here. Private or login-only posts will fail:
ask the user to save the video and give the file path instead.
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

LIB = os.path.join(tempfile.gettempdir(), "frames-ytdlp")


def ytdlp_main():
    try:
        from yt_dlp import main
    except ImportError:
        os.makedirs(LIB, exist_ok=True)
        sys.path.insert(0, LIB)
        try:
            from yt_dlp import main
        except ImportError:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--target", LIB, "yt-dlp"])
            from yt_dlp import main
    return main


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    out, urls = sys.argv[1], sys.argv[2:]
    os.makedirs(out, exist_ok=True)
    run = ytdlp_main()
    for url in urls:
        try:
            run(["-q", "--no-warnings", "--write-info-json", "-o", os.path.join(out, "%(id)s.%(ext)s"), url])
        except SystemExit as e:  # yt-dlp exits after each run
            if e.code:
                print(f"FAILED {url} (private, removed or login-only?)")
    for f in sorted(glob.glob(os.path.join(out, "*.info.json"))):
        d = json.load(open(f, encoding="utf-8"))
        who = d.get("channel") or d.get("uploader_id") or d.get("uploader") or "?"
        cap = (d.get("description") or "").replace("\n", " | ")[:300]
        print(f"{d.get('id')}  @{who}  {round(d.get('duration') or 0)}s  {d.get('webpage_url', '')}\n    {cap}")


if __name__ == "__main__":
    main()
