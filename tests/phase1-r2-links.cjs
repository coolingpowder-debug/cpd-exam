const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1); assert.ok(i>=0&&j>i);return html.slice(i,j)};
const bank={'คณิตศาสตร์':JSON.parse(fs.readFileSync(path.join(root,'data/math.json'))),'ภาษาไทย':JSON.parse(fs.readFileSync(path.join(root,'data/thai.json')))};
const el={innerHTML:''};
const context=vm.createContext({allQuestions:bank,$:id=>id==='ep-list'?el:null});
vm.runInContext(part('    const MATH_EPS = [','    let currentSolSubject =')+part('    let currentSolSubject =','    function selectEp(')+part('    function isPhase1Subject(','    function clonePracticeQuestion(')+
  '\nthis.renderAll=()=>{const result=[];for(const subject of ["math","thai","eng","law","plan"]){currentSolSubject=subject;for(const fmt of subject==="thai"?["short","long"]:["short"]){thaiSolFormat=fmt;for(const i of getFilteredSolIndices()){const ep=getSolList()[i];if(!ep.ready||!ep.videoId)continue;currentEpIndices[subject]=i;renderEpList();result.push({subject,ep,html:$("ep-list").innerHTML});}}}return result;};',context);
let numeric=0,flagged=0,compilations=0,other=0,p2b=0,restored=0;
const replacement={math6:"ueEPKh5scUk",math9:"xYW3uFWHLZE",math11:"L6Gw04SXGWs",math12:"KPm-IAZ3QDU",math13:"da2hni-PFe8",math14:"6pUlcnUtJWc",math16:"6_fvVw7gdOQ",math17:"tPpsix9-v34",math20:"nUwWxJXT2Qg",thai7:"pUEmXv_labA",thai8:"rUSG1EEII_c"};
for(const {subject,ep,html:markup} of context.renderAll()){
 const phase=subject==='math'||subject==='thai',num=typeof ep.ep==='number';
 const expectWatch=ep.isLong||(phase&&num);
 assert.ok(markup.includes('href="https://www.youtube.com/'+(expectWatch?'watch?v=':'shorts/')+ep.videoId+'"'),subject+' '+ep.videoId);
 if(replacement[subject+ep.ep]){assert.equal(ep.videoId,replacement[subject+ep.ep]);assert.ok(markup.includes('href="https://www.youtube.com/watch?v='+ep.videoId+'"'));assert.ok(!markup.includes('คลิปเดิมมีบางข้อรอปรับปรุง'));restored++;}
 if(phase&&num){numeric++; const category=subject==='math'?'คณิตศาสตร์':'ภาษาไทย';
  const warned=bank[category].slice((ep.ep-1)*5,ep.ep*5).some(q=>q.videoCompatible===false);
  assert.equal(markup.includes('คลิปเดิมมีบางข้อรอปรับปรุง'),warned);flagged+=Number(warned);
 }else other++;
 const warn2b=['tk_-XqHkfW4','V3wuy13ut4c','MCwT9l2Vd0A','Ppn3UESAbFc','MX-RcXBSkzw','QbfjnlzC1DU','8i-VzsgIVAU'].includes(ep.videoId);
 assert.equal(markup.includes('คลิปสรุปเดิมอยู่ระหว่างตรวจเทียบคลังข้อสอบ'),warn2b,ep.videoId);p2b+=Number(warn2b);
 if(subject==='math'&&['cX06IyqNmf0','jHLXJdFsKXA'].includes(ep.videoId)){assert.match(markup,/คลิปรวมมีตอนที่อยู่ระหว่างตรวจสอบ/);compilations++;}
}
assert.equal(restored,11);console.log("PASS 11 exact replacement links, warnings cleared only for those EPs");assert.equal(p2b,7);console.log("PASS 7 English/Law topic/compilation warnings; old media hrefs unchanged");assert.equal(numeric,40);assert.equal(flagged,10);assert.equal(compilations,2);
console.log('PASS rendered clip library: '+numeric+' numbered math/Thai EP links, '+flagged+' warning flags, '+compilations+' compilation warnings, '+other+' other links retain original format.');

// The pre-load and incomplete-bank fallback must match the fully loaded bank.
let fallbackCount=0;
for (const category of Object.keys(bank)) {
 const expected=Array.from({length:20},(_,i)=>bank[category].slice(i*5,i*5+5).some(q=>q.videoCompatible===false));
 for(const source of [undefined,[],bank[category].slice(0,5),bank[category]]) {
   context.allQuestions={ [category]:source };
   for(let i=0;i<20;i++)assert.equal(context.phase1EpisodeNeedsReview(category,i+1),expected[i],category+' EP '+(i+1));
 }
 fallbackCount+=expected.filter(Boolean).length;
}
assert.equal(fallbackCount,10);
for(const n of [0,21,1.5,NaN])assert.equal(context.phase1EpisodeNeedsReview('คณิตศาสตร์',n),false);
assert.equal(context.phase1EpisodeNeedsReview('ภาษาอังกฤษ',1),false);
context.allQuestions=bank;
console.log('PASS fallback parity: all 40 EP, before load, partial bank, and loaded; 10 warnings');
