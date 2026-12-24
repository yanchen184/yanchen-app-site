"""Turn a video into a white-on-black edge video for the control model. Usage: python edges.py <in.mp4> <out.mp4> [low high]"""
import sys, cv2
low, high = (int(v) for v in (sys.argv[3:5] or (60, 140)))
cap = cv2.VideoCapture(sys.argv[1]); size = (int(cap.get(3)), int(cap.get(4)))
out = cv2.VideoWriter(sys.argv[2], cv2.VideoWriter_fourcc(*"mp4v"), cap.get(5), size)
while True:
    ok, frame = cap.read()
    if not ok: break
    out.write(cv2.cvtColor(cv2.Canny(cv2.GaussianBlur(frame, (3, 3), 0), low, high), cv2.COLOR_GRAY2BGR))
out.release()
