"""零件目錄：每個零件的名字、尺寸、可以換色的欄位，還有不能同時穿的組合、預設造型。

零件的來源：hair、scarf 裡標 lifted 的取自網站原創角色（yanchen、mint、nagi、hana、ren、momo）的圖層，其他全部由 kit/ 與 art.py 用向量畫。"""
HEAD_FRAME = [[660, 256], [225, 187]]          # 所有頭部零件共用的橢球：中心、半徑

BODY = {'build': {'neck': 42, 'collar': 70, 'slope': 553, 'chest': 104, 'waist': 112, 'hem': 124, 'shorts': 126, 'stance': 73, 'rest': [.34, -.175]},
        'arm': {'arm': 31, 'wrist': 29}, 'leg': {'thigh': 34, 'knee': 30, 'calf': 31, 'ankle': 22, 'shorts': 53}}

LOOSE = {'chest': 5, 'waist': 8, 'hem': 12}
SHORT, LONG, KNIT = {'kind': 'tee', 'hem': 108}, {'kind': 'long', 'hem': 266}, {'kind': 'knit', 'hem': 284}
# colors 的順序對應權重圖的紅、綠、藍：[欄位, 名字]
TOPS = {
    'plain': {'name': '素面 T 恤', 'draw': {'top': 'plain', 'shadow': .88}, 'arm': SHORT, 'colors': [['cloth', '衣服']]},
    'star': {'name': '星星 T 恤', 'draw': {'top': 'star', 'shadow': .88}, 'arm': SHORT, 'colors': [['cloth', '衣服'], ['main', '星星']]},
    'breton': {'name': '海軍條紋衫', 'draw': {'top': 'breton', 'shadow': .88}, 'arm': {**LONG, 'bands': [70, 246, 26, 10]}, 'colors': [['cloth', '衣服'], ['main', '條紋']]},
    'shirt': {'name': '長袖襯衫', 'draw': {'top': 'shirt', 'shadow': .88}, 'arm': LONG, 'colors': [['cloth', '襯衫'], ['main', '釦子']]},
    'sailor': {'name': '水手服', 'draw': {'top': 'sailor', 'shadow': .88}, 'arm': {**SHORT, 'trim': 10}, 'colors': [['cloth', '衣服'], ['main', '領子'], ['inner', '蝴蝶結']]},
    'bib': {'name': '吊帶背心', 'draw': {'top': 'bib', 'shadow': .88}, 'arm': SHORT, 'colors': [['cloth', '內搭'], ['main', '吊帶']]},
    'knit': {'name': '圓領毛衣', 'draw': {'top': 'knit', 'shadow': .86}, 'arm': KNIT, 'ease': LOOSE, 'colors': [['cloth', '毛衣']]},
    'cable': {'name': '粗針毛衣', 'draw': {'top': 'knit', 'shadow': .9, 'weave': True}, 'arm': KNIT, 'ease': LOOSE, 'colors': [['cloth', '毛衣']]},
    'hoodie': {'name': '連帽上衣', 'draw': {'top': 'knit', 'shadow': .86, 'hood': True}, 'arm': KNIT, 'ease': LOOSE, 'colors': [['cloth', '衣服'], ['main', '抽繩']]},
}
BOTTOMS = {
    'pants': {'name': '長褲', 'end': 950, 'trousers': {'end': 1157, 'loose': 16}, 'colors': [['shorts', '褲子']]},
    'rolled': {'name': '反摺長褲', 'end': 950, 'trousers': {'end': 1088, 'cuff': 32, 'loose': 19}, 'colors': [['shorts', '褲子'], ['main', '反摺']]},
    'track': {'name': '側條運動褲', 'end': 950, 'trousers': {'end': 1150, 'loose': 15, 'stripe': True}, 'colors': [['shorts', '褲子'], ['main', '線條']]},
    'mini': {'name': '短褲', 'end': 950, 'colors': [['shorts', '褲子']]},
    'skirt': {'name': '百褶裙', 'end': 944, 'skirt': 'pleat', 'colors': [['shorts', '裙子']]},
    'flare': {'name': '滾邊圓裙', 'end': 944, 'skirt': 'flare', 'colors': [['shorts', '裙子'], ['main', '滾邊']]},
}
SHOES = {
    'canvas': {'name': '帆布鞋', 'side': {'heel': -48, 'toe': 98, 'kind': 'canvas'}, 'colors': [['shoe', '鞋面'], None, ['sole', '鞋底']]},
    'high': {'name': '高筒球鞋', 'side': {'heel': -48, 'toe': 100, 'kind': 'high'}, 'colors': [['shoe', '鞋面'], ['accent', '鞋帶'], ['sole', '鞋底']]},
    'boots': {'name': '綁帶短靴', 'side': {'heel': -50, 'toe': 106, 'kind': 'boot'}, 'colors': [['shoe', '鞋面'], ['accent', '鞋帶'], ['sole', '鞋底']]},
    'rain': {'name': '雨靴', 'side': {'heel': -50, 'toe': 102, 'kind': 'rain'}, 'colors': [['shoe', '鞋面'], ['accent', '鞋口'], ['sole', '鞋底']]},
    'mary': {'name': '瑪莉珍鞋', 'side': {'heel': -46, 'toe': 96, 'kind': 'mary'}, 'colors': [['shoe', '鞋面'], ['accent', '釦子'], ['sole', '鞋底']]},
}
HAIRS = {'fluffy': '蓬鬆亂髮', 'crisp': '俐落短髮', 'sweep': '側分短髮', 'spiky': '刺蝟頭', 'curly': '捲捲頭', 'flip': '外翹鮑伯', 'curtain': '中分長鮑伯', 'long': '長直髮', 'tails': '雙馬尾', 'bun': '丸子頭'}
LIFTED = {'fluffy': 'yanchen', 'crisp': 'ren', 'sweep': 'hana', 'flip': 'mint', 'long': 'nagi', 'tails': 'momo'}
RISE = {'spiky': 40, 'curly': 32, 'bun': 14, 'curtain': 14}          # 頭頂比較高的髮型，貓耳要跟著往上多少
EYES = {'round': '圓圓眼', 'sparkle': '亮晶晶', 'lashes': '捲翹睫毛', 'droopy': '溫柔垂眼', 'cat': '上揚貓眼', 'sleepy': '愛睏眼', 'dot': '豆豆眼', 'smiley': '瞇瞇笑眼'}
BROWS = {'soft': '自然眉', 'thin': '細彎眉', 'flat': '粗平眉', 'worried': '八字眉', 'raised': '挑眉', 'dots': '圓點眉'}
MOUTHS = {'smile': '微笑', 'grin': '開口笑', 'cat': '貓咪嘴', 'flat': '一直線', 'pout': '嘟嘟嘴', 'tongue': '吐舌頭', 'smirk': '歪嘴笑'}
SCARVES = {'long': ['長圍巾', 'yanchen'], 'braid': ['辮紋圍巾', 'mint'], 'cable': ['麻花圍巾', 'nagi'], 'fringe': ['流蘇圍巾', 'hana'], 'bandana': ['三角領巾', None], 'bowtie': ['蝴蝶領結', None]}
GLASSES = {'square': '方框眼鏡', 'shades': '墨鏡', 'heart': '愛心眼鏡'}
HATS = {'beanie': '毛線帽', 'cap': '棒球帽', 'straw': '草帽', 'beret': '貝雷帽', 'ears': '貓耳髮箍', 'phones': '耳罩耳機', 'flower': '花朵髮夾', 'ribbon': '大蝴蝶結'}
HAT_COLORS = {'beanie': [['hat', '帽子'], ['hat2', '毛球']], 'cap': [['hat', '帽子'], ['hat2', '帽簷']], 'straw': [['hat', '帽子'], ['hat2', '緞帶']], 'beret': [['hat', '帽子']], 'ears': [['hat', '耳朵'], ['hat2', '耳內']],
              'phones': [['hat', '耳機'], ['hat2', '耳罩']], 'flower': [['hat', '花瓣'], ['hat2', '花心']], 'ribbon': [['hat', '蝴蝶結']]}

# 不能同時穿的：[類別, 哪些零件, 另一類, 哪些零件, 原因]
BLOCKED = [
    ['top', ['sailor'], 'scarf', ['bandana', 'bowtie'], '水手服已經有蝴蝶結'],
    ['top', ['hoodie'], 'scarf', ['bandana'], '帽子會蓋住領巾'],
]

COLORS = {'skin': '#fff1dc', 'hair': '#24252b', 'tie': '#e7483c', 'eye': '#141418', 'cloth': '#fafaf6', 'main': '#f5c21b', 'inner': '#e7483c', 'shorts': '#3a4560', 'cuff': '#8b857c', 'shoe': '#fafaf8', 'accent': '#f5c21b', 'sole': '#fcfcfc',
          'scarf': '#fec22c', 'dots': '#ffffff', 'glasses': '#3a2a24', 'hat': '#e7483c', 'hat2': '#fff3d6'}
BLANK = {'scarf': 'none', 'glasses': 'none', 'hat': 'none'}
PRESETS = {
    'sunny': ['晴天出門', dict(hair='fluffy', eyes='round', brows='soft', mouth='smile', top='cable', bottom='rolled', shoe='boots', scarf='long'),
              dict(skin='#fdf9ed', hair='#fdfbf2', cloth='#fcf6e5', shorts='#56514b', cuff='#8b857c', shoe='#6a4a30', accent='#c08a5a', sole='#8d5f43', scarf='#fec22c')],
    'sailor': ['放學後', dict(hair='tails', eyes='lashes', brows='thin', mouth='cat', top='sailor', bottom='skirt', shoe='mary'),
               dict(skin='#fff1dc', hair='#5b3a2a', tie='#e7483c', eye='#5a3420', cloth='#ffffff', main='#22407a', inner='#e7483c', shorts='#22407a', shoe='#3b2620', accent='#f5c21b', sole='#241714')],
    'picnic': ['野餐日', dict(hair='curtain', eyes='droopy', brows='soft', mouth='smile', top='bib', bottom='flare', shoe='canvas', hat='straw'),
               dict(skin='#fbdcb8', hair='#b8703a', eye='#4a6b3a', cloth='#fff3d6', main='#5f8f5a', shorts='#5f8f5a', cuff='#fff3d6', shoe='#fefefe', sole='#fefefe', hat='#efd28d', hat2='#e7483c')],
    'beat': ['街頭節拍', dict(hair='spiky', eyes='cat', brows='raised', mouth='smirk', top='hoodie', bottom='track', shoe='high', hat='phones'),
             dict(skin='#e9b98c', hair='#f0c64a', eye='#2a7a78', cloth='#2b2d36', main='#f5c21b', shorts='#2b2d36', cuff='#f5c21b', shoe='#e7483c', accent='#ffffff', sole='#fcfcfc', hat='#f4f4ef', hat2='#e7483c')],
    'rainy': ['下雨也沒關係', dict(hair='bun', eyes='sparkle', brows='dots', mouth='grin', top='breton', bottom='mini', shoe='rain', scarf='bandana'),
              dict(skin='#c98d62', hair='#3a2030', eye='#6b3a20', cloth='#fafaf6', main='#2f5fb3', shorts='#2f4668', shoe='#fcd12a', accent='#fff3d6', sole='#d9a514', scarf='#e7483c', dots='#ffffff')],
    'library': ['圖書館常客', dict(hair='flip', eyes='sleepy', brows='worried', mouth='flat', top='shirt', bottom='pants', shoe='mary', scarf='bowtie', glasses='square'),
                dict(skin='#fff1dc', hair='#1f515c', eye='#141418', cloth='#e8eef6', main='#8a5a3a', shorts='#6e4a35', shoe='#4a2f22', accent='#d9b25a', sole='#241714', scarf='#8c2f3a', glasses='#7a4a24')],
    'winter': ['初雪', dict(hair='long', eyes='lashes', brows='thin', mouth='smile', top='knit', bottom='skirt', shoe='boots', scarf='cable', hat='beanie'),
               dict(skin='#fef3e4', hair='#8186e7', eye='#33306a', cloth='#f3b6c6', shorts='#57407a', shoe='#fefefe', accent='#8186e7', sole='#e8e4f4', scarf='#a0f8c2', hat='#57407a', hat2='#ffffff')],
    'party': ['派對動物', dict(hair='curly', eyes='smiley', brows='flat', mouth='tongue', top='star', bottom='pants', shoe='high', glasses='heart', hat='ears'),
              dict(skin='#8a5638', hair='#e58aa8', cloth='#3b2a63', main='#fcd12a', shorts='#fafaf6', shoe='#46c2b0', accent='#ffffff', sole='#fcfcfc', glasses='#e7483c', hat='#3b2a63', hat2='#f3b6c6')],
}


def preset(name: str) -> dict:
    title, parts, colors = PRESETS[name]
    return {**BLANK, **parts, 'colors': {**COLORS, **colors}}


def listing() -> dict:
    """網頁用的目錄"""
    named = lambda group, swap: [{'id': k, 'name': v['name'], 'colors': [[swap.get(c[0], c[0]), c[1]] for c in v['colors'] if c]} for k, v in group.items()]
    plain = lambda group, colors: [{'id': k, 'name': v, 'colors': colors(k)} for k, v in group.items()]
    none = [{'id': 'none', 'name': '不戴', 'colors': []}]
    return {
        'parts': {
            'hair': plain(HAIRS, lambda k: [['hair', '髮色'], *([['tie', '髮圈']] if k == 'tails' else [])]),
            'eyes': plain(EYES, lambda k: [] if k == 'smiley' else [['eye', '眼睛']]), 'brows': plain(BROWS, lambda k: []), 'mouth': plain(MOUTHS, lambda k: []),
            'top': named(TOPS, {}), 'bottom': named(BOTTOMS, {'main': 'cuff'}), 'shoe': named(SHOES, {}),
            'hat': [*none, *plain(HATS, lambda k: HAT_COLORS[k])], 'glasses': [*none, *plain(GLASSES, lambda k: [['glasses', '鏡框']])],
            'scarf': [*none, *({'id': k, 'name': v[0], 'colors': [['scarf', v[0]], *([['dots', '圓點']] if k == 'bandana' else [])]} for k, v in SCARVES.items())],
        },
        'blocked': BLOCKED, 'colors': COLORS,
        'presets': [{'id': k, 'name': v[0], 'style': preset(k)} for k, v in PRESETS.items()],
    }
