from dw import *; import json,os
d=DW('../m/dwpose.onnx',12); R={}; rows=[]
for g in '123':
    row=[]; ref=d(f'codex/g{g}_ref.png'); row.append(draw(f'codex/g{g}_ref.png',ref)); print(g,'ref conf',ref[:,2].round(2).tolist())
    for c in ['A1','A2','clay','B1','B2','Bcolor']:
        p=f'codex/g{g}_{c}.png'
        if not os.path.exists(p): continue
        k=d(p); R[f'g{g}_{c}']=compare(ref,k); print(g,c,R[f'g{g}_{c}']); row.append(draw(p,k))
    rows.append(np.hstack(row+[np.zeros_like(row[0])]*(7-len(row))))
json.dump(R,open('codex17.json','w'),indent=1); cv2.imwrite('codex17.jpg',np.vstack(rows))
