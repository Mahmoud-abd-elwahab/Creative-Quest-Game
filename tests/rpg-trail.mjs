import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const b=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
const url=(process.env.CQ_PLAY_URL??pathToFileURL(resolve('dist/shell/index.html')).href)+'?rpg=1';
const good=[
  'رجع ١٢ كتاب من أصل ٢٠ قبل معادهم.',
  '٨ منهم فيهم علامة قراءة عند أول ربع.',
  'ممكن بعض القراء ما كانش عندهم وقت يكملوا القراءة.',
  'نسأل اللي رجعوا الكتب بدري إذا كانوا كملوا القراءة ولو لأ هل السبب ضيق الوقت.',
];
const bad=['انا مين انا حروف عشوائية هبد هبد تتييت', good[1],good[2],good[3]];
async function run(mobile){
 const c=await b.newContext(mobile?{...devices['Pixel 7'],viewport:{width:390,height:844}}:{viewport:{width:1280,height:720}});
 const p=await c.newPage();p.setDefaultTimeout(7500);const err=[];p.on('pageerror',e=>err.push(String(e)));
 const touch=mobile?await c.newCDPSession(p):null;
 const click=async loc=>mobile?loc.tap():loc.click();
 const position=()=>p.locator('#whero').evaluate(e=>({x:parseFloat(e.style.left)+parseFloat(e.style.width)/2,y:parseFloat(e.style.top)+parseFloat(e.style.height)}));
 async function axis(a,target){
  const v=await position();if(Math.abs(v[a]-target)<10)return;
  const sign=Math.sign(target-v[a]);const d=a==='x'?(sign>0?'right':'left'):(sign>0?'down':'up');
  const key={right:'ArrowRight',left:'ArrowLeft',down:'ArrowDown',up:'ArrowUp'}[d];
  if(touch){
   const q=await p.locator('.d-'+d).boundingBox();
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x+q.width/2,y:q.y+q.height/2}]});
  }else await p.keyboard.down(key);
  try{
   await p.waitForFunction(({a,target,sign})=>{const s=document.getElementById('whero').style;const v=a==='x'?parseFloat(s.left)+parseFloat(s.width)/2:parseFloat(s.top)+parseFloat(s.height);return sign*(target-v)<7},{a,target,sign});
  }finally{if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.keyboard.up(key);}
 }
 const act=()=>click(p.locator('[data-wact]'));
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('creative-quest-shell-save-v2')||'{}'));
 try{
  await p.goto(url);
  await p.locator('[data-trail-scene="library"]').waitFor();
  await p.waitForFunction(()=>Boolean(document.getElementById('whero')?.style.left));
  assert.match(await p.locator('.wtitle').innerText(),/أطلال المكتبة/);
  if(process.env.CQ_SHOTS) await p.screenshot({path:`${process.env.CQ_SHOTS}/${mobile?'mobile':'desktop'}-library.png`});
  await axis('x',1030);await axis('y',368);await act();
  await p.waitForFunction(()=>/مقفولة/.test(document.getElementById('wtoast')?.textContent??''));
  assert.equal(await p.locator('[data-trail-scene="coffee"]').count(),0);
  await axis('y',462);await axis('x',685);await act();
  assert.equal(await p.locator('[data-written]').count(),4);
  assert.equal(await p.locator('[data-sel], [data-confirm]').count(),0);
  for(let i=0;i<4;i++) await p.locator(`[data-written="${i}"]`).fill(bad[i]);await click(p.locator('[data-submit]'));
  assert.equal((await save()).done?.['OBS-01'],undefined);
  assert.equal((await save()).xp??0,0);
  for(let i=0;i<4;i++) await p.locator(`[data-written="${i}"]`).fill(good[i]);await click(p.locator('[data-submit]'));
  assert.ok((await save()).done?.['OBS-01'],'written response verified');
  assert.equal((await save()).xp,20);
  const close=p.locator('[data-rclose]');if(await close.count())await click(close);
  await click(p.locator('[data-go="wback"]'));
  await p.locator('[data-trail-scene="library"] [data-trail-gate="open"]').waitFor();
  await p.waitForFunction(()=>Boolean(document.getElementById('whero')?.style.left));
  await axis('x',1030);await axis('y',370);await act();
  await p.locator('[data-trail-scene="coffee"]').waitFor();
  assert.match(await p.locator('.wtitle').innerText(),/ساحة القهوة/);
  if(process.env.CQ_SHOTS) await p.screenshot({path:`${process.env.CQ_SHOTS}/${mobile?'mobile':'desktop'}-coffee.png`});
  await p.reload();
  await p.locator('[data-trail-scene="coffee"]').waitFor();
  assert.equal((await save()).xp,20);assert.deepEqual(err,[]);
  console.log('PASS',mobile?'touch mobile':'keyboard desktop','walk → closed gate → written wrong rejected → written correct → open gate → second world → reload');
 } finally{await c.close();}
}
try{await run(false);await run(true);}finally{await b.close();}
