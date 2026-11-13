"""Turn inputs/intro.mp4 into the looping hero clip and its still images.

Run from the project folder:   python scripts/build-hero-assets.py
Needs: Python 3, numpy, and ffmpeg + ffprobe on the PATH.

What it does, in order:
  1. Finds the person in the frame and crops tightly around them (4:5 shape).
  2. Scales the crop to 768 x 960 and pushes the off-white backdrop to pure
     white, so the page's "multiply" blend makes the background disappear.
  3. Makes the clip loop with no jump: the last moments are cross-faded into
     the first moments, for both the picture and the sound.
  4. Writes public/hero/hero.mp4 and hero.webm.
  5. Writes the stills: hero-poster.jpg (shown before the video loads),
     portrait-bust.webp (the character's head and shoulders) and public/og.jpg
     (link previews).
  6. If my photo exists (inputs/Hussein.png), crops it to the ID card's 6:7
     photo frame and writes portrait-photo.webp.

The clip is never stretched or retimed, so the lips stay in sync.
"""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np

OUT_W, OUT_H = 768, 960  # the hero frame, 4:5
SAMPLE_RATE = 48000


def run(args, **kwargs):
    """Run a command and stop with its error message if it fails."""
    return subprocess.run(args, check=True, **kwargs)


def probe(src):
    """Width, height, frames per second and frame count of the video."""
    out = run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
         "-show_entries", "stream=width,height,r_frame_rate,nb_read_frames", "-of", "json", str(src)],
        capture_output=True, text=True,
    ).stdout
    stream = json.loads(out)["streams"][0]
    num, den = stream["r_frame_rate"].split("/")
    return int(stream["width"]), int(stream["height"]), int(num) / int(den), int(stream["nb_read_frames"])


def sample_frames(src, width, height, duration, count=10):
    """About `count` frames spread across the clip, as a numpy array (frames, height, width, 3)."""
    raw = run(
        ["ffmpeg", "-v", "error", "-i", str(src), "-vf", f"fps={count / duration:.4f}",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, height, width, 3)


def find_crop(frames, width, height):
    """A 4:5 box around the person, as (w, h, x, y) in source pixels."""
    backdrop = np.median(frames[:, :, :8, :])  # the left edge is all backdrop
    # "Person" = clearly darker than the backdrop (hair, skin, trousers).
    person = (frames.min(axis=3) < backdrop - 60).any(axis=0)
    rows = np.where(person.any(axis=1))[0]
    cols = np.where(person.any(axis=0))[0]
    top, bottom = rows.min(), rows.max()
    centre_x = np.median(np.where(person[int((top + bottom) / 2):, :])[1])  # centre of the legs

    crop_h = min(height, int((bottom - top) * 1.16))  # room above the hair and below the shoes
    crop_h -= crop_h % 4
    crop_w = int(crop_h * OUT_W / OUT_H)
    crop_w -= crop_w % 2
    y = int(np.clip(top - (crop_h - (bottom - top)) * 0.42, 0, height - crop_h))
    x = int(np.clip(centre_x - crop_w / 2, 0, width - crop_w))
    if cols.min() < x or cols.max() > x + crop_w:
        print("  note: part of the person (a hand, perhaps) reaches outside the crop")
    return crop_w, crop_h, x, y


def find_white_point(frames, crop):
    """The backdrop's brightness inside the crop, as a 0-1 level for colorlevels."""
    w, h, x, y = crop
    box = frames[:, y:y + h, x:x + w, :]
    edges = np.concatenate([box[:, :, :12, :].ravel(), box[:, :, -12:, :].ravel(), box[:, :12, :, :].ravel()])
    level = np.percentile(edges, 0.5) - 3  # just under the darkest backdrop pixel
    return round(float(level) / 255, 3)


def looped_audio(src, duration, fade):
    """The soundtrack rearranged to match the looped picture, as float32 samples."""
    raw = run(
        ["ffmpeg", "-v", "error", "-i", str(src), "-vn", "-f", "f32le", "-ac", "2", "-ar", str(SAMPLE_RATE), "-"],
        capture_output=True,
    ).stdout
    audio = np.frombuffer(raw, np.float32).reshape(-1, 2)
    total = int(round(duration * SAMPLE_RATE))
    audio = np.vstack([audio, np.zeros((max(0, total - len(audio)), 2), np.float32)])[:total]

    n = int(round(fade * SAMPLE_RATE))
    ramp = np.linspace(0, 1, n, dtype=np.float32)[:, None]
    blend = audio[-n:] * (1 - ramp) + audio[:n] * ramp  # the end fades out while the start fades in
    return np.vstack([blend, audio[n:-n]])


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--src", default="inputs/intro.mp4")
    parser.add_argument("--crop", help="w:h:x:y in source pixels, to override the automatic crop")
    parser.add_argument("--fade", type=float, default=0.2, help="seconds of cross-fade at the loop point")
    parser.add_argument("--photo", default="inputs/Hussein.png", help="my photo, for the ID card")
    parser.add_argument("--photo-crop", default="326:380:89:120",
                        help="w:h:x:y in the photo's pixels: a 6:7 box from above the hair to the shoulders")
    args = parser.parse_args()

    src = Path(args.src)
    hero = Path("public/hero")
    hero.mkdir(parents=True, exist_ok=True)

    width, height, fps, frame_count = probe(src)
    duration = frame_count / fps
    print(f"source: {width}x{height}, {fps:g} fps, {frame_count} frames, {duration:.2f} s")

    frames = sample_frames(src, width, height, duration)
    crop = tuple(int(v) for v in args.crop.split(":")) if args.crop else find_crop(frames, width, height)
    white = find_white_point(frames, crop)
    print(f"crop (w:h:x:y): {':'.join(map(str, crop))}   white point: {white}")

    # Steps 1 and 2 as one ffmpeg filter chain.
    look = (f"crop={crop[0]}:{crop[1]}:{crop[2]}:{crop[3]},scale={OUT_W}:{OUT_H}:flags=lanczos,"
            f"colorlevels=rimax={white}:gimax={white}:bimax={white}")

    # Step 3, picture. With f = the fade length in frames and n = all frames:
    #   blend = the last f frames cross-faded into the first f frames
    #   body  = frames f .. n-f
    #   loop  = blend + body
    # The loop ends on frame n-f and restarts on the blend, which begins as
    # frame n-f. So there is no jump, and nothing is sped up or slowed down.
    f = max(1, round(args.fade * fps))
    fade = f / fps
    n = frame_count
    graph = (
        f"[0:v]{look},split=3[a][b][c];"
        f"[a]trim=start_frame={n - f}:end_frame={n},setpts=PTS-STARTPTS[tail];"
        f"[b]trim=start_frame=0:end_frame={f},setpts=PTS-STARTPTS[head];"
        f"[c]trim=start_frame={f}:end_frame={n - f},setpts=PTS-STARTPTS[body];"
        f"[tail][head]xfade=transition=fade:duration={fade:.6f}:offset=0[blend];"
        f"[blend][body]concat=n=2:v=1:a=0,format=yuv420p[v]"
    )

    with tempfile.TemporaryDirectory() as tmp:
        # Step 3, sound: the same cross-fade, done sample by sample in numpy.
        pcm = Path(tmp) / "loop.f32"
        looped_audio(src, duration, fade).tofile(pcm)
        audio_in = ["-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "2", "-i", str(pcm)]
        common = ["ffmpeg", "-v", "error", "-y", "-i", str(src), *audio_in,
                  "-filter_complex", graph, "-map", "[v]", "-map", "1:a", "-shortest"]

        # Step 4: two formats. Browsers pick the first one they can play.
        print("writing hero.mp4 ...")
        run([*common, "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-c:a", "aac", "-b:a", "96k",
             "-movflags", "+faststart", str(hero / "hero.mp4")])
        print("writing hero.webm ...")
        run([*common, "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-c:a", "libopus", "-b:a", "80k",
             str(hero / "hero.webm")])

    # Step 5: stills, all taken from the first frame of the finished loop.
    print("writing stills ...")
    first = ["ffmpeg", "-v", "error", "-y", "-i", str(hero / "hero.mp4"), "-frames:v", "1"]
    run([*first, "-q:v", "3", str(hero / "hero-poster.jpg")])
    # Head to shirt: the middle third of the width, from just above the hair.
    run([*first, "-vf", "crop=iw*0.34:ih*0.34:iw*0.33:ih*0.04,scale=480:600:flags=lanczos",
         "-quality", "86", str(hero / "portrait-bust.webp")])
    run([*first, "-vf", "scale=-2:630,pad=1200:630:(ow-iw)/2:0:white", "-q:v", "3", "public/og.jpg"])

    # Step 6: the ID card photo, when a photo has been provided.
    if Path(args.photo).exists():
        run(["ffmpeg", "-v", "error", "-y", "-i", args.photo, "-vf", f"crop={args.photo_crop}",
             "-quality", "90", str(hero / "portrait-photo.webp")])
    else:
        print(f"  no photo at {args.photo}, so portrait-photo.webp was not written")

    for path in [*sorted(hero.iterdir()), Path("public/og.jpg")]:
        print(f"  {path}  {path.stat().st_size / 1024:.0f} kB")


if __name__ == "__main__":
    main()
