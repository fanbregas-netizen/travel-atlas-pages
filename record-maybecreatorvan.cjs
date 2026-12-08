const {chromium}=require('playwright');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const url='https://fanbregas-netizen.github.io/travel-atlas-pages/maybecreatorvan/';
(async()=>{
 fs.mkdirSync('recording',{recursive:true});
 const b=await chromium.launch({headless:true,ignoreDefaultArgs:['--mute-audio'],args:['--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,recordVideo:{dir:'recording',size:{width:780,height:1688}}});
 const p=await c.newPage(),video=p.video();let audio;
 if(process.env.CAPTURE_AUDIO==='1'){audio=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','pulse','-i','van_capture.monitor','-c:a','aac','-b:a','160k','recording/site-audio.m4a'],{stdio:['pipe','inherit','inherit']});audio.on('error',()=>{});}
 const wait=ms=>p.waitForTimeout(ms);
 const home=async()=>{await p.waitForFunction(()=>document.documentElement.dataset.intro==='done',{},{timeout:18000});};
 const section=async(id,ms=1000)=>{await p.evaluate(({id,ms})=>new Promise(resolve=>{const el=document.getElementById(id);if(!el){resolve();return}const start=scrollY,target=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+el.getBoundingClientRect().top)),t=performance.now();function frame(now){const x=Math.min(1,(now-t)/ms),e=x*x*(3-2*x);scrollTo(0,start+(target-start)*e);if(x<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)}),{id,ms});};
 const step=async(sel)=>{await p.locator(sel).click({timeout:10000});};
 const returnHome=async()=>{await Promise.all([p.waitForURL(u=>u.pathname.endsWith('/maybecreatorvan/'),{timeout:12000}),step('.standalone-home')]);await home();};
 const menu=async(id)=>{await step('#menu-toggle');await wait(650);await step('#menu [data-jump="'+id+'"]');await wait(1650)};
 const open=async(id,page)=>{await Promise.all([p.waitForURL('**/'+page+'-scene-review-20261208.html*',{timeout:10000}),step('#'+id+' .work')]);};
 try{
 const response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});assert(response?.ok(),'Official URL unavailable');await home();await wait(750);
 for(const id of ['cv','portfolio','map','sketch','about']){await section(id,900);await wait(950)}
 await menu('cv');await open('cv','cv');await p.locator('#hotel video').waitFor();await wait(2500);
 for(const id of ['advertising','flowers','teaching','design']){await section(id,900);await wait(1700)}
 await returnHome();await menu('sketch');await open('sketch','sketchbook');await wait(800);
 const first=p.locator('.archive-work button').first();await first.scrollIntoViewIfNeeded();await wait(500);await first.click();await p.locator('#archive-viewer').waitFor({state:'visible'});await wait(1250);
 await p.keyboard.press('ArrowRight');await wait(1100);await p.locator('#archive-viewer .archive-close').click();await wait(550);
 await returnHome();await menu('about');await open('about','about');await p.locator('.about-title').waitFor();await wait(900);await p.evaluate(()=>window.scrollTo({top:document.querySelector('.facts').offsetTop,behavior:'smooth'}));await wait(1300);await p.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'}));await wait(1200);
 console.log('Tour completed');
 }finally{
 if(audio?.stdin?.writable){audio.stdin.write('q\n');await Promise.race([new Promise(r=>audio.once('close',r)),new Promise(r=>setTimeout(r,2000))]);}
 const raw=await video.path();await c.close();try{fs.copyFileSync(raw,'recording/tour.webm');assert(fs.statSync('recording/tour.webm').size>10000,'Recorded video is empty');console.log('Saved recording:',fs.statSync('recording/tour.webm').size,'bytes')}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
