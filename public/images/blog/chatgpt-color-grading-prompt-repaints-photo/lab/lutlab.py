"""把「AI 改過的圖」拆成兩部分：一張 3D LUT 能解釋的顏色變化，和 LUT 解釋不了的重畫。
用法：python lutlab.py 原圖 AI圖 輸出資料夾"""
import sys, numpy as np, cv2
from pathlib import Path
from skimage.metrics import structural_similarity as ssim
N = 17
def load(p, size=None):
    im = cv2.cvtColor(cv2.imread(str(p)), cv2.COLOR_BGR2RGB)
    return cv2.resize(im, size, interpolation=cv2.INTER_AREA) if size else im
def blur3(a):
    for ax in range(3):
        p = np.concatenate([a.take([0], ax), a, a.take([-1], ax)], ax)
        n = a.shape[ax]; a = .25*p.take(range(n), ax) + .5*p.take(range(1, n+1), ax) + .25*p.take(range(2, n+2), ax)
    return a
def fit_lut(src, dst, prior=8.0, rounds=24):
    """src、dst 同尺寸 uint8。回傳 N×N×N×3，索引 [r][g][b]，值 0..1"""
    h, w = src.shape[:2]; s = 320 / max(h, w); size = (round(w*s), round(h*s))
    a = cv2.resize(src, size, interpolation=cv2.INTER_AREA).reshape(-1, 3) / 255.
    b = cv2.resize(dst, size, interpolation=cv2.INTER_AREA).reshape(-1, 3) / 255.
    g = a*(N-1); i = np.minimum(g.astype(int), N-2); f = g-i
    W = np.zeros((N, N, N)); D = np.zeros((N, N, N, 3))
    for c in range(8):
        o = np.array([c >> 2 & 1, c >> 1 & 1, c & 1]); q = i+o; wt = np.prod(np.where(o, f, 1-f), 1)
        np.add.at(W, tuple(q.T), wt); np.add.at(D, tuple(q.T), wt[:, None]*(b-a))
    ws, ds = W+1e-6, D.copy(); far = D.sum((0,1,2))/W.sum()
    est = np.broadcast_to(far, D.shape).copy()
    for _ in range(rounds):                       # 由粗到細：沒資料的格子由鄰格擴散填入
        est = blur3(est); est = (D + prior*est)/(W[..., None]+prior)
    ax = np.linspace(0, 1, N); base = np.stack(np.meshgrid(ax, ax, ax, indexing='ij'), -1)
    return np.clip(base+est, 0, 1)
def apply_lut(im, L):
    g = im.reshape(-1, 3)/255.*(N-1); i = np.minimum(g.astype(int), N-2); f = g-i; out = np.zeros_like(f)
    for c in range(8):
        o = np.array([c >> 2 & 1, c >> 1 & 1, c & 1]); out += np.prod(np.where(o, f, 1-f), 1)[:, None]*L[tuple((i+o).T)]
    return (np.clip(out, 0, 1)*255+.5).astype(np.uint8).reshape(im.shape)
def cube(L, title):
    r = [f'TITLE "{title}"', f'LUT_3D_SIZE {N}']
    for b in range(N):
        for g in range(N):
            for x in range(N): r.append('%.5f %.5f %.5f' % tuple(L[x, g, b]))
    return '\n'.join(r)+'\n'
G = lambda im: cv2.cvtColor(im, cv2.COLOR_RGB2GRAY)
def edge(im): g = G(im).astype(float); return np.hypot(np.gradient(g, axis=1), np.gradient(g, axis=0)).ravel()
def S(a, b): return float(ssim(G(a), G(b), data_range=255))
def dE(a, b): f = lambda x: cv2.cvtColor((cv2.GaussianBlur(x, (0,0), 6)/255.).astype(np.float32), cv2.COLOR_RGB2LAB); return float(np.linalg.norm(f(a)-f(b), axis=2).mean())
def report(src, dst):
    L = fit_lut(src, dst); t = apply_lut(src, L)
    return dict(ssim=S(src, dst), edge=float(np.corrcoef(edge(src), edge(dst))[0, 1]), ssim_lut_vs_ai=S(t, dst), ssim_lut_vs_src=S(t, src), dE_src=dE(src, dst), dE_lut=dE(t, dst)), t, L
if __name__ == '__main__':
    o = Path(sys.argv[3]); o.mkdir(parents=True, exist_ok=True); a = load(sys.argv[1]); b = load(sys.argv[2], a.shape[1::-1])
    r, t, L = report(a, b); print({k: round(v, 3) for k, v in r.items()})
    cv2.imwrite(str(o/'lut_applied.jpg'), cv2.cvtColor(t, cv2.COLOR_RGB2BGR), [1, 93]); (o/'look.cube').write_text(cube(L, 'from-ai'))
    cv2.imwrite(str(o/'compare.jpg'), cv2.cvtColor(np.hstack([a, b, t]), cv2.COLOR_RGB2BGR), [1, 88])
