# 三段并行渲染; 中断后重跑会自动续渲
S=/tmp/claude-0/s/667182919740/scratchpad; F=$S/frames2; mkdir -p $F; cd "$(dirname "$0")"
p=(); for r in "0 430" "430 860" "860 1290"; do set -- $r; node render.cjs part $1 $2 $F 1440 1080 & p+=($!); done
for x in "${p[@]}"; do wait $x || exit 1; done; echo frames $(ls $F/*.jpg | wc -l)
