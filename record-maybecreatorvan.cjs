const {chromium}=require('playwright');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const url='https://fanbregas-netizen.github.io/travel-atlas-pages/maybecreatorvan/';
(async()=>{
 fs.mkdirSync('recording',{recursive:true});
 const b=await chromium.launch({headless:false,ignoreDefaultArgs:['--mute-audio'],args:['--autoplay-policy=no-user-gesture-required','--kiosk','--no-first-run','--force-device-scale-factor=3','--window-position=0,0','--window-size=390,844','--disable-infobars','--disable-session-crashed-bubble']});
 const c=await b.newContext({viewport:null,hasTouch:true});
 const p=await c.newPage();let audio,screen;
 const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true,screenWidth:390,screenHeight:844});await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await p.goto('about:blank');await p.evaluate(()=>{document.documentElement.style.background='#000'});
 screen=spawn('ffmpeg',['-y','-hide_banner','-loglevel','warning','-thread_queue_size','1024','-f','x11grab','-video_size','1170x2532','-framerate','30','-draw_mouse','0','-i',process.env.DISPLAY,'-c:v','libx264','-threads','4','-preset','ultrafast','-crf','10','-pix_fmt','yuv420p','recording/tour-highres.mkv'],{stdio:['pipe','inherit','inherit']});
 const screenClosed=new Promise((resolve,reject)=>{screen.once('error',reject);screen.once('close',resolve)});
 if(process.env.CAPTURE_AUDIO==='1'){audio=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error','-f','pulse','-i','van_capture.monitor','-c:a','aac','-b:a','160k','recording/site-audio.m4a'],{stdio:['pipe','inherit','inherit']});audio.on('error',()=>{});}
 const wait=ms=>p.waitForTimeout(ms);
 const home=async()=>{await p.waitForFunction(()=>document.documentElement.dataset.intro==='done',{},{timeout:18000});};
 const section=async(id,ms=1000)=>{await p.evaluate(({id,ms})=>new Promise(resolve=>{const el=document.getElementById(id);if(!el){resolve();return}const start=scrollY,target=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+el.getBoundingClientRect().top)),t=performance.now();function frame(now){const x=Math.min(1,(now-t)/ms),e=x*x*(3-2*x);scrollTo(0,start+(target-start)*e);if(x<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)}),{id,ms});};
 const step=async(sel)=>{await p.locator(sel).click({timeout:10000});};
 const returnHome=async()=>{await Promise.all([p.waitForURL(u=>u.pathname.endsWith('/maybecreatorvan/'),{timeout:12000}),step('.standalone-home')]);await home();};
 const menu=async(id)=>{await step('#menu-toggle');await wait(650);await step('#menu [data-jump="'+id+'"]');await wait(1650)};
 const open=async(id,page)=>{await Promise.all([p.waitForURL('**/'+page+'-scene-review-20261208.html*',{timeout:10000}),step('#'+id+' .work')]);};
 try{
 const response=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});assert(response?.ok(),'Official URL unavailable');const dimensions=await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio}));console.log('Native browser dimensions:',dimensions);assert.equal(dimensions.width,390);assert.equal(dimensions.dpr,3);await home();await wait(750);
 for(const id of ['cv','portfolio','map','sketch','about']){await section(id,900);await wait(950)}
 await menu('cv');await open('cv','cv');await p.locator('#hotel video').waitFor();await wait(2500);
 for(const id of ['advertising','flowers','teaching','design']){await section(id,900);await wait(1700)}
 await returnHome();await menu('sketch');await open('sketch','sketchbook');await wait(800);
 const first=p.locator('.archive-work button').first();await first.scrollIntoViewIfNeeded();await wait(500);await first.click();await p.locator('#archive-viewer').waitFor({state:'visible'});await wait(1250);
 await p.keyboard.press('ArrowRight');await wait(1100);await p.locator('#archive-viewer .archive-close').click();await wait(550);
 await returnHome();await menu('about');await open('about','about');await p.locator('.about-title').waitFor();await wait(900);await p.evaluate(()=>window.scrollTo({top:document.querySelector('.facts').offsetTop,behavior:'smooth'}));await wait(1300);await p.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'}));await wait(1200);
 console.log('Tour completed');
 }finally{
 if(screen?.stdin?.writable)screen.stdin.write('q\n');if(audio?.stdin?.writable)audio.stdin.write('q\n');await screenClosed;assert(fs.statSync('recording/tour-highres.mkv').size>10000,'Recorded video is empty');console.log('Saved native high resolution recording:',fs.statSync('recording/tour-highres.mkv').size,'bytes');await c.close();await b.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
