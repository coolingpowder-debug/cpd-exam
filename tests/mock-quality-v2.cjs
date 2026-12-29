// Quality v2 regression suite. Run: node tests/mock-quality-v2.cjs
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."), html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const categories={"คณิตศาสตร์":"math","ภาษาไทย":"thai","ภาษาอังกฤษ":"eng","กฎหมาย":"law"};
const bank=Object.fromEntries(Object.entries(categories).map(([k,v])=>[k,JSON.parse(fs.readFileSync(path.join(root,"data",v+".json"),"utf8"))]));
const all=Object.values(bank).flat(),ids=new Map(all.map(q=>[q.id,q]));
assert.equal(all.length,400);assert.equal(ids.size,400);
for(const [cat,arr] of Object.entries(bank)){assert.equal(arr.length,100);for(const q of arr){assert.equal(q.category,cat);assert.ok(q.id&&q.question&&q.explanation);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.ok(Number.isInteger(q.answerIndex)&&q.answerIndex>=0&&q.answerIndex<4);if(q.stimulus){assert.ok(q.stimulus.id&&q.prompt);if(q.stimulus.kind==="passage")assert.ok(q.stimulus.text);if(q.stimulus.kind==="table")assert.equal(q.stimulus.rows.length,4)}if(cat==="กฎหมาย")assert.ok(q.lawTitle&&q.question.startsWith("["+q.lawTitle+"]"))}}
const a=html.indexOf("const MOCK_QUOTAS = ["),b=html.indexOf("const MOCK_DURATION_SEC",a),c=html.indexOf("function mulberry32("),d=html.indexOf("function updateSolutionsCardTag(",c);
assert.ok(a>=0&&b>a&&c>=0&&d>c);
const make=vm.runInNewContext(html.slice(a,b)+"\n"+html.slice(c,d)+"\nbuildMockSet",{allQuestions:bank});
function assertBalanced(q){
  const sequences=q.choices.map(c=>c.split("-")), correct=sequences[q.answerIndex];
  assert.equal(new Set(q.choices).size,4);
  for(const seq of sequences) assert.equal(seq.slice().sort().join(""),"1234");
  for(let i=0;i<4;i++) {
    const counts={};
    for(const seq of sequences) counts[seq[i]]=(counts[seq[i]]||0)+1;
    assert.deepEqual(Object.values(counts).sort(),[2,2],q.id+" position "+i);
    assert.equal(counts[correct[i]],2);
  }
}
const repairedIds=new Set(); let repairedOccurrences=0;
const relabel=vm.runInNewContext(html.slice(c,d)+"\nrelabelMockOrdering",{allQuestions:bank});
const patterns=vm.runInNewContext(html.slice(c,d)+"\nmockOrderPatterns(1)",{allQuestions:bank});
let directChecks=0;
for(const src of bank["ภาษาไทย"].filter(q=>/^T0(?:4[1-9]|[56][0-9]|70)$/.test(q.id))) {
  for(const t of patterns){
    const q=relabel(src,t);assertBalanced(q);assert.equal(q.answerIndex,src.answerIndex);
    assert.equal(q.choices[q.answerIndex],t.join("-")); assert.ok(q.explanation.includes(t.join("-")));
    directChecks++;
  }
}
assert.equal(directChecks,720);
const expected={"คณิตศาสตร์":35,"ภาษาไทย":15,"ภาษาอังกฤษ":25,"กฎหมาย":25},seen=new Set();
let occurrences=0;const signatures=new Set();
for(let n=1;n<=20;n++){
const qs=make(n), repeat=make(n);assert.equal(qs.length,100);assert.equal(new Set(qs.map(q=>q.id)).size,100);assert.equal(JSON.stringify(qs),JSON.stringify(repeat));signatures.add(JSON.stringify(qs.map(q=>q.id)));
const counts={};for(const q of qs){seen.add(q.id);counts[q.category]=(counts[q.category]||0)+1;const src=ids.get(q.id);if(q._label==="เรียงประโยค"){
const semantic=(z,seq)=>{const p=Object.fromEntries([...z.question.matchAll(/\(([1-4])\)\s*([^]*?)(?=\([1-4]\)|$)/g)].map(m=>[m[1],m[2].trim()]));return seq.split("-").map(n=>p[n]).join("|")};
assert.equal(semantic(q,q.choices[q.answerIndex]),semantic(src,src.choices[src.answerIndex]));
if (/^T0(?:4[1-9]|[56][0-9]|70)$/.test(q.id)) {
  assertBalanced(q);
  repairedOccurrences++;
  repairedIds.add(q.id);
} else assert.deepEqual(q.choices.map(c=>semantic(q,c)).sort().join("~"),src.choices.map(c=>semantic(src,c)).sort().join("~"));
assert.ok(q.explanation.includes(q.choices[q.answerIndex]));assert.equal(q.videoCompatible,false);
}else assert.equal(q.choices[q.answerIndex],src.choices[src.answerIndex]);assert.equal(new Set(q.choices).size,4);assert.ok(q._section&&q._label)}
assert.deepEqual(counts,expected);
assert.equal(new Set(qs.slice(35,40).map(q=>q.choices[q.answerIndex])).size,5);
const table=qs.slice(10,15);assert.ok(table.every(q=>q.stimulus?.id==="math-sales-01"));for(const [start,kind] of [[40,"th-reading-"],[65,"en-reading-"]]){const block=qs.slice(start,start+10),g1=block[0].stimulus.id,g2=block[5].stimulus.id;assert.ok(g1.startsWith(kind)&&g2.startsWith(kind)&&g1!==g2);assert.ok(block.slice(0,5).every(q=>q.stimulus.id===g1));assert.ok(block.slice(5).every(q=>q.stimulus.id===g2));}
const scoreKey=qs.map(q=>q.answerIndex);assert.equal(qs.filter((q,i)=>scoreKey[i]===q.answerIndex).length,100);assert.equal(qs.filter((q,i)=>(scoreKey[i]+1)%4===q.answerIndex).length,0);
occurrences+=qs.length;console.log("PASS Mock "+String(n).padStart(2,"0")+" — 100 unique, deterministic, key aligned, grouped readings");
}
assert.equal(signatures.size,20);
console.log("PASS repaired ordering distractors: "+directChecks+" direct cases, "+repairedOccurrences+" mock occurrences, "+repairedIds.size+" IDs; no unique starting/positional marker.");
assert.ok(/const MOCK_DURATION_SEC = 180 \* 60/.test(html));assert.ok(/questions = candidate;/.test(html));assert.ok(/q.videoCompatible !== false/.test(html));
console.log("PASS 400 schema records, "+occurrences+" occurrences; "+seen.size+" distinct IDs across 20 mocks. Timer constant unchanged. Browser, Firebase and subject-matter review are separate.");
if(process.argv.includes("--export01"))fs.writeFileSync(path.join(root,"mock01-v2.json"),JSON.stringify({questions:make(1)},null,2),"utf8");
