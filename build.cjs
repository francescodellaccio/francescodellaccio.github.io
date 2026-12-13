// Generate standalone static pages from the bilingual source fragments.
const fs = require('node:fs');
process.chdir(__dirname);
const pages = {};
for (const file of fs.readdirSync('pages').filter(f => f.endsWith('.html')).sort()) {
  pages[file.slice(0, -5)] = fs.readFileSync('pages/' + file, 'utf8');
}
const papers = JSON.parse(fs.readFileSync('data/publications.json', 'utf8'));
const ids = new Set();
const articles = papers.map(({id, search, year, topic, html}) => {
  if (ids.has(id) || ![id, search, year, topic, html].every(v => typeof v === 'string' && v)) {
    throw Error('Invalid or duplicate publication ' + id);
  }
  ids.add(id);
  return `<article class="paper complete-paper" id="${id}" data-search="${search}" data-year="${year}" data-topic="${topic}">${html}</article>`;
});
const marker = '<!-- bibliography -->';
if (pages.publications.split(marker).length !== 2) throw Error('Missing or repeated bibliography marker');
pages.publications = pages.publications.replace(marker, () => articles.join(''));

const base = 'https://francescodellaccio.github.io/';
const sections = require('./data/sections.json');
const filename = key => key === 'home' ? 'index.html' : key + '.html';
const canonical = key => base + (key === 'home' ? '' : filename(key));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': base + '#person',
  name: 'Francesco Dell’Accio',
  givenName: 'Francesco',
  familyName: 'Dell’Accio',
  url: base,
  image: base + 'images/francesco-dellaccio.png',
  jobTitle: 'Full Professor of Numerical Analysis',
  worksFor: {'@type': 'CollegeOrUniversity', name: 'University of Calabria'},
  knowsAbout: ['Numerical analysis', 'Approximation theory', 'Complex analysis'],
  sameAs: [...new Set([...pages.home.matchAll(/href="(https:\/\/(?:orcid\.org|scholar\.google\.com|iris\.unical\.it)\/[^"]+)"/g)]
    .map(match => match[1].replaceAll('&amp;', '&')))]
};
if (person.sameAs.length < 3) throw Error('Check academic profiles in pages/home.html');

// Links also occur inside the two HTML-encoded versions of the CV archive.
function staticMarkup(source) {
  return source.replace(/data-route=("|&quot;)#\/([a-z]+)(?:\/([^"&]*))?\1/g,
    (route, quote, key, anchor) => {
      if (!Object.hasOwn(sections, key)) throw Error('Unknown route ' + route);
      return route + ' href=' + quote + filename(key) + (anchor ? '#' + anchor : '') + quote;
    })
    .replace(/data-local-asset="([^"]+)"/g, 'src="images/$1"')
    .replace('alt="Ritratto di Francesco Dell’Accio"', 'alt="Portrait of Francesco Dell’Accio"');
}

for (const [key, [en, it, description]] of Object.entries(sections)) {
  const suffix = key === 'home' ? '' : ' — ' + person.name;
  const title = escape(en + suffix);
  const url = canonical(key);
  fs.writeFileSync(filename(key), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#203a48">
<title>${title}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${key === 'home' ? 'profile' : 'website'}">
<meta property="og:site_name" content="${person.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${person.image}">
<meta property="og:image:alt" content="Portrait of ${person.name}">
<script type="application/ld+json">${JSON.stringify(person, null, 2).replaceAll('<', '\\u003c')}</script>
<link rel="icon" type="image/svg+xml" href="images/favicon.svg">
<link rel="stylesheet" href="css/site.css">
<noscript><style>#navigation{display:flex;flex-wrap:wrap;position:static}.nav-wrap{flex-wrap:wrap}#menu-toggle{display:none}</style></noscript>
</head>
<body data-page="${filename(key)}" data-title-it="${escape(it + suffix)}">
<div id="site-content">${staticMarkup(pages[key])}</div>
<script src="js/site.js"></script>
</body>
</html>
`);
}
fs.writeFileSync('robots.txt', `User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
`);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(sections).map(key => '  <url><loc>' + canonical(key) + '</loc></url>').join('\n')}
</urlset>
`);
