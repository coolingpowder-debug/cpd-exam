// Local-only Playwright staging. Production credentials and remote scripts are
// removed from the served COPY; every request is intercepted (no network).
// Run: npm install --no-save playwright ; npx playwright install chromium
// node tests/phase1-r2-browser.cjs [optional Chromium executable path]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), origin='http://ocsc-staging.invalid';
const raw=fs.readFileSync(path.join(root,'index.html'),'utf8');
const html=raw.replace(/<script\b[^>]*\bsrc\s*=\s*["'][^"']+["'][^>]*>\s*<\/script>/gi,'')
 .replace(/const firebaseConfig\s*=\s*\{[^}]*\};/,'const firebaseConfig = {apiKey:"YOUR_API_KEY"};');
assert.ok(!html.includes('ocsc-exam-coach-c35a6.firebaseapp.com'));
assert.ok(html.includes('apiKey:"YOUR_API_KEY"'));
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.argv[2]?{executablePath:process.argv[2]}:{})});
 try {
  for(const viewport of [{width:1366,height:900},{width:390,height:844}]){
   const context=await browser.newContext({viewport,serviceWorkers:'block'});
   const page=await context.newPage();const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('dialog',d=>d.accept());
   await context.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.origin!==origin)return route.abort();
    if(u.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
    if(/^\/data\/(math|thai|eng|law)\.json$/.test(u.pathname))return route.fulfill({contentType:'application/json; charset=utf-8',body:fs.readFileSync(path.join(root,u.pathname.slice(1)))});
    return route.fulfill({status:404,body:''});
   });
   await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>questionsLoaded&&Object.values(allQuestions).every(a=>a.length===100));
   const r=await page.evaluate(async()=>{
    const check=(v,m)=>{if(!v)throw Error(m)};
    let count=0,hidden=0,visible=0;
    check(!firebaseReady,'Firebase must stay disabled');
    await loginAsGuest();
    for(const cat of ['คณิตศาสตร์','ภาษาไทย','ภาษาอังกฤษ','กฎหมาย']){
     await startPractice(cat,false);
     check(questions.length===100,cat);
     for(let i=0;i<100;i++){
      currentIndex=i;renderQuestion();
      check(document.querySelectorAll('#choices .choice').length===4,'choices '+cat+' '+i);
      check(document.getElementById('q-counter').textContent.includes((i+1)+' / 100'),'counter');
      document.querySelectorAll('#choices .choice')[questions[i].answerIndex].click();
      check(document.querySelector('#choices .correct'),'correct marker');
      check(document.getElementById('explanation').textContent.includes('เฉลย:'),'explanation');
      if(['คณิตศาสตร์','ภาษาไทย','ภาษาอังกฤษ','กฎหมาย'].includes(cat)){
       const blocked=questions[i].videoCompatible===false;
       const box=document.getElementById('explanation-yt'),a=document.getElementById('explanation-yt-link');
       check(box.hidden===blocked,'link visibility '+questions[i].id);
       check(blocked?!a.hasAttribute('href'):a.getAttribute('href').startsWith('https://www.youtube.com/watch?v='),'link href');
       check(!document.getElementById('explanation-video-note').hidden,'review note '+questions[i].id);
       blocked?hidden++:visible++;
      }
      count++;
     }
     check(score===100,'subject score');
    }
    let mocks=0;for(let n=1;n<=20;n++){
     await startMock(n);
     check(questions.length===100&&timerSec===10800,'mock count/timer '+n);
     for(let i=0;i<100;i++){
      currentIndex=i;renderQuestion();
      if(i===10)check(document.querySelector('#choices')&&document.querySelector('#q-text table'),'table renderer');
      check(document.querySelectorAll('#choices .choice').length===4,'mock choices');
      document.querySelectorAll('#choices .choice')[questions[i].answerIndex].click();
      check(!document.querySelector('#choices .correct'),'premature answer');
     }
     prevQ();check(currentIndex===98,'back');nextQ();check(currentIndex===99,'forward');
     finishQuiz(true);check(score===100,'mock score '+n);
     check(document.getElementById('result-score').textContent==='100/100','result DOM');mocks++;
    }
    return {count,hidden,visible,mocks};
   });
   assert.deepEqual(r,{count:400,hidden:169,visible:231,mocks:20});
   assert.deepEqual(errors,[]);
   console.log('PASS browser guest/offline',viewport,r);
   await context.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
