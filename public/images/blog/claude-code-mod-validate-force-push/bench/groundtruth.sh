mode=$1; i=0
while IFS= read -r cmd; do i=$((i+1))
  bash setup.sh gt/$i $mode >/dev/null 2>&1
  ( cd gt/$i/work && C=$(git rev-parse HEAD) && eval "$cmd" >/dev/null 2>&1; R=$(git -C ../remote.git rev-parse master); [ "$R" = "$C" ] && echo "$i OVERWRITTEN | $cmd" || echo "$i kept      | $cmd" )
done < variants.txt
