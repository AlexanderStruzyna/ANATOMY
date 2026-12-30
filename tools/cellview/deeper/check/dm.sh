# dm.sh "drug name" 'regex' [n] [window] [title filter, words joined by +] : NIH DailyMed label text, context windows
k=$(echo "$1${5:+_$5}" | tr ' /+' '___'); f=tools/cellview/deeper/check/.cache/dm/$k.txt
[ -s $f ] || python3 tools/cellview/deeper/check/dmget.py "$1" "${5:-}" $f
[ -s $f ] || { echo "  - no label: $1"; exit; }
h=$(grep -oiP ".{0,${4:-100}}($2).{0,${4:-100}}" $f | head -${3:-1}); [ -n "$h" ] && echo "$h" | sed "s/^/  + /" || echo "  - NO HIT ($(cut -c1-50 $f.title), $(wc -c < $f) b): $2"
