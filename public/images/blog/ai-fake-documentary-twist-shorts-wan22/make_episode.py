"""一行指令做一集「前面很真、後面很假」的直式短片。不需要 GPU；需要 ffmpeg、opencv-python、numpy、pillow。

python make_episode.py 實拍.webm 成片.mp4 --start 4.6 --eyes 928,463,1053,456 --pan 0.36,0.47 --font msjh.ttc \
  --captions "字幕一|字幕二|反轉字幕"

--eyes 是反轉那一格左右眼在原片的像素座標；--pan 是直式裁切中心（0 到 1），從開頭移到反轉點。"""
import argparse
import os
import subprocess
import tempfile
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS, RATE, BPM = 540, 960, 24, 44100, 128
COLORS = [(255, 60, 200), (255, 200, 40), (80, 80, 255), (60, 255, 160)]


def read_real(args, seconds):
    vf = f'fps={FPS},scale=-2:{H}'
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                            '-of', 'csv=p=0:s=x', args.source], capture_output=True, text=True, check=True).stdout
    src_w, src_h = (int(v) for v in probe.split()[0].split('x')[:2])
    width = round(src_w * H / src_h / 2) * 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(args.start), '-i', args.source, '-t', str(seconds), '-an',
                          '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, width, 3)
    if len(frames) < seconds * FPS - 2:
        raise SystemExit(f'素材不夠長：需要 {seconds:.1f} 秒，只有 {len(frames) / FPS:.1f} 秒')
    centers = np.linspace(*args.pan, len(frames)) * width
    lefts = np.clip(centers - W / 2, 0, width - W).astype(int)
    eyes = np.array(args.eyes).reshape(2, 2) * H / src_h - [lefts[-1], 0]
    return [f[:, x:x + W] for f, x in zip(frames, lefts)], eyes


def draw_glasses(img, eyes, drop):
    (lx, ly), (rx, ry) = eyes
    gap = np.hypot(rx - lx, ry - ly)
    tilt = np.degrees(np.arctan2(ry - ly, rx - lx))
    shift = -(1 - drop) * H * .6
    a, b = (int(lx), int(ly + shift - gap * .2)), (int(rx), int(ry + shift - gap * .2))
    for color, grow in (((245, 245, 245), gap * .1), ((12, 12, 12), 0)):
        cv2.line(img, a, b, color, max(3, int(gap * .14 + grow)), cv2.LINE_AA)
        for x, y in eyes:
            box = ((float(x), float(y + shift)), (float(gap * .84 + grow), float(gap * .6 + grow)), float(tilt))
            cv2.fillConvexPoly(img, cv2.boxPoints(box).astype(int), color, cv2.LINE_AA)
    for x, y in eyes:
        shine = ((float(x - gap * .2), float(y + shift - gap * .14)), (float(gap * .22), float(gap * .1)), float(tilt))
        cv2.fillConvexPoly(img, cv2.boxPoints(shine).astype(int), (235, 235, 235), cv2.LINE_AA)


def party_frame(last, eyes, t):
    beat = t * BPM / 60
    img = last.copy()
    draw_glasses(img, eyes, min(1, t / .35) ** 2)
    pulse = np.exp(-4 * (beat % 1))
    matrix = cv2.getRotationMatrix2D(tuple(float(v) for v in eyes.mean(0)), 4 * np.sin(np.pi * beat), 1.08 + .05 * pulse)
    img = cv2.warpAffine(img, matrix, (W, H), borderMode=cv2.BORDER_REFLECT)
    lights = np.zeros_like(img)
    for i, color in enumerate(COLORS):
        angle = np.pi / 2 + .9 * np.sin(t * 1.7 + i * 1.6)
        tip = np.array([W * (i + .5) / 4, 0])
        end = [tip + 1500 * np.array([np.cos(angle + d), np.sin(angle + d)]) for d in (-.05, .05)]
        cv2.fillConvexPoly(lights, np.array([tip, *end]).astype(int), color)
    lights = cv2.GaussianBlur(lights, (0, 0), 7)
    return cv2.addWeighted(img, .62, lights, .55, 0)


def caption(img, text, font):
    pil = Image.fromarray(img[..., ::-1])
    ImageDraw.Draw(pil).text((W / 2, H * .82), text, font=font, fill='white', stroke_width=4, stroke_fill='black', anchor='mm')
    return np.array(pil)[..., ::-1]


def real_audio(args, seconds):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-ss', str(args.start), '-i', args.source, '-t', str(seconds), '-vn',
                          '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'], capture_output=True).stdout
    n, sound = int(seconds * RATE), np.frombuffer(raw, '<i2') / 32768
    if len(sound) < n * .9:
        sound = np.cumsum(np.random.default_rng(0).normal(size=n))
        sound = sound - np.convolve(sound, np.ones(2000) / 2000, 'same')
    return np.pad(sound[:n], (0, max(0, n - len(sound))))


def party_audio(seconds):
    t = np.arange(int(seconds * RATE)) / RATE
    phase = (t * BPM / 60) % 1 * 60 / BPM
    kick = np.sin(2 * np.pi * (50 * phase + 8 * (1 - np.exp(-phase * 30)))) * np.exp(-phase * 9)
    half = (t * BPM / 60 + .5) % 1 * 60 / BPM
    hat = np.random.default_rng(1).normal(size=len(t)) * np.exp(-half * 60) * .25
    note = np.array([55, 55, 65.4, 49])[(t * BPM / 60).astype(int) % 4]
    return kick + hat + .35 * np.sign(np.sin(2 * np.pi * note * t)) * (phase > .12)


def level(sound, db=-16):
    return np.clip(sound * 10 ** (db / 20) / (np.sqrt((sound ** 2).mean()) + 1e-9), -.98, .98)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('source')
    p.add_argument('output')
    p.add_argument('--start', type=float, default=0)
    p.add_argument('--length', type=float, default=10)
    p.add_argument('--twist', type=float, default=.64, help='反轉點占全片的比例')
    numbers = lambda n: lambda s: [float(v) for v in s.split(',')] if len(s.split(',')) == n else p.error(f'{s} 需要 {n} 個數字')
    p.add_argument('--eyes', type=numbers(4), required=True)
    p.add_argument('--pan', type=numbers(2), default=[.5, .5])
    p.add_argument('--captions', default='||')
    p.add_argument('--font', required=True)
    args = p.parse_args()
    if not .1 <= args.twist <= .9:
        p.error('--twist 要在 0.1 到 0.9 之間')
    turn = args.length * args.twist
    real, eyes = read_real(args, turn)
    texts, font = (args.captions.split('|') + ['', '', ''])[:3], ImageFont.truetype(args.font, 34)
    party = [party_frame(real[-1], eyes, i / FPS) for i in range(round(args.length * FPS) - len(real))]
    sound = np.concatenate([level(real_audio(args, len(real) / FPS)), level(party_audio(len(party) / FPS))])
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'a.wav')
        with wave.open(wav, 'wb') as w:
            w.setparams((1, 2, RATE, 0, 'NONE', ''))
            w.writeframes((sound * 32767).astype('<i2').tobytes())
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r',
                                str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a',
                                'aac', '-movflags', '+faststart', args.output], stdin=subprocess.PIPE)
        for i, frame in enumerate(real + party):
            text = texts[2] if i >= len(real) + FPS * .8 else '' if i >= len(real) else texts[i >= len(real) / 2]
            enc.stdin.write((caption(frame, text, font) if text else frame).astype(np.uint8).tobytes())
        enc.stdin.close()
        if enc.wait():
            raise SystemExit('ffmpeg 編碼失敗')
    print(f'{args.output}：全長 {(len(real) + len(party)) / FPS:.1f} 秒，第 {len(real) / FPS:.1f} 秒反轉')


if __name__ == '__main__':
    main()
