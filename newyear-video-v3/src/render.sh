# 三段并行渲染 41.4s = 1242 帧; 中断后重跑会自动续渲
S=/tmp/claude-0/s/667182919740/scratchpad; F=$S/frames3; mkdir -p $F; cd "$(dirname "$0")"
p=(); for r in "0 414" "414 828" "828 1242"; do set -- $r; node render.cjs part $1 $2 $F 1440 1080 & p+=($!); done
for x in "${p[@]}"; do wait $x || exit 1; done; echo frames $(ls $F/*.jpg | wc -l)
