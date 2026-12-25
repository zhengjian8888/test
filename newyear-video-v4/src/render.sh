# 分段渲染 60fps x 41.4s = 2484 帧, 每帧 4 次采样叠加; 可中断续渲
S=/tmp/claude-0/s/667182919740/scratchpad; F=$S/frames4; mkdir -p "$F"; cd "$(dirname "$0")"
printf '%s\n' "0 160 village" "160 310 village" "310 460 village" "460 613 village" "613 760 canal" "760 905 canal" "905 1048 canal" "1048 1160 gorge" "1160 1266 gorge" "1266 1410 lake" "1410 1555 lake" "1555 1701 lake" "1701 1860 heaven" "1860 2020 heaven" "2020 2180 heaven" "2180 2336 heaven" "2336 2484 village" |
xargs -P 3 -L 1 bash -c 'QS="&n=4&only=$2" node render.cjs part $0 $1 '"$F"' 1440 1080 || echo FAIL $0'
echo frames $(ls "$F" | grep -c 'jpg$')
