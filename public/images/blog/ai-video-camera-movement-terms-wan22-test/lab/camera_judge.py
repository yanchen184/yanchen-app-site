"""運鏡自動判定：光流 → 特徵 → 規則。用法：python camera_judge.py 影片或幀資料夾 ..."""
import sys, json, numpy as np, cv2
from pathlib import Path
W, H, N = 416, 240, 37
def frames(p):
    p = Path(p)
    if p.is_dir(): F = [cv2.imread(str(f)) for f in sorted(p.glob('*.jpg'))]
    else:
        c = cv2.VideoCapture(str(p)); F = []
        while True:
            ok, f = c.read()
            if not ok: break
            F.append(f)
    return [cv2.cvtColor(cv2.resize(F[round(i)], (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for i in np.linspace(0, len(F)-1, N)]
def feats(p):
    F = frames(p); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    gy, gx = np.mgrid[8:H:10, 8:W:10]; P = np.stack([gx.ravel(), gy.ravel()], 1).astype(np.float32); C = np.array([W/2, H/2])
    st = []
    for a, b in zip(F, F[1:]):
        fw = dis.calc(a, b, None); bw = dis.calc(b, a, None); g = cv2.Sobel(a, cv2.CV_32F, 1, 0)**2 + cv2.Sobel(a, cv2.CV_32F, 0, 1)**2; g = cv2.boxFilter(g, -1, (9, 9))
        v = fw[gy.ravel(), gx.ravel()]; q = P+v; qi = np.clip(np.round(q).astype(int), 0, [W-1, H-1]); fb = np.linalg.norm(v+bw[qi[:, 1], qi[:, 0]], axis=1)
        ok = (g[gy.ravel(), gx.ravel()] > 60) & (fb < 1.0+.05*np.linalg.norm(v, axis=1))
        if ok.sum() < 40: st.append([1, 0, 0, 0, 0, ok.mean()]); continue
        M, inl = cv2.estimateAffinePartial2D(P[ok], q[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)
        if M is None: st.append([1, 0, 0, 0, 0, 0]); continue
        s = np.hypot(M[0, 0], M[1, 0]); th = np.arctan2(M[1, 0], M[0, 0]); d = M[:, :2]@C+M[:, 2]-C
        r = q[ok]-(P[ok]@M[:, :2].T+M[:, 2]); st.append([s, th, d[0]/W, d[1]/H, np.median(np.linalg.norm(r, axis=1))/W, ok.mean()])
    S = np.array(st); z = np.log(S[:, 0])
    # 視差：上半（遠）與下半（近）水平流的差；繞行時兩者反向
    path = lambda x: np.abs(x).sum(); net = lambda x: abs(x.sum())
    return dict(zoom=float(np.exp(z.sum())), roll=float(np.degrees(S[:, 1].sum())), dx=float(S[:, 2].sum()), dy=float(S[:, 3].sum()), resid=float(S[:, 4].sum()),
        path=float(path(S[:, 2])+path(S[:, 3])), shake=float((path(S[:, 2])+path(S[:, 3]))/(net(S[:, 2])+net(S[:, 3])+.01)), peak_zoom=float(np.abs(z).max()), peak_move=float(np.hypot(S[:, 2], S[:, 3]).max()), track=float(S[:, 5].mean()))
if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor
    from rules import judge
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(14) as ex:
        for p, f in zip(sys.argv[1:], ex.map(feats, sys.argv[1:])): print(json.dumps(dict(name=Path(p).stem if Path(p).suffix else Path(p).name, type=judge(f), **{k: round(v, 3) for k, v in f.items()}), ensure_ascii=False))
