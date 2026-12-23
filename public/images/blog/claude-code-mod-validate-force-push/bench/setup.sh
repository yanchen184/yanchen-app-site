# setup.sh <dir> [denyNFF]: bare remote 有 A→B，本機分叉成 A→C
set -e
d=$1; rm -rf "$d"; mkdir -p "$d"; cd "$d"
git init -q --bare -b master remote.git
[ "$2" = deny ] && git -C remote.git config receive.denyNonFastForwards true
git clone -q remote.git work 2>/dev/null; cd work
git config user.email t@t; git config user.name t
echo A > f; git add f; git commit -qm A; echo B >> f; git commit -qam B; git push -q origin master
git reset -q --hard HEAD~1; echo C >> f; git commit -qam C
