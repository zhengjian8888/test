S=/tmp/claude-0/s/667182919740/scratchpad; O=$1; shift; D=$S/st_$O; mkdir -p $D
rm -f $D/*.jpg; node render.cjs still "$D/%.jpg" 720 540 "$@" | grep -v "^[0-9]"
i=0; for t in "$@"; do cp $D/$t.jpg $D/s_$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -y -loglevel error -i $D/s_%03d.jpg -vf "scale=600:-1,tile=4x$(( (i+3)/4 ))" -frames:v 1 $S/$O.jpg
