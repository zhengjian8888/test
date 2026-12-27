# 60fps x 41.4s = 2484 帧; 每帧 6 次子曝光 x 沿速度 8 次取样 (悬停段 3 次); 已有的帧自动跳过, 可中断续渲
S=${WORK:-/tmp/claude-0/s/667182919740/scratchpad}; F=$S/frames6; mkdir -p "$F"; cd "$(dirname "$0")"
{ for a in $(seq 394 73 1240); do b=$((a+73)); [ $b -gt 1266 ] && b=1266; echo "$a $b valley 6"; done
  for a in $(seq 2056 72 2470); do b=$((a+72)); [ $b -gt 2484 ] && b=2484; echo "$a $b valley 6"; done
  for a in 1266 1339 1412 1485 1558 1631; do b=$((a+73)); [ $b -gt 1702 ] && b=1702; echo "$a $b clouds 6"; done
  echo "1702 1791 valley 6"; echo "1791 1880 valley 6"; echo "1880 1968 valley 6"; echo "1968 2056 valley 6"
  echo "0 95 valley 6"; echo "95 190 valley 6"; echo "190 290 valley 3"; echo "290 394 valley 3"; } |
xargs -P 3 -L 1 bash -c 'QS="&n=$3&only=$2" node render.cjs part $0 $1 '"$F"' 1440 1080 || echo FAIL $0'
echo frames $(ls "$F" | grep -c 'jpg$')
