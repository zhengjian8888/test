export NUMBA_NUM_THREADS=2 S=/tmp/claude-0/s/667182919740/scratchpad
python3 film.py still $S/s1.png 0.8 1.3 1.8 2.5 3.5 5.5 7 9 10.6 11.6 &
python3 film.py still $S/s2.png 13 15 17 19.3 19.9 21 23 26 28.5 29.6 &
python3 film.py still $S/s3.png 30.3 31 31.8 33 37 &
wait
