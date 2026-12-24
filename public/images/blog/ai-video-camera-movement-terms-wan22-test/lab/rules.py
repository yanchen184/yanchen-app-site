"""把光流特徵歸到 10 個看得出來的運動家族。門檻只看 seed 1 訂。"""
import json, math, collections
FAM = dict(static='不動', rack_focus='不動', handheld='晃動', pan='水平', truck='水平', tilt='垂直', pedestal='垂直', roll='滾轉', dolly_in='推近', zoom_in='推近', drone='推近', pov='推近', tracking='推近', dolly_out='拉遠', leading='拉遠', orbit='環繞', bullet='環繞', crane_up='升降＋俯仰', crane_down='升降＋俯仰', crash_zoom='急推', whip_pan='甩鏡', dolly_zoom='滑動變焦', fpv='複合', oner='複合')
def judge(d):
    lz = math.log(d['zoom']); ax, ay = abs(d['dx']), abs(d['dy'])
    if d['peak_zoom'] > .12: return '急推'
    if d['peak_move'] > .10: return '甩鏡'
    if d['shake'] > 3 and d['path'] > .1: return '晃動'
    if abs(d['roll']) > 10 and abs(lz) < .4: return '滾轉'
    if ax > .5 and d['resid'] > .12: return '複合' if abs(lz) > .3 else '環繞'
    if abs(lz) > .9 and (ay > .3 or ax > .3) and abs(d['roll']) > 8: return '複合'
    if ay > .12 and abs(lz) > .1 and ay > abs(lz)*.8: return '升降＋俯仰'
    if ax > .04 and ax > abs(lz)*.8: return '水平'
    if ay > .08 and ay > abs(lz)*.8: return '垂直'
    if lz > .09: return '推近'
    if lz < -.09: return '滑動變焦' if d['peak_zoom'] > .018 and d['resid'] > .03 else '拉遠'
    return '不動'
if __name__ == '__main__':
    T = collections.Counter(); miss = []
    for l in open('syn.jsonl'):
        d = json.loads(l); m, s = d['name'].split('__'); ok = judge(d) == FAM[m]; T[s, ok] += 1
        if not ok: miss.append((d['name'], FAM[m], judge(d)))
    for s in sorted({k[0] for k in T}): print(s, T[s, True], '/', T[s, True]+T[s, False])
    print(miss)
    for l in open('real.jsonl'): d = json.loads(l); print(d['name'], judge(d))
