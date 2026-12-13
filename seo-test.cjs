const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = 'https://francescodellaccio.github.io/';
const root = process.argv[2] || require('node:url').pathToFileURL(__dirname + '/').href;
const urls = [...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(urls).size, 7);
assert.ok(fs.readFileSync('robots.txt','utf8').includes('Sitemap: ' + base + 'sitemap.xml'));

(async () => {
  const browser = await chromium.launch({channel:'msedge'});
  try {
    const page = await browser.newPage({javaScriptEnabled:false});
    const titles = new Set(), descriptions = new Set();
    for (const url of urls) {
      const file = new URL(url).pathname.slice(1) || 'index.html';
      const response = await page.goto(root + file);
      assert.ok(response.ok());
      titles.add(await page.title());
      const description = await page.getAttribute('meta[name=description]', 'content');
      assert.ok(description);
      descriptions.add(description);
      assert.equal(await page.getAttribute('link[rel=canonical]', 'href'), url);
      for (const [key,value] of Object.entries({title:await page.title(),url,description,image:base+'images/francesco-dellaccio.png'})) {
        assert.equal(await page.getAttribute('meta[property="og:'+key+'"]','content'), value);
      }
      const person = JSON.parse(await page.textContent('script[type="application/ld+json"]'));
      assert.equal(person['@type'],'Person');
      assert.equal(person.sameAs.length,3);
      assert.ok(await page.locator('h1').isVisible());
      assert.ok((await page.innerText('main')).length > 250);
      assert.equal(await page.locator('#navigation a[href]').count(),7);
      assert.equal(await page.locator('a[data-route]:not([href]), img:not([src])').count(),0);
      if (file === 'publications.html') assert.equal(await page.locator('#paper-list article').count(),require('./data/publications.json').length);
    }
    assert.equal(titles.size,7);
    assert.equal(descriptions.size,7);
    const live = await browser.newPage({viewport:{width:390,height:850}});
    await live.goto(root+'index.html#/publications/A78');
    await live.waitForSelector('#A78.reference-target details[open]');
    await live.locator('[data-lang=it]').first().click();
    await live.click('#menu-toggle');
    await live.click('#navigation a[href="research.html"]');
    await live.waitForSelector('html[lang=it] body[data-page="research.html"]');
    await live.goBack();
    await live.waitForSelector('#A78.reference-target');
    console.log('7 static pages, metadata, legacy citation, mobile navigation, language and history OK');
  } finally { await browser.close(); }
})();
