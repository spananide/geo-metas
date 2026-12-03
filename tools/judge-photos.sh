#!/usr/bin/env bash
# Lets Gemini (agy) pick the best Mapillary candidates per meta and mark the clue.
# Reads .photo-cache/<id>/candidates.json + sheets, merges answers into tools/photo-picks.json.
# Usage: bash tools/judge-photos.sh [<id-prefix regex e.g. de- or [a-f]>] [batch size, default 12]
set -euo pipefail
prefix="${1:-}"; size="${2:-12}"
out=.photo-cache/judge; mkdir -p "$out"
[ -f tools/photo-picks.json ] || echo '{}' > tools/photo-picks.json

# metas with candidates but no pick yet
mapfile -t todo < <(node -e '
const fs=require("fs"),picks=JSON.parse(fs.readFileSync("tools/photo-picks.json","utf8"));
for(const d of fs.readdirSync(".photo-cache"))
  if(new RegExp("^"+process.argv[1]).test(d)&&fs.existsSync(`.photo-cache/${d}/candidates.json`)&&!(d in picks))console.log(d)' "$prefix")
echo "${#todo[@]} metas to judge"

for ((i = 0; i < ${#todo[@]}; i += size)); do
  batch=("${todo[@]:i:size}"); f="$out/batch-$$-$i.json"
  list=$(node -e '
const fs=require("fs");const all=Object.fromEntries(fs.readdirSync("src/data/metas").flatMap(f=>JSON.parse(fs.readFileSync("src/data/metas/"+f,"utf8")).map(m=>[m.id,m])));
for(const id of process.argv.slice(1)){const m=all[id],c=JSON.parse(fs.readFileSync(`.photo-cache/${id}/candidates.json`,"utf8"));
console.log(`- id: ${id}\n  title: ${m.title}\n  text: ${m.text.replace(/\s+/g," ")}\n  sheet: .photo-cache/sheets/${id}.jpg\n  photos: ${c.map(x=>`${x.n} = .photo-cache/${id}/${x.n}.jpg`).join(", ")}`)}' "${batch[@]}")
  agy -p "$(sed "s|{{OUT}}|$f|" tools/judge-prompt.md)

$list" --dangerously-skip-permissions --model "${AGY_MODEL:-gemini-4-hydrogen-medium}" > "${f%.json}.log" 2>&1 || true
  # several judges may run in parallel (one per prefix): lock the merge
  until mkdir .photo-cache/judge.lock 2>/dev/null; do sleep 1; done
  node -e '
const fs=require("fs"),[f,...ids]=process.argv.slice(1);let got={};try{got=JSON.parse(fs.readFileSync(f,"utf8"))}catch{console.log("no result",f);process.exit(0)}
const picks=JSON.parse(fs.readFileSync("tools/photo-picks.json","utf8"));
for(const id of ids)if(Array.isArray(got[id]))picks[id]=got[id].filter(p=>Number.isInteger(p.n)&&p.box?.length===4&&p.box.every(v=>v>=0&&v<=1)&&p.box[2]>p.box[0]&&p.box[3]>p.box[1]).slice(0,2);
fs.writeFileSync("tools/photo-picks.json",JSON.stringify(Object.fromEntries(Object.entries(picks).sort()),null,1)+"\n");
console.log(ids.map(id=>`${id}: ${picks[id]?.length??"?"}`).join("\n"))' "$f" "${batch[@]}"
  rmdir .photo-cache/judge.lock
done
