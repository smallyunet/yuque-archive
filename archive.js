const $=s=>document.querySelector(s)
const form=$('form'), field=$('input'), reset=$('button[type=reset]')
const articles=[...document.querySelectorAll('#entries article')]
const links=[...document.querySelectorAll('.rail a')]
const normalize=s=>s.normalize('NFKC').toLowerCase()
const search=articles.map(a=>normalize(a.dataset.text))
function render(){
  const params=new URLSearchParams(location.search)
  const year=params.get('year')||'', book=params.get('book')||'', q=params.get('q')||''
  if(field.value!==q)field.value=q
  const words=normalize(q).trim().split(/\s+/)
  let count=0
  articles.forEach(({dataset:d},i)=>{
    const hit=(!year||d.year===year)&&(!book||d.book===book)&&words.every(w=>search[i].includes(w))
    articles[i].hidden=!hit
    if(hit)count++
  })
  for(const a of links){
    const key='book' in a.dataset?'book':'year'
    const value=a.dataset[key]
    if(value===(params.get(key)||''))a.setAttribute('aria-current','true')
    else a.removeAttribute('aria-current')
    const next=new URL(location.href)
    next.hash=''
    if(value)next.searchParams.set(key,value)
    else next.searchParams.delete(key)
    a.href=next.href
  }
  reset.hidden=!(year||book||q)
  $('#status').textContent=reset.hidden?'':count?'找到 '+count+' 篇':'没有匹配的文章，试试其他关键词或重置筛选。'
}
for(const a of links)a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  history.pushState(null,'',a.href)
  render()
  window.scrollTo(0,0)
})
form.hidden=false
form.addEventListener('submit',e=>e.preventDefault())
form.addEventListener('reset',e=>{
  e.preventDefault()
  history.pushState(null,'','/')
  render()
  field.focus()
})
field.addEventListener('input',()=>{
  const url=new URL(location.href)
  if(field.value)url.searchParams.set('q',field.value)
  else url.searchParams.delete('q')
  history.replaceState(null,'',url)
  render()
})
window.addEventListener('popstate',render)
render()
