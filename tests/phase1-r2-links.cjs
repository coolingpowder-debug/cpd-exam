const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1); assert.ok(i>=0&&j>i);return html.slice(i,j)};
const bank={'คณิตศาสตร์':JSON.parse(fs.readFileSync(path.join(root,'data/math.json'))),'ภาษาไทย':JSON.parse(fs.readFileSync(path.join(root,'data/thai.json')))};
const el={innerHTML:''};
const context=vm.createContext({allQuestions:bank,$:id=>id==='ep-list'?el:null});
vm.runInContext(part('    const MATH_EPS = [','    let currentSolSubject =')+part('    let currentSolSubject =','    function selectEp(')+part('    function isPhase1Subject(','    function clonePracticeQuestion(')+
  '\nthis.renderAll=()=>{const result=[];for(const subject of ["math","thai","eng","law","plan"]){currentSolSubject=subject;for(const fmt of subject==="thai"?["short","long"]:["short"]){thaiSolFormat=fmt;for(const i of getFilteredSolIndices()){const ep=getSolList()[i];if(!ep.ready||!ep.videoId)continue;currentEpIndices[subject]=i;renderEpList();result.push({subject,ep,html:$("ep-list").innerHTML});}}}return result;};',context);
let numeric=0,flagged=0,compilations=0,other=0;
for(const {subject,ep,html:markup} of context.renderAll()){
 const phase=subject==='math'||subject==='thai',num=typeof ep.ep==='number';
 const expectWatch=ep.isLong||(phase&&num);
 assert.ok(markup.includes('href="https://www.youtube.com/'+(expectWatch?'watch?v=':'shorts/')+ep.videoId+'"'),subject+' '+ep.videoId);
 if(phase&&num){numeric++; const category=subject==='math'?'คณิตศาสตร์':'ภาษาไทย';
  const warned=bank[category].slice((ep.ep-1)*5,ep.ep*5).some(q=>q.videoCompatible===false);
  assert.equal(markup.includes('คลิปเดิมมีบางข้อรอปรับปรุง'),warned);flagged+=Number(warned);
 }else other++;
 if(subject==='math'&&['cX06IyqNmf0','jHLXJdFsKXA'].includes(ep.videoId)){assert.match(markup,/คลิปรวมมีตอนที่อยู่ระหว่างตรวจสอบ/);compilations++;}
}
assert.equal(numeric,40);assert.equal(flagged,21);assert.equal(compilations,2);
console.log('PASS rendered clip library: '+numeric+' numbered math/Thai EP links, '+flagged+' warning flags, '+compilations+' compilation warnings, '+other+' other links retain original format.');
