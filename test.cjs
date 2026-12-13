const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try {
 const results=[];
 for(const width of [1366,390]){
 const p=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 p.setDefaultTimeout(4000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,80)));
 const url=process.argv[3]||require('url').pathToFileURL(process.cwd()+'/index.html').href;
 for(const name of ['home','research','publications','teaching','activities','outreach','curriculum']){
 await p.mouse.move(0,0);
 await p.goto(url+'#/'+name);
 await p.waitForSelector('body[data-page="'+(name==='home'?'index':name)+'.html"]');
 for(const lang of ['en','it']){
 await p.locator('[data-lang='+lang+']').first().evaluate(b=>b.click());
 assert.equal(await p.getAttribute('html','lang'),lang);
 await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));window.scrollTo(0,0)});
 await p.waitForTimeout(250);
 const hash=x=>require('crypto').createHash('sha256').update(x).digest('hex');
 results.push([width,name,lang,hash(await p.innerText('body')),hash(await p.screenshot({animations:'disabled'}))]);
 }
 if(name==='publications'){
 const papers=p.locator('#paper-list article:visible');
 const total=require('./data/publications.json').length;
 assert.equal(await papers.count(),total);
 await p.fill('#pub-search','Bagley');
 assert.ok(await papers.count()>0 && await papers.count()<total);
 await p.fill('#pub-search','zzzzzzzzzz');
 assert.equal(await papers.count(),0);
 await p.fill('#pub-search','');
 await p.selectOption('#pub-year','2026');
 assert.ok(await papers.count()>0);
 assert.equal(await p.locator('#paper-list article:visible:not([data-year="2026"])').count(),0);
 await p.click('#reset-filters');
 await p.selectOption('#pub-topic','journal');
 assert.ok(await papers.count()>0);
 assert.equal(await p.locator('#paper-list article:visible:not([data-topic="journal"])').count(),0);
 await p.click('#reset-filters');
 assert.equal(await papers.count(),total);
 }
 if(await p.locator('#archive-search').count()){
 await p.fill('#archive-search','zzzzzzzzzz');
 await p.fill('#archive-search','');
 await p.click('#expand-archive');
 assert.ok(await p.locator('#cv-archive details[open]').count());
 await p.click('#close-archive');
 assert.equal(await p.locator('#cv-archive details[open]').count(),0);
 }
 }
 assert.deepEqual(errors,[]);
 await p.close();
 }
 if(process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(results));
 console.log(results.length,'checks');
 }finally{await browser.close()}
})()
