import json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'imgs')
OUT = os.path.join(ROOT, 'game', 'art')
STORE = os.path.join(ROOT, 'store')
G = 'Gemini_Generated_Image_%s.jpeg'

BGS = {'bg0': '062ba70a30fd2b01', 'bg1': '98c23cec5329167f', 'bg2': 'ed82f0f1736c25bb', 'bg3': '3280c60aacb3a59a'}
KEYED = {
    'ball': ('074d206696c4c4ee', 256, 0), 'ball_dizzy': ('dd551bd2d02a51f4', 256, 0), 'ball_happy': ('352aec6cad63f4d5', 256, 0), 'ball_sad': ('83bc63a676b9530a', 256, 0),
    'board': ('3411b90d279df3b1', 360, 0),
    'obs0': ('ef277e2a744b761e', 220, 0), 'obs1': ('b7ffafe9bfe2efb5', 220, 0), 'obs2': ('4817942ac1aefbca', 220, 0), 'obs3': ('671876069227ad1d', 220, 0), 'obs_mill': ('2eb84bd1a665727f', 220, 0),
    'hub': ('160e7b410d5ff74b', 128, 0),
    'band0': ('1091addd0ad1e3b7', 1100, 0), 'band1': ('1907a8aed3311cf9', 1100, 0), 'band2': ('cb71fb483b7cd965', 1100, 0), 'band3': ('e6c6d12dfd18256a', 1100, 0),
    'pal0': ('6e21a000290ac989', 150, 0), 'pal0_cheer': ('762bdffb9338848b', 150, 0),
    'pal1': ('9b27986ece02e003', 150, 0), 'pal1_cheer': ('f307b1342bcf172b', 150, 0),
    'pal2': ('297cc44a6a09b46c', 150, 0), 'pal2_cheer': (None, 150, 0),
    'pal3': ('a7c21f2d5dd746c2', 150, 0), 'pal3_cheer': (None, 150, 0),
    'cheer0': ('e6d042d96a11e0d7', 420, 0), 'cheer1': ('7cfc95c5afe2dfb8', 420, 0), 'cheer2': ('0049535648dbf769', 420, 0),
}
UI = 'e49da5767dcec03d'
FX = 'a42a5d0e672a7d90'
CLOUDS = {'a': (36, 242, 270, 382), 'c': (100, 592, 224, 668)}
FX_NAMES = ['conf0', 'conf1', 'conf2', 'conf3', 'conf4', 'dot0', 'dot1', 'dot2', 'dot3', 'dot4', 'star0', 'star1', 'heart0', 'heart1', 'spark0', 'spark1']


def load(h):
    return np.asarray(Image.open(os.path.join(SRC, G % h)).convert('RGB')).astype(np.float32)


def key(a, magenta=False):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if magenta:
        d = np.minimum(r, b) - g
        alpha = 1 - np.clip((d - 60) / 110, 0, 1)
        ex = np.clip(d - 12, 0, None)
        out = a.copy()
        out[..., 0] = r - ex
        out[..., 2] = b - ex
    else:
        d = g - np.maximum(r, b)
        alpha = 1 - np.clip((d - 50) / 120, 0, 1)
        out = a.copy()
        out[..., 1] = np.minimum(g, np.maximum(r, b) + 12)
    alpha = np.where(alpha < 0.06, 0, alpha)
    rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def trim(im, pad=4):
    bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))


def fit(im, w=None, h=None):
    if w and im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if h and im.height > h:
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    return im


def save_png(im, name):
    im = im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(os.path.join(OUT, name + '.png'), optimize=True)


def grid(im, cols, rows):
    cw, ch = im.width / cols, im.height / rows
    return [[im.crop((round(i * cw), round(j * ch), round((i + 1) * cw), round((j + 1) * ch))) for i in range(cols)] for j in range(rows)]



def pieces(im):
    a = np.asarray(im.getchannel('A')) > 24
    cols = np.where(a.any(0))[0]
    runs, s = [], cols[0]
    for p, q in zip(cols, cols[1:]):
        if q - p > 8:
            runs.append((s, p)); s = q
    runs.append((s, cols[-1]))
    return [trim(im.crop((max(0, x0 - 6), 0, min(im.width, x1 + 7), im.height))) for x0, x1 in runs]


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(STORE, exist_ok=True)
    meta = {}
    for t, (name, h) in enumerate(BGS.items()):
        a = np.asarray(Image.open(os.path.join(SRC, G % h)).convert('RGB').resize((720, 1280), Image.LANCZOS)).astype(np.float32)
        for tag, (x0, y0, x1, y1) in CLOUDS.items():
            sky = np.median(a[y0:y1, 290:480], axis=1, keepdims=True)
            reg = a[y0:y1, x0:x1]
            al = np.clip((np.abs(reg - sky).max(2) - 10) / 45, 0, 1)
            al = np.where(al < 0.04, 0, al)
            rgb = np.clip(sky + (reg - sky) / np.maximum(al[..., None], 1e-3), 0, 255)
            cl = trim(Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA'), 2)
            if tag == 'a':
                save_png(cl, 'cloud%d' % t)
                meta['cloud%d' % t] = [cl.width, cl.height]
            a[y0:y1, x0:x1] = np.broadcast_to(sky, reg.shape)
        Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.jpg'), quality=82)
    for name, (h, w, _) in KEYED.items():
        if not h or not os.path.exists(os.path.join(SRC, G % h)):
            continue
        im = fit(trim(key(load(h))), w=w, h=w if name.startswith(('pal', 'ball', 'obs', 'hub')) else None)
        save_png(im, name)
        meta[name] = [im.width, im.height]
    for n, im in zip(['pill', 'bubble'], pieces(key(load(UI)))):
        im = fit(im, w=360)
        save_png(im, 'ui_' + n)
        meta['ui_' + n] = [im.width, im.height]
    fx = grid(key(load(FX)), 4, 4)
    for k, n in enumerate(FX_NAMES):
        im = fit(trim(fx[k // 4][k % 4]), w=64, h=64)
        save_png(im, 'fx_' + n)
        meta['fx_' + n] = [im.width, im.height]
    Image.open(os.path.join(SRC, G % '7a0680166b75be1d')).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(os.path.join(STORE, 'icon.png'), optimize=True)
    Image.open(os.path.join(SRC, G % '1ea11c6618b8e6d9')).convert('RGB').resize((1080, 1440), Image.LANCZOS).save(os.path.join(STORE, 'cover.png'), optimize=True)
    with open(os.path.join(OUT, 'sizes.json'), 'w') as f:
        json.dump(meta, f, indent=1, sort_keys=True)


main()
