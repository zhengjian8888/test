S=/tmp/claude-0/s/667182919740/scratchpad; export NUMBA_NUM_THREADS=1
pids=()
for r in "0 285" "285 570" "570 855" "855 1140"; do set -- $r; python3 film.py part $1 $2 $S/p_$(printf %04d $1).mp4 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || exit 1; done
ls $S/p_*.mp4 | sed "s/.*/file '&'/" > $S/list.txt; echo rendered
