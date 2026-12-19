import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const pages=['index.html','semi-employee.html','career-check.html','beautician-type.html'];
for(const page of pages){
 const html=fs.readFileSync(page,'utf8');
 assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,`${page}: one H1`);
 assert.equal((html.match(/<details[\s>]/g)||[]).length,(html.match(/<\/details>/g)||[]).length,`${page}: balanced accordions`);
 const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
 for(const [,url] of markup.matchAll(/(?:src|href)="([^"#][^"]*)"/g)){
  if(/^(https?:|data:|mailto:|tel:)/.test(url))continue;
  assert.ok(fs.existsSync(path.resolve(url.split('#')[0].split('?')[0])),`${page}: missing ${url}`);
 }
 for(const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`),`${page}: broken #${id}`);
}
const home=fs.readFileSync('index.html','utf8');
for(const value of ['中途アシスタント・第二新卒','応募資格','店販手当','年間休日116日','交通費','福利厚生','教育・研修','<h2 id="salons-title">サロン紹介</h2>','完全週休','金剛店','富田林店','meuché','Around Happy','wellness life','https://lin.ee/7dPFevn','1FAIpQLScxNHnbmHnlhdYBWE_F89-pQ6azJjjB5BQvKXiNePSSnvg8BA'])assert.ok(home.includes(value),`Missing recruitment content: ${value}`);
// The summary must match both role cards, including the commission.
const compactText = html => html.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
const summary = compactText(home.match(/<dl class="hero-pay-list">([\s\S]*?)<\/dl>/)?.[1] ?? '');
const salaries = [...home.matchAll(/<p class="job-pay">(.+?)<\/p>/g)].map(m => compactText(m[1]));
const jobs = [['アシスタント','23.5万〜25万円'], ['スタイリスト','24.5万〜27万円＋歩合給']];
assert.equal(summary, jobs.map(pair=>pair.join('')).join(''), 'Check recruitment summary');
assert.deepEqual(salaries, jobs.map(([,pay])=>'月給'+pay), 'Check detailed monthly pay');
const ids=[...home.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size,'Duplicate DOM IDs');
assert.equal((home.match(/<section\b/g)||[]).length,10,'Ten distinct sections');
assert.ok(!home.includes('fbevents.js'),'Preview must not load advertising pixels');
fs.mkdirSync('dist',{recursive:true});
for(const page of pages){
 let html=fs.readFileSync(page,'utf8');
 // Keep draft previews out of search while allowing the approved production LP to be indexed.
 if(process.env.VERCEL_ENV==='production')html=html.replace('<meta name="robots" content="noindex,nofollow">','');
 fs.writeFileSync(path.join('dist',page),html);
}
fs.cpSync('assets','dist/assets',{recursive:true});
console.log('Build OK: 4 pages; 10 main sections; local resources, anchors, unique IDs, recruitment content.');
