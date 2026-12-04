import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const only=(process.env.ATHAR_STORIES||'').split(',').filter(Boolean);
const groups = {nutrition:['meal','barcode','search','label','cycling','mealprep'],training:['plan','performance','fatigue','comparison','science','ghost'],ai:['chat','import','edit','voice','web'],progress:['progress','weight','steps'],rhythm:['fasting','day','widget'],drawing:['walksim','walking']};
const base=process.env.ATHAR_PREVIEW_URL || 'http://127.0.0.1:61543/';
await mkdir('assets/space/stories',{recursive:true});
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:1440,height:950},deviceScaleFactor:1,reducedMotion:'reduce'});
  for(const lang of ['ar','en']) {
    await page.goto(`${base}${lang}/`,{waitUntil:'networkidle'});
    await page.waitForSelector('.tree-link');
    await page.addStyleTag({content:`.site-bar,.site-foot,nextjs-portal{visibility:hidden!important}.viewer-card{width:320px!important;padding:0!important;border:0!important}.viewer-toolbar,.viewer-copy{display:none!important}.viewer-content{display:block!important}.viewer-viewport{width:320px!important;aspect-ratio:auto!important;border:0!important}.feature-art{width:320px!important;padding:18px!important;margin:0!important;border:0!important;border-radius:0!important;background:#24232c!important}.art-stage{height:245px!important;min-height:245px!important}.art-stage *{animation:none!important;transition:none!important}.art-hint,.art-options,.art-whisper{display:none!important}`});
    for(const [group,stories] of Object.entries(groups)) for(const story of stories.filter(id=>!only.length||only.includes(id))) {
      await page.evaluate(({group,story})=>{location.hash=`${group}/${story}`;},{group,story});
      const art=page.locator(`.art-${story} .art-stage`); await art.waitFor({state:'visible'});
      await page.evaluate(()=>document.fonts.ready);
      const buffer=await art.screenshot({animations:'disabled'});
      const data=await page.evaluate(async (data)=>{
        const image=new Image();image.src=data;await image.decode();
        const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
        canvas.getContext('2d').drawImage(image,0,0);return canvas.toDataURL('image/webp',.9);
      },`data:image/png;base64,${buffer.toString('base64')}`);
      await writeFile(`assets/space/stories/${story}-${lang}.webp`,Buffer.from(data.split(',')[1],'base64'));
    }
  }
}finally{await browser.close()}
