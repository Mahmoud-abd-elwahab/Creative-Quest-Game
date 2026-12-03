import { chromium } from '/tmp/cq/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const U='file:///tmp/cq/dist/shell-test/index.html'; const m=await b.newPage({viewport:{width:390,height:844},hasTouch:true}); const errs=[]; m.on('pageerror',e=>errs.push(String(e)));
const shots={walk:'',levels:'?view=levels&realm=observation',chal:'?dev=1&ch=CQ-NEW-W01-05',boss:'?dev=1&boss=CQ-NEW-W01-10',skills:'?view=skills',realms:'?view=realms'};
for (const [k,q] of Object.entries(shots)) { await m.goto(U+q); await m.waitForTimeout(350); await m.screenshot({path:`/downloads/shots/p_${k}.png`}); }
console.log(errs); await b.close();
