// Node VM regression harness for real subject-practice code. No network / Firebase writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const names={'คณิตศาสตร์':'math','ภาษาไทย':'thai','ภาษาอังกฤษ':'eng','กฎหมาย':'law'};
const bank=Object.fromEntries(Object.entries(names).map(([k,v])=>[k,JSON.parse(fs.readFileSync(path.join(root,'data',v+'.json'),'utf8'))]));
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert.ok(i>=0&&j>i);return html.slice(i,j)};
const elements={};function el(id){return elements[id] ||= {style:{},classList:{add(){},remove(){}},children:[],appendChild(x){this.children.push(x)},removeAttribute(){},set textContent(v){this._text=v;this.children=[]},get textContent(){return this._text},set innerHTML(v){this.children=[]},get innerHTML(){return ''}}}
let confirmResponse=true,alerts=[],writes=[],screen='';
const ctx=vm.createContext({allQuestions:bank,questionsLoaded:true,user:{uid:'test-only'},firebaseReady:true,mode:'practice',currentCategory:null,questions:[],currentIndex:0,answers:{},checked:{},score:0,mockSubmitted:false,practiceReturnScreen:'result',window:{_userProgress:{}},$:el,document:{createElement:()=>el(Symbol())},alert:s=>alerts.push(s),confirm:()=>confirmResponse,setReviewMode(v){ctx.window._reviewMode=v},stopTimer(){},showScreen(s){screen=s},updateScoreBar(){},MATH_EPS:[],THAI_EPS:[],ENG_EPS:[],LAW_EPS:[],db:{collection(){return{doc(){return{async set(payload){writes.push(payload)}}}}}},firebase:{firestore:{FieldValue:{serverTimestamp:()=>0}}},console});
vm.runInContext(part('    function shuffleInPlace(', '    function sample(')+part('    async function saveProgress()', '    async function loadUserProgress()')+part('    async function startEpPractice(', '    function startTimer(')+part('    function renderQuestion()', '    function selectChoice(')+part('    function selectChoice(', '    function nextQ(')+part('    async function startTopicPractice(', '    function buildPracticeTopicReport(')+'\nthis.revision=PRACTICE_BANK_REVISION;',ctx);
(async()=>{
for(const [key,src] of Object.entries(bank)){
 const before=JSON.stringify(src);
 await ctx.startPractice(key,false);assert.equal(screen,'quiz');assert.equal(ctx.questions.length,100);assert.equal(ctx.questions.map(q=>q.id).join(),src.map(q=>q.id).join());
 // Exercise the actual renderer/choice handler for every question and every answer.
 for(let i=0;i<100;i++){ctx.currentIndex=i;ctx.renderQuestion();assert.equal(elements['q-counter'].textContent,`ข้อ ${i+1} / 100`);assert.equal(elements.choices.children.length,4);ctx.selectChoice(ctx.questions[i].answerIndex);assert.equal(ctx.score,i+1);assert.ok(elements.explanation.textContent.startsWith('เฉลย:'));}
 await ctx.saveProgress();assert.equal(ctx.window._userProgress[key].finished,true);
 ctx.window._userProgress={};
 await ctx.startPractice(key,true);assert.equal(ctx.questions.length,100);assert.equal(new Set(ctx.questions.map(q=>q.id)).size,100);
 for(const q of ctx.questions){const b=src.find(x=>x.id===q.id);assert.equal(q.choices[q.answerIndex],b.choices[b.answerIndex]);}
 const groups=new Map();ctx.questions.forEach((q,i)=>{if(q.stimulus?.id){if(!groups.has(q.stimulus.id))groups.set(q.stimulus.id,[]);groups.get(q.stimulus.id).push(i)}});
 for(const indices of groups.values())assert.equal(indices.at(-1)-indices[0]+1,indices.length);
 ctx.currentIndex=0;ctx.selectChoice(ctx.questions[0].answerIndex);await ctx.saveProgress();
 const snapshot=ctx.window._userProgress[key];assert.equal(snapshot.bankRevision,ctx.revision);assert.equal(snapshot.score,1);
 const oldIds=ctx.questions.map(q=>q.id).join();await ctx.startPractice(key,false);assert.equal(ctx.questions.map(q=>q.id).join(),oldIds);assert.equal(ctx.score,1);assert.equal(ctx.checked[0],true);
 // Incompatible snapshots cannot attach stale choices/answers to revised questions.
 const corrupt={...snapshot,bankRevision:'old'};ctx.window._userProgress[key]=corrupt;
 confirmResponse=false;const n=writes.length;await ctx.startPractice(key,false);assert.equal(writes.length,n);assert.equal(ctx.window._userProgress[key],corrupt);
 confirmResponse=true;await ctx.startPractice(key,false);assert.equal(ctx.score,0);assert.equal(Object.keys(ctx.answers).length,0);
 const bad={...snapshot,session:snapshot.session.map((q,i)=>i? q:{...q,choices:['bad','a','b','c']})};assert.equal(ctx.restorePracticePool(ctx.fullPracticePool(key),bad),null);
 const old=JSON.stringify(src);assert.equal(old,before);
 console.log('PASS',key,'100/100 rendered and answered, shuffled key/group integrity, resume, legacy refusal/reset');
}
for(const [key,src] of Object.entries(bank)){
 for(let ep=1;ep<=20;ep++){const count=writes.length;await ctx.startEpPractice(key,ep);assert.equal(ctx.questions.map(q=>q.id).join(),src.slice((ep-1)*5,ep*5).map(q=>q.id).join());ctx.selectChoice(ctx.questions[0].answerIndex);await ctx.saveProgress();assert.equal(writes.length,count);}
}
ctx.lastWeakTopics=[{category:'คณิตศาสตร์',subtopic:'ตาราง',label:'ตาราง',section:'คิดวิเคราะห์'}];const count=writes.length;
await ctx.startTopicPractice(0);assert.equal(ctx.currentIndex,0);assert.equal(ctx.currentCategory,'คณิตศาสตร์');assert.equal(ctx.questions.length,6);ctx.selectChoice(ctx.questions[0].answerIndex);await ctx.saveProgress();assert.equal(writes.length,count);
console.log('PASS 80 five-question EP slices and targeted topic practice do not overwrite full-subject progress');
console.log('PASS all tests used isolated mock DOM and fake persistence only; not browser or real Firebase.');
})().catch(e=>{console.error(e);process.exitCode=1});
