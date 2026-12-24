import json
# 類別: [(id, 中文, 英文標籤, 形狀, 單一事件, 提示詞)]
D = {
"impact":"""door-slam|關門|a wooden door slamming shut|impulse|1
hammer-nail|鐵鎚敲釘|a hammer hitting a nail|impulse|1
wood-knock|敲木頭|a knock on wood|impulse|1
metal-clang|金屬碰撞|a metal clang|decay|1
glass-shatter|玻璃碎裂|glass shattering|decay|1
rock-drop|石頭落地|a rock dropping on concrete|impulse|1
book-thud|書本落桌|a heavy book thudding on a desk|impulse|1
punch|拳擊|a punch hitting a bag|impulse|1
ball-bounce|籃球落地|a basketball bouncing once|impulse|1
coin-drop|硬幣落桌|a coin dropping on a table|decay|1""",
"ui":"""ui-click|按鈕點擊|a short interface click|impulse|1
ui-toggle|開關切換|a light switch flicking|impulse|1
ui-pop|泡泡彈出|a bubble pop|impulse|1
ui-error|錯誤提示|an error buzzer|decay|1
ui-success|成功提示|a success chime|decay|0
ui-notify|通知鈴|a notification bell|decay|1
ui-type|鍵盤一鍵|a keyboard key press|impulse|1
ui-camera|相機快門|a camera shutter|impulse|1
ui-beep|嗶聲|an electronic beep|impulse|1
ui-stamp|蓋章|a rubber stamp on paper|impulse|1""",
"game":"""coin-pickup|撿金幣|a video game coin pickup|decay|1
jump|跳躍|a cartoon jump|impulse|1
laser|雷射槍|a laser gun shot|decay|1
power-up|能力提升|a power up rising tone|swell|0
sword-swing|揮劍|a sword swing whoosh|swell|1
sword-clash|劍擊|swords clashing|decay|1
arrow-hit|箭命中|an arrow hitting a wooden target|impulse|1
explosion|爆炸|an explosion|decay|1
magic-cast|施法|a magic spell shimmer|swell|0
game-over|遊戲結束|a descending game over tone|decay|0""",
"nature":"""thunder|打雷|a thunder clap|decay|1
rain|下雨|steady rain|sustain|0
wind|風聲|howling wind|sustain|0
stream|溪流|a flowing stream|sustain|0
waves|海浪|an ocean wave crashing|swell|0
fire|營火|a crackling campfire|sustain|0
water-drop|水滴|a single water drop|impulse|1
leaves|踩落葉|dry leaves rustling|sustain|0
splash|落水|a splash into water|decay|1
hail|冰雹|hail falling on a roof|sustain|0""",
"animal":"""dog-bark|狗叫|a dog bark|impulse|1
cat-meow|貓叫|a cat meow|swell|1
rooster|公雞|a rooster crowing|swell|1
cow|牛叫|a cow mooing|swell|1
sheep|羊叫|a sheep bleating|swell|1
frog|青蛙|a frog croaking|impulse|1
crow|烏鴉|a crow cawing|impulse|1
bird-chirp|鳥鳴|a small bird chirping|sustain|0
bee|蜜蜂|a bee buzzing|sustain|0
horse|馬蹄|horse hooves galloping|sustain|0""",
"machine":"""car-horn|汽車喇叭|a car horn|sustain|1
engine-start|引擎發動|a car engine starting|swell|0
siren|警笛|a police siren|sustain|0
helicopter|直升機|a helicopter flying|sustain|0
train-horn|火車鳴笛|a train horn|sustain|1
drill|電鑽|an electric drill|sustain|0
vacuum|吸塵器|a vacuum cleaner|sustain|0
printer|印表機|a printer printing|sustain|0
clock-tick|時鐘滴答|a clock ticking|sustain|0
alarm-clock|鬧鐘|an alarm clock ringing|sustain|0""",
"home":"""toilet|馬桶沖水|a toilet flushing|swell|0
zipper|拉鍊|a zipper being closed|sustain|1
paper-tear|撕紙|paper being torn|sustain|1
cup-pour|倒水|water being poured into a cup|sustain|0
can-open|開罐|a soda can being opened|decay|1
scissors|剪刀|scissors cutting paper|impulse|1
door-creak|門軸吱嘎|a creaky door opening|sustain|1
doorbell|門鈴|a doorbell|decay|1
lock-click|上鎖|a door lock clicking|impulse|1
broom|掃地|a broom sweeping the floor|sustain|0""",
"human":"""footstep|單一腳步|one footstep on a hard floor|impulse|1
clap|單次拍手|a single hand clap|impulse|1
applause|鼓掌|a crowd applauding|sustain|0
cough|咳嗽|a person coughing|impulse|1
sneeze|打噴嚏|a person sneezing|decay|1
snore|打呼|a person snoring|swell|0
laugh|笑聲|a person laughing|sustain|0
baby-cry|嬰兒哭|a baby crying|sustain|0
finger-snap|彈指|a finger snap|impulse|1
gulp|吞嚥|a person gulping a drink|impulse|1""",
"transition":"""whoosh-short|短促咻聲|a short whoosh|swell|1
whoosh-long|長咻聲|a long airy whoosh|swell|1
riser|上升音|a cinematic riser|swell|0
boom|低沉重擊|a deep cinematic boom|decay|1
glitch|故障雜訊|a digital glitch|impulse|0
tape-stop|磁帶停止|a tape stop effect|decay|1
record-scratch|刮唱片|a vinyl record scratch|impulse|1
drum-roll|小鼓滾奏|a snare drum roll|sustain|0
cymbal|銅鈸|a cymbal crash|decay|1
bell-toll|鐘聲|a large church bell tolling once|decay|1""",
"cartoon":"""boing|彈簧|a cartoon spring boing|decay|1
slide-whistle|滑哨|a slide whistle|swell|1
squeak-toy|啾啾玩具|a squeaky toy|impulse|1
fart|放屁聲|a fart|sustain|1
bicycle-bell|腳踏車鈴|a bicycle bell|decay|1
balloon-pop|氣球爆|a balloon popping|impulse|1
cork-pop|開軟木塞|a cork popping out of a bottle|impulse|1
bite|咬一口|a crunchy bite|impulse|1
kiss|親吻聲|a kiss|impulse|1
splat|啪嘰|a wet splat|impulse|1"""}
out=[]
for g,t in D.items():
    for l in t.split("\n"):
        i,zh,en,sh,one=l.split("|"); single=one=="1"
        out.append(dict(id=i,zh=zh,label=en,group=g,shape=sh,single=single,prompt=(f"one single isolated {en.split(' ',1)[1] if en.split(' ')[0] in('a','an','one') else en}, only once, then silence, dry close-up recording" if single else f"{en}, isolated, clean close-up recording")))
json.dump(out,open("catalog.json","w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=1);print(len(out),len({o['id'] for o in out}),out[3]["prompt"])
