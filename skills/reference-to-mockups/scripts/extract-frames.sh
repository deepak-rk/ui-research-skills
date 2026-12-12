#!/usr/bin/env bash
# Pull still frames from a video into contact sheets a model can read.
#
#   extract-frames.sh <video> <out-dir> [fps] [tile] [frame-width]
#
#   fps          frames per second to sample. Default 1. Use 2/3 for one frame every 1.5 s, 5 for a close look.
#   tile         frames per sheet as COLSxROWS. Default 3x2.
#   frame-width  width of each frame in the sheet, in pixels. Default 640.
#
# To look closely at part of a clip, set START and LENGTH (seconds):
#   START=4 LENGTH=3 extract-frames.sh clip.mp4 out 5
#
# Uses ffmpeg from PATH. If there is none, installs the imageio-ffmpeg wheel (which carries an ffmpeg
# binary) into a private folder under the system temp directory. Nothing is installed globally.
set -euo pipefail

video="${1:?video file}"; out="${2:?output directory}"
fps="${3:-1}"; tile="${4:-3x2}"; width="${5:-640}"

if command -v ffmpeg >/dev/null 2>&1; then
  ff="ffmpeg"
else
  lib="${TMPDIR:-${TEMP:-/tmp}}/frames-ffmpeg"
  mkdir -p "$lib"
  py="$(command -v python3 || command -v python)"
  if ! PYTHONPATH="$lib" "$py" -c "import imageio_ffmpeg" >/dev/null 2>&1; then
    "$py" -m pip install -q --target "$lib" imageio-ffmpeg
  fi
  ff="$(PYTHONPATH="$lib" "$py" -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())")"
fi

mkdir -p "$out"
name="$(basename "${video%.*}")"

echo "== $video"
"$ff" -hide_banner -i "$video" 2>&1 | grep -E "Duration|Stream" || true
# A loud audio track usually means narration or music the frames cannot show: tell the user.
"$ff" -hide_banner -i "$video" -af volumedetect -vn -f null - 2>&1 | grep -E "mean_volume" || echo "no audio track"

seek=(); [ -n "${START:-}" ] && seek+=(-ss "$START"); [ -n "${LENGTH:-}" ] && seek+=(-t "$LENGTH")
"$ff" -v error -y "${seek[@]}" -i "$video" -vf "fps=${fps},scale=${width}:-1,tile=${tile}" -q:v 3 "$out/${name}_%02d.jpg"
ls -1 "$out"/"${name}"_*.jpg
