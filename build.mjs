import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {marked} from 'marked'
import sanitize from 'sanitize-html'
import hljs from 'highlight.js'

const books={nonsense:'胡说八道',usualroad:'寻常的路',buglog:'BUG日志',bgrueb:'恐惧实验室'}
const entries=JSON.parse(readFileSync('archive.json','utf8'))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const url=p=>'/'+p.book+'/'+p.slug+'/'
const fmt=d=>d.replaceAll('-','.')
const plain=s=>sanitize(s,{allowedTags:[],allowedAttributes:{}}).replace(/\s+/g,' ').trim()
const repo='https://github.com/smallyunet/yuque-archive'
function page(title,path,body,home=false){
 return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'">
<title>${esc(title)}</title>
<link rel="canonical" href="https://yuque.smallyu.net${path}">
<link rel="stylesheet" href="/style.css?v=1">
${home?'<script src="/archive.js?v=1" defer></script>':''}
</head><body id="top">
<a class="skip" href="#content">跳到正文</a>
<header class="mast">${home?'<h1>smallyu 的语雀归档</h1><a href="https://maimai.smallyu.net/">脉脉归档 ↗</a>':'<a href="/">← smallyu 的语雀归档</a>'}</header>
${body}
<footer><a href="${repo}">GitHub ↗</a><a href="#top">回到顶部 ↑</a></footer>
</body></html>\n`
}
const renderer={
 html({text}){return esc(text)},
 code({text,lang}){
   const language=lang==='plain'?'plaintext':lang
   const result=hljs.getLanguage(language||'')?hljs.highlight(text,{language}).value:esc(text)
   return '<pre><code>'+result+'</code></pre>'
 }
}
marked.use({renderer})
function render(text){
 return sanitize(marked.parse(text),{
   allowedTags:'p a pre code span em strong blockquote ul ol li br hr del h1 h2 h3 h4 h5 h6 table thead tbody tr th td'.split(' '),
   allowedAttributes:{a:['href','rel'],span:['class'],ol:['start']},
   allowedSchemes:['http','https'],allowProtocolRelative:false,
   transformTags:{a:(_,a)=>/^https?:\/\/(?!localhost|127\.)/.test(a.href||'')?{tagName:'a',attribs:{href:a.href,rel:'noopener noreferrer'}}:{tagName:'span',attribs:{}}}
 })
}
const cards=[]
for(const p of entries){
 if(!Object.hasOwn(books,p.book)||!/^[\w-]+(?:\.[\w-]+)*$/.test(p.slug))throw Error(p.slug)
 const html=render(p.body)
 const full=plain(html.replace(/<\/[^>]+>/g,'$& '))
 const short=p.body.length<=420&&!html.includes('<pre>')&&!html.includes('<h')
 const intro=plain(html.replace(/<pre>[\s\S]*?<\/pre>/g,' ').replace(/<\/[^>]+>/g,'$& '))
 const preview=short?html:'<p>'+Array.from(intro||full).slice(0,118).join('')+((intro||full).length>118?'…':'')+'</p>'
 const meta=`<div class="meta"><a href="${url(p)}"><time datetime="${p.date}">${fmt(p.date)}</time></a><a href="/?book=${p.book}">${books[p.book]}</a>${p.edited?'<span>有删改</span>':''}</div>`
 const title=esc(p.title)
 const group=entries.filter(q=>q.book===p.book)
 const i=group.indexOf(p)
 const neighbor=(q,label)=>q?`<a href="${url(q)}"><small>${label}</small>${esc(q.title)}</a>`:'<span></span>'
 mkdirSync('.'+url(p),{recursive:true})
 writeFileSync('.'+url(p)+'index.html',page(p.title+' · smallyu 的语雀归档',url(p),
 `<main id="content" class="reader"><article><h1>${title}</h1>${meta}<div class="full">${html}</div></article>
 <nav class="neighbors" aria-label="同一知识库">${neighbor(group[i+1],'← 更早')}${neighbor(group[i-1],'更新 →')}</nav></main>`))
 cards.push(`<article data-book="${p.book}" data-year="${p.date.slice(0,4)}" data-text="${esc(p.title)} ${full.replaceAll('"','&quot;')}">
 <h2><a href="${url(p)}">${title}</a></h2><div class="preview">${preview}</div>
 ${short?'':'<a class="more" href="'+url(p)+'">阅读全文 →</a>'}${meta}</article>`)
}
function filter(key,value,label,count){
 return `<a href="/${value?'?'+key+'='+value:''}" data-${key}="${value}"${value?'':' aria-current="true"'}>${label} <small>${count}</small></a>`
}
const cats=filter('book','','全部',entries.length)+Object.entries(books).map(([id,name])=>filter('book',id,name,entries.filter(p=>p.book===id).length)).join('')
const dates=entries.map(p=>p.date.slice(0,4))
const years=filter('year','','全部年份',entries.length)+[...new Set(dates)].map(y=>filter('year',y,y,dates.filter(v=>v===y).length)).join('')
writeFileSync('index.html',page('smallyu 的语雀归档','/',`
<p class="summary">${fmt(entries.at(-1).date.slice(0,7))} – ${fmt(entries[0].date.slice(0,7))}　·　精选 ${entries.length} 篇</p>
<main class="layout" id="content">
<aside class="rail"><nav id="categories" aria-label="知识库">${cats}</nav><nav id="years" aria-label="年份">${years}</nav></aside>
<div class="feed">
<form role="search" hidden><label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
<input type="search" name="q" aria-label="搜索标题和正文" placeholder="搜索标题和正文" autocomplete="off"></label><button type="reset" hidden>重置</button></form>
<p id="status" role="status"></p>
<section id="entries" aria-label="文章列表">${cards.join('\n')}</section></div></main>`,true))
