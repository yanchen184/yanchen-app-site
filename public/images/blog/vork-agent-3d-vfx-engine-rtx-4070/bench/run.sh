cd /root; mkdir -p v out; [ -n "$(find v -type f -name vork 2>/dev/null)" ] || tar xzf vork-linux-x64.tar.gz -C v
V=$(realpath $(find v -type f -name vork | head -1)); export VORK_GPU=cpu; echo "bin $V"; $V --version; cp -r vork-repo/examples ex 2>/dev/null
free -g | sed -n 2p; nproc
r(){ n=$1; shift; s=$(date +%s.%N); "$@" > out/$n.log 2>&1; c=$?; e=$(date +%s.%N); echo "$n exit=$c sec=$(python3 -c "print(round($e-$s,1))") $(grep -E 'Rendered|exposure|rror' out/$n.log | tr '\n' ' ' | cut -c1-400)"; }
r setup $V setup --gpu cpu
r first1 $V render ex/first-scene.json --profile std/draft --set resolution=640x360 --out out/first.png
r first2 $V render ex/first-scene.json --profile std/draft --set resolution=640x360 --out out/first_b.png
sed 's/\[0.12,0.35,0.65\]/[0.75,0.12,0.10]/' ex/first-scene.json > ex/first-red.json
r recolor $V render ex/first-red.json --profile std/draft --set resolution=640x360 --out out/first_red.png
r toon $V render ex/toon.json --set resolution=640x360 --out out/toon.png
r bloom $V render ex/compositor-bloom.json --set resolution=640x360 --out out/bloom.png
r rigid $V render ex/quickstart/rigid-drop.json --profile std/draft --set resolution=640x360 --at 1 --out out/rigid.png
export PYTHONPATH=$(dirname $(find /root/v -type d -name vork -path '*python*' | head -1)); r gen python3 ex/smoke-fire/generate.py /root/sf
r campfire timeout 1500 $V render /root/sf/campfire.json --profile std/path --at 0.5 --set resolution=480x270 --out out/campfire.png
r chimney timeout 1500 $V render /root/sf/chimney-smoke.json --profile std/path --at 1 --set resolution=480x270 --out out/chimney.png
mkdir -p results; cp -r out/* results/; for f in out/*.log; do echo "== $f"; tail -4 $f | cut -c1-400; done
