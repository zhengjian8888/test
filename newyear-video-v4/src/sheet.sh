S=/tmp/claude-0/s/667182919740/scratchpad; O=$1; shift; D=$S/st_$O; mkdir -p "$D"
node render.cjs still "$D/%.jpg" ${WW:-960} ${HH:-720} "$@"; i=0; for t in "$@"; do cp "$D/$t.jpg" "$D/s_$(printf %03d $i).jpg"; i=$((i+1)); done
ffmpeg -y -loglevel error -i "$D/s_%03d.jpg" -vf "scale=${TW:-720}:-1,tile=${C:-3}x$(( (i+${C:-3}-1)/${C:-3} ))" -frames:v 1 "$S/$O.jpg"
