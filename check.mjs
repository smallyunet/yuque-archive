import {readFileSync,existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8')
const posts=JSON.parse(read('archive.json'))
const paths=new Set(posts.map(p=>p.book+'/'+p.slug+'/index.html'))
assert.equal(paths.size,posts.length)
const home=read('index.html')
assert.equal(home.match(/<article data-book/g).length,posts.length)
for(const item of posts){
  assert.deepEqual(Object.keys(item),['book','slug','title','date','body','edited'])
  assert(item.body.trim() && item.title && /^20\d\d-\d\d-\d\d$/.test(item.date))
  assert(!/!\[|\b(?:10\.\d+|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+|(?<!\d)1[3-9]\d{9}(?!\d)|[\w.-]+@(?!example\.invalid)[\w.-]+\.[a-z]+|BEGIN .*PRIVATE KEY|ghp_|AKIA[A-Z0-9]{16}|\/Users\/(?!api\b)|\[REDACTED\]|(?:secret|api[_-]?key|password|passwd|token)\s*[:=]\s*(?! *EXAMPLE_PASSWORD| *prop\.getProperty)\S/i.test(item.body),item.slug)
  assert(home.includes('href="/'+item.book+'/'+item.slug+'/"'))
}
for(const file of ['index.html',...paths]){
  const h=read(file)
  assert(!/yuque-backup|yuque\.com|nlark\.com|snapshots\/|<img\b|<iframe\b|<object\b|<style\b|<script(?! src="\/archive\.js)/i.test(h),file)
  for(const [,href] of h.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^https?:\/\//.test(href)||href.startsWith('#'))continue
    assert(href.startsWith('/')&&!href.startsWith('//'),href)
    const p=href.split('?')[0]
    assert(existsSync('.'+p+(p.endsWith('/')?'index.html':'')),href)
  }
}
for (const dir of new Set(posts.map(p=>p.book))){
  for (const f of readdirSync(dir,{recursive:true})) if(f.endsWith('.html')) assert(paths.has(dir+'/'+f),f)
}
console.log('Checked public content, internal links and file paths for '+posts.length+' posts.')
