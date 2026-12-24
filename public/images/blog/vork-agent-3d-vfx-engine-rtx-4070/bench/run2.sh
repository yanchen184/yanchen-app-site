cd /root; V=$(realpath $(find v -type f -name vork | head -1)); export VORK_GPU=cpu PATH=$(dirname $V):$PATH; mkdir -p out2
r(){ n=$1; shift; s=$(date +%s.%N); "$@" > out2/$n.log 2>&1; c=$?; e=$(date +%s.%N); echo "$n exit=$c sec=$(python3 -c "print(round($e-$s,1))") $(grep -E 'Rendered|exposure|rror' out2/$n.log | tr '\n' ' ' | cut -c1-500)"; cp out2/$n* results/ 2>/dev/null; }
export PYTHONPATH=$(dirname $(find /root/v -type d -name vork -path '*python*' | head -1)); r gen python3 ex/smoke-fire/generate.py /root/sf
r hd vork render ex/first-scene.json --profile std/draft --set resolution=1920x1080 --out out2/hd.png
r campfire timeout 1500 vork render /root/sf/campfire.json --profile std/path --at 0.5 --set resolution=480x270 --out out2/campfire.png
r chimney timeout 1500 vork render /root/sf/chimney-smoke.json --profile std/path --at 1 --set resolution=480x270 --out out2/chimney.png
