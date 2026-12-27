# 60fps x 41.4s = 2484 帧; 每帧 3 次子曝光 x 沿速度 8 次取样; 可中断续渲
S=/tmp/claude-0/s/667182919740/scratchpad; F=$S/frames5; mkdir -p "$F"; cd "$(dirname "$0")"
printf '%s\n' "0 210 valley" "210 420 valley" "420 630 valley" "630 840 valley" "840 1050 valley" "1050 1266 valley" "1266 1484 clouds" "1484 1702 clouds" "1702 1880 valley" "1880 2056 valley" "2056 2270 valley" "2270 2484 valley" |
xargs -P 3 -L 1 bash -c 'QS="&n=3&only=$2" node render.cjs part $0 $1 '"$F"' 1440 1080 || echo FAIL $0'
echo frames $(ls "$F" | grep -c 'jpg$')
