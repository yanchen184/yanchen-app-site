"""部件表：由後到前的繪製順序、側轉深度 z、骨頭權重規則。角色沒有的部件直接略過。"""


def head(name: str, z: float, w: tuple = (('head', 0),), **k) -> dict:
    return {'name': name, 'part': 'head', 'z': z, 'w': w, 'zone': 'head', 'soft': .35, 'step': 44, **k}


def body(name: str, z: float, w: tuple, zone: str = 'body', **k) -> dict:
    return {'name': name, 'part': 'body', 'z': z, 'w': w, 'zone': zone, **k}


EYE = {'y': 0, 'min': .04}
PARTS = [
    head('hair_back', .45, (('head', .35), ('hair', 1)), apart=[-285, 0]),
    body('scarf_tail', .3, (('scarf_tail', .15), ('scarf_tail2', .8)), step=34, apart=[-90, 60]),
    body('shoes', .35, (('root', 0),), apart=[0, 28]),
    body('pants', .45, (('hips', .15), ('root', .9)), apart=[0, 12], soft=.3),
    body('skirt', .45, (('hips', 0),)),
    *(body(f'hand_{k}_{v}', .42, ((f'hand_{k}', 0),), 'hand', variant=v, **({'hide': 'raiseR'} if k == 'R' else {}), side=k, step=22, apart=[x * 1.35, 60])
      for k, x in (('L', -140), ('R', 140)) for v in ('fist', 'open')),
    body('neck', .3, (('head', 0), ('chest', 1)), apart=[330, -120]),
    body('collar_back', .3, (('chest', 0),), step=26),
    body('throat', .3, (('head', .35), ('chest', .8)), step=20),
    body('torso', .55, (('chest', .45), ('hips', 1)), 'belly', soft=1, step=34, cast=[0, 12, .35]),
    body('arm_L', .5, (('arm_L', .34), ('fore_L', .76)), 'arm', soft=.4, step=18, apart=[-140, 10], cast=[7, 5, .2]),
    body('arm_R', .5, (('arm_R', .34), ('fore_R', .76)), 'arm', soft=.4, step=18, apart=[140, 10], cast=[-7, 5, .2], hide='raiseR'),
    body('wave_hand', .5, (('whand_R', 0),), 'hand', show='raiseR', step=22, apart=[140, -20]),
    body('wave_arm', .5, (('wup_R', 0), ('wfore_R', 1)), 'arm', show='raiseR', step=18, bend=46, apart=[140, 10], cast=[-7, 5, .2]),
    body('scarf_front', .72, (('scarf_front', .1), ('scarf_front2', .8)), 'belly', soft=.8, step=32, apart=[260, 40], cast=[4, 7, .22]),
    body('neckline', .6, (('chest', 0),), 'belly', step=22),
    body('gaiter', .5, (('head', .2), ('chest', .8)), 'belly', step=20),
    head('ears', .4, apart=[0, 0]),
    head('face', .85),
    head('mouth', .9, hide='open', apart=[330, 40]),
    head('mouth_open', .9, show='open'),
    head('nose', .92, apart=[330, 0]),
    head('eyewhite', .87, eye=EYE, hide='happy', apart=[330, -160]),
    head('iris', .9, eye=EYE, hide='happy', look=1, apart=[330, -80]),
    head('lash', .9, eye={'y': 0, 'min': .55, 'drop': 1}, apart=[330, -240]),
    body('scarf_loop', .62, (('chest', 0),), 'belly', soft=.3, step=40, apart=[260, -60], cast=[0, 13, .26]),
    head('temples', .55, step=30),
    head('hair_front', .95, (('ahoge', .1), ('head', .26), ('head', .5), ('hair', 1)), apart=[0, -40], cast=[0, 12, .2]),
    head('brow', .94, apart=[330, -300]),
    head('glasses', .9, step=24),
]
