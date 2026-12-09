/* Browser checks for the "Which method do I use?" guide (choose.html). Run from the repository root with the site served:
     python3 -m http.server 4340 --bind 127.0.0.1
     STAT4340_KATEX=/path/to/katex/dist node tests/choose.mjs     (KATEX only for offline runs)
   It checks every link, all 30 chooser paths, the drill's scenarios (conditions hold, every method appears) and its grading, layout from 375 to 1440 px, and console errors. */
import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('test-results',{recursive:true});
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.STAT4340_PLAYWRIGHT||'playwright');
const base=process.env.STAT4340_URL||'http://127.0.0.1:4340';
const browser=await chromium.launch({...(process.env.STAT4340_BROWSER==='chromium'?{}:{channel:'chrome'}),headless:true});
const ctx=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
if(process.env.STAT4340_KATEX)await ctx.route(/cdn\.jsdelivr\.net\/npm\/katex@[^/]+\/dist\//,r=>{const f=r.request().url().split('/dist/')[1].split('?')[0];r.fulfill({path:`${process.env.STAT4340_KATEX}/${f}`});});
const page=await ctx.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::/.test(m.text()))errors.push(m.text());});
const ready=()=>page.waitForFunction(()=>window.katex!==undefined&&document.querySelectorAll('.katex').length>0,null,{timeout:15000});
await page.goto(`${base}/choose.html`,{waitUntil:'networkidle'});await ready();
// 1. links resolve (static, from built files)
const hrefs=await page.evaluate(()=>{const s=new Set();for(const m of Object.values(WhichMethod.METHODS)){s.add(m.link);if(m.table)s.add(m.table[0]);}document.querySelectorAll('main a[href]').forEach(a=>{const h=a.getAttribute('href');if(!/^https?:|^#/.test(h))s.add(h);});return [...s];});
let bad=[];for(const h of hrefs){const [f,id]=h.split('#');if(!existsSync(f)){bad.push(h+' (file)');continue;}if(id&&!new RegExp(`id="${id}"`).test(readFileSync(f,'utf8')))bad.push(h);}
assert.deepEqual(bad,[],'broken links: '+bad.join(', '));console.log('PASS links',hrefs.length);
// 2. exhaustive chooser
const paths=await page.evaluate(async()=>{const out=[];const tree=document.querySelector('#chooser');
 const reset=()=>{const r=tree.querySelector('[data-reset]');if(r)r.click();};
 const state=()=>[...tree.querySelectorAll('.chooser-q button[aria-pressed=true]')].map(b=>b.dataset.v);
 function dfs(prefix){ // replay prefix from scratch
  for(let i=0;i<prefix.length;i++){const b=[...tree.querySelectorAll('.chooser-opts button')].find(x=>x.dataset.v===prefix[i]);b.click();}
  if(!prefix.length){const r=tree.querySelector('[data-reset]');if(r)r.click();else{const f=tree.querySelector('.chooser-opts button');f.click();}}
  const res=tree.querySelector('.chooser-result');if(res){out.push({path:prefix,h3:res.querySelector('h3').textContent,txt:res.innerText,link:[...res.querySelectorAll('a[href]')].find(a=>/Read this method/.test(a.textContent)).getAttribute('href')});return;}
  const q=tree.querySelectorAll('.chooser-q')[prefix.length];const opts=[...q.querySelectorAll('button')].map(b=>b.dataset.v);for(const v of opts)dfs([...prefix,v]);}
 dfs([]);return out;});
const NAME={bin:'module-3.html#binomial',hyper:'module-3.html#hypergeometric',nb:'module-3.html#negbin',pois:'module-3.html#poisson',unif:'module-4.html#uniform',norm:'module-4.html#normal',exp:'module-4.html#exponential',gamma:'module-4.html#gamma',mom:'module-6.html#moments',mle:'module-6.html#mle',judge:'module-6.html#unbiased',zci:'module-7.html#z-interval',lzci:'module-7.html#large-sample',tci:'module-7.html#t-interval',wald:'module-7.html#proportion',wilson:'module-7.html#wilson',chici:'module-7.html#variance',ztest:'module-8.html#z-test',lztest:'module-8.html#large-z',ttest:'module-8.html#t-test',ptest:'module-8.html#p-test',powern:'power.html'};
const expect=p=>{const [t,...r]=p;if(t==='model')return r[0]==='count'?r[1]:r[1];if(t==='est')return r[0];if(t==='size')return'powern';
 // infer: par, [goal], [dir], [sig], [size|cnd]
 const par=r[0];if(par==='var')return'chici';
 const goal=r[1];if(par==='prop')return goal==='test'?'ptest':(r[2]==='yes'?'wald':'wilson');
 const rest=goal==='test'?r.slice(3):r.slice(2);const pre=rest[0]==='known'?'z':rest[1]==='large'?'lz':'t';return pre+(goal==='ci'?'ci':'test');};
assert.equal(paths.length,30,'30 complete paths, got '+paths.length);
for(const p of paths){const k=expect(p.path);assert.equal(p.link,NAME[k],`path ${p.path} → ${p.link} (${p.h3}), expected ${NAME[k]}`);
 if(/test$/.test(k)){const d=p.path.includes('gt')?'greater than':p.path.includes('lt')?'less than':'different from';assert.ok(p.txt.includes('Rejection region'),'direction shown');}
 if(['ztest','lztest','ttest','ptest'].includes(k)){const d=p.path.find(v=>['gt','lt','ne'].includes(v));assert.ok(p.txt.includes({gt:'greater than',lt:'less than',ne:'different from'}[d]),'dir '+d+' in result');}}
console.log('PASS chooser: 30 paths, every result matches');
// 3. scenario generators (many random runs)
const sc=await page.evaluate(()=>{const S=WhichMethod.SCEN,G=WhichMethod.GROUPS,M=WhichMethod.METHODS,T=['ztest','lztest','ttest','ptest'];const bad=[],count={};const rows=[];
 for(let i=0;i<S.length;i++)for(let r=0;r<400;r++){const s=S[i]();count[s.m]=(count[s.m]||0)+1;
  if(!G[s.g]||!G[s.g].order.includes(s.m)||!M[s.m])bad.push(['group',i,s.m]);
  if(T.includes(s.m)!==!!s.d)bad.push(['dir',i,s.m,s.d]);
  if(/undefined|NaN|Infinity|null/.test(s.t+s.why))bad.push(['text',i,s.t]);
  if(r<3)rows.push({i,m:s.m,d:s.d,t:s.t});
  const t=s.t;let q;
  if(s.m==='wald'){q=t.match(/sample of (\d+) voters, (\d+) support/);const n=+q[1],x=+q[2];if(x<10||n-x<10)bad.push(['wald cond',t]);}
  if(s.m==='wilson'){q=t.match(/sample of (\d+) (?:circuit boards|patients), (\d+)/);const n=+q[1],x=+q[2];const succ=/respond/.test(t)?x:x;if(Math.min(x,n-x)>=10)bad.push(['wilson cond',t]);}
  if(s.m==='ptest'&&(q=t.match(/says (\d+)% .* sample of (\d+) orders/))){const p=q[1]/100,n=+q[2];if(n*p<10||n*(1-p)<10)bad.push(['ptest cond',t]);}
  if(s.m==='lztest'){q=t.match(/sample of (\d+) observations/);if(+q[1]<=40)bad.push(['lz n',t]);}
  if(s.m==='lzci'){q=t.match(/sample of (\d+) students/);if(+q[1]<=40)bad.push(['lzci n',t]);}
  if(s.m==='ttest'||s.m==='tci'||s.m==='ztest'||s.m==='zci'){q=t.match(/(?:sample of|sample of a) (\d+)/);if(q&&+q[1]>40)bad.push(['small n',t]);}
 }
 return {bad,count,rows};});
assert.deepEqual(sc.bad,[],JSON.stringify(sc.bad.slice(0,5)));
const allM=Object.keys(sc.count);for(const k of ['bin','hyper','nb','pois','unif','norm','exp','gamma','mom','mle','judge','zci','lzci','tci','wald','wilson','chici','ztest','lztest','ttest','ptest'])assert.ok(sc.count[k],'no scenario for '+k);
console.log('PASS scenarios: every method covered, conditions hold over 400 runs each');
for(const r of sc.rows.filter(x=>x.i%4===0).slice(0,12))console.log('  ',r.m,r.d||'','|',r.t.slice(0,150));
// 4. drill grading through the UI
let right=0,wrong=0,dirWrong=0;
for(let it=0;it<260;it++){
 const labels=await page.$$eval('#which-drill [data-m]',bs=>bs.map(b=>[b.dataset.m,b.textContent]));
 const pk=labels[Math.floor(Math.random()*labels.length)][0];
 await page.click(`#which-drill [data-m="${pk}"]`);
 const isT=['ztest','lztest','ttest','ptest'].includes(pk);
 let dp=null;if(isT){assert.ok(await page.isVisible('#which-drill [data-dir]'),'dir visible for tests');dp=['gt','lt','ne'][Math.floor(Math.random()*3)];await page.click(`#which-drill [data-d="${dp}"]`);}
 else assert.ok(!(await page.isVisible('#which-drill [data-dir]')),'dir hidden for non-tests');
 await page.click('#which-drill [data-check]');
 const fb=await page.$eval('#which-drill .feedback',e=>({ok:e.classList.contains('correct'),h4:e.querySelector('h4').textContent,strong:e.querySelector('strong').textContent,link:[...e.querySelectorAll('a[href]')].find(a=>/See the notes/.test(a.textContent)).getAttribute('href')}));
 const truth=Object.entries(NAME).find(([k,n])=>fb.link===n)[0];
 const tdir=/greater/.test(fb.strong)?'gt':/less/.test(fb.strong)?'lt':/different/.test(fb.strong)?'ne':null;
 const exp=truth===pk&&(tdir===null||tdir===dp);
 assert.equal(fb.ok,exp,`grading wrong: picked ${pk}/${dp}, truth ${truth}/${tdir}`);
 if(exp)right++;else wrong++;
 await page.click('#which-drill [data-next]');}
assert.ok(right>=5,'saw some correct answers ('+right+')');
console.log('PASS drill grading: 260 rounds,',right,'right,',wrong,'wrong, all graded correctly');
// 5. layout, math, nav
assert.equal(await page.evaluate(()=>document.querySelectorAll('.math-fallback').length),0,'no math fallback');
assert.ok(!(await page.evaluate(()=>/\\\(|\\\[|\\frac|\\hat/.test(document.querySelector('main').innerText))),'no raw TeX');
assert.equal(await page.evaluate(()=>document.querySelector('.topnav a[aria-current=page]')?.textContent),'Which method?');
for(const w of [1440,1000,768,375]){await page.setViewportSize({width:w,height:900});
 await page.evaluate(()=>{const r=document.querySelector('[data-reset]');if(r)r.click();});
 for(const v of ['infer','mean','test','lt','unknown','small']){await page.click(`#chooser button[data-v="${v}"]`);}
 await page.waitForSelector('.chooser-result');
 const o=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,top:document.querySelector('.topbar').scrollWidth>document.querySelector('.topbar').clientWidth+1}));
 assert.ok(o.sw<=o.cw+1,`overflow at ${w}: ${o.sw}>${o.cw}`);assert.ok(!o.top,'topbar overflow at '+w);
 if(w===1440||w===375){await page.screenshot({path:`test-results/choose-${w}-result.png`,fullPage:false});}
 await page.click('[data-reset]');}
console.log('PASS layout 1440/1000/768/375, math, nav');
await page.setViewportSize({width:1440,height:1000});
await page.goto(`${base}/choose.html`,{waitUntil:'networkidle'});await ready();
await page.locator('#summary-h').scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/choose-tables.png'});
await page.locator('#which-drill').scrollIntoViewIfNeeded();await page.screenshot({path:'test-results/choose-drill.png'});
assert.deepEqual(errors,[],'console errors: '+errors.join(' | '));console.log('PASS no console errors');
await browser.close();
