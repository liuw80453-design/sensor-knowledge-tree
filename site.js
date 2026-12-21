const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const paths={menu:'M3 5h18M3 12h18M3 19h18',x:'M5 5l14 14M19 5L5 19',search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',arrow:'M9 5l7 7-7 7',list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',tree:'M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4',pic:'M3 3h18v18H3zM3 17l6-6 4 4 3-3 5 5M14 8h.1',check:'M4 12l5 5L20 6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',pen:'M4 15L16 3l5 5L9 20H4zM12 7l5 5',star:'M12 2l3 7 7 .5-5.5 5 1.5 7-6-4-6 4 1.5-7-5.5-5 7-.5z'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'}
all('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
const byId=new Map(), kids=n=>n.children||[], flat=n=>[n,...kids(n).flatMap(flat)]
function index(n,parent,group){
 n.parent=parent;n.group=group;n.ch=parent?parent.ch:n
 n.text=[n.title,n.plain,n.analogy,n.formula,n.symbols,n.intuition,n.calc,n.exam,n.tags].join(' ').replace(/<[^>]*>/g,'').toLowerCase()
 byId.set(n.id,n)
 kids(n).forEach(c=>index(c,n,group))
}
groups.forEach((g,i)=>g.forEach(c=>index(c,null,i)))
const points=[...byId.values()].filter(n=>n.parent), main=$('main')
let done=new Set(),cur,ch,tab,group,filter='',scale=1
try{done=new Set(JSON.parse(localStorage.sensorDone||'[]'))}catch{}
const num=c=>c.id.slice(-2),name=c=>c.id==='ch15'?'综合设计专题':c.title.replace(/^第\d+章\s*(进阶拓展：)?/,'').split('（')[0]
const label=c=>c.id==='ch15'?'专题':'第 '+num(c)+' 章'
const math=e=>renderMathInElement(e,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,strict:false})
function progress(){
 let list=points.filter(n=>n.group===group), count=list.filter(n=>done.has(n.id)).length
 $('#progress').innerHTML='<div class="line"><strong>'+(group?'拓展':'学习')+'进度</strong><small>已掌握 '+count+' / '+list.length+'</small></div><progress max="'+list.length+'" value="'+count+'"></progress>'
}
function chapters(){
 progress()
 $('#chapters').innerHTML='<h4>'+(group?'进阶拓展':'课程目录')+'</h4>'+groups[group].map(c=>'<a class="'+(c===ch?'active':'')+'" href="#'+c.id+'"><b>'+(c.id==='ch15'?icon('star'):num(c))+'</b><span>'+name(c)+'</span></a>').join('')
 const active=$('#chapters .active')
 if(active)active.scrollIntoView({block:'nearest'})
}
function hero(){
 let pics=images.filter(i=>i.startsWith('ch'+num(ch)+'_')), list=flat(ch).slice(1)
 return '<div class="hero"><div class="eyebrow">'+(group?'进阶拓展　/　':'')+label(ch)+'</div><h1>'+name(ch)+'</h1><div class="stats">'+kids(ch).length+' 个小节 <i></i> '+list.length+' 个知识点'+(pics.length?' <i></i> '+pics.length+' 张课件':'')+'</div></div>'+
 '<div class="tabs">'+[['list','知识目录'],['tree','思维导图'],...(pics.length?[['pic','课件原图']]:[])].map(([id,title])=>'<a class="'+(id===tab?'on':'')+'" href="#'+ch.id+(id==='list'?'':'/'+id)+'">'+icon(id)+title+'</a>').join('')+'</div>'
}
function row(n,i){
 let t=n.title, number=t.match(/^\d+\.\d+(?:\.\d+)*\b/),first=n.parent===ch
 if(first)t=t.replace(/^\d+\.\d+(?:\.\d+)*\s*/,'').replace(/（[^（）]*）$/,'')
 return '<a class="row" href="#'+n.id+'"><b class="idx">'+(done.has(n.id)?icon('check'):number?number[0]:String(i+1).padStart(2,'0'))+'</b><span>'+t+'</span>'+(n.gap?'<em>真题</em>':'')+(kids(n).length?'<small>'+kids(n).length+' 个分支</small>':'')+icon('arrow')+'</a>'
}
function rows(list){return '<div class="rows">'+list.map(row).join('')+'</div>'}
function chapter(){
 main.innerHTML=hero()+'<section id="view"></section>'
 let target=$('#view')
 if(tab==='pic'){
 target.innerHTML='<div class="gallery">'+images.filter(i=>i.startsWith('ch'+num(ch)+'_')).map(i=>'<button class="figure"><img loading="lazy" src="assets/'+i+'" alt="课件">第 '+parseInt(i.split('_p')[1])+' 页</button>').join('')+'</div>'
 }else if(tab==='tree'){tree(target)}
 else{
 target.innerHTML='<div class="line"><h2>章节要点</h2><button id="exam">'+icon('star')+'真题重点</button></div><div id="items"></div><details '+(ch.id==='ch15'?'open':'')+'><summary>章节说明</summary>'+content(ch)+'</details>'
 function listing(){
 let list=filter?flat(ch).slice(1).filter(n=>n.gap||n.hl==='p'):kids(ch)
 $('#items').innerHTML=list.length?rows(list):'<p>本章暂无真题标记。</p>'
 $('#exam').classList.toggle('on',!!filter)
 math($('#items'))
 }
 $('#exam').onclick=()=>{filter=!filter;listing()};listing()
 }
}
function tree(target){
 target.innerHTML='<div class="tools"><select aria-label="导图范围"><option>本章</option><option>全部章节</option></select><select aria-label="展开层级"><option value="1">一级</option><option value="2">二级</option><option value="3">三级</option><option value="4">四级</option><option value="9">全展开</option></select><button aria-label="缩小">−</button><button aria-label="放大">＋</button><button>复位</button></div><div class="map"></div>'
 const [scope,depth]=all('.tools select'),box=$('.map')
 depth.value='2'
 function branch(n,d){
 return '<li><div><a class="t'+n.hl+'" href="#'+n.id+'">'+(n.parent?n.title:label(n)+' '+name(n))+'</a>'+(kids(n).length?'<button aria-label="展开或折叠">'+(d<+depth.value?'−':'+')+'</button>':'')+'</div>'+(kids(n).length?'<ul '+(d>=+depth.value?'hidden':'')+'>'+kids(n).map(k=>branch(k,d+1)).join('')+'</ul>':'')+'</li>'
 }
 function draw(){
 box.innerHTML='<ul>'+(scope.selectedIndex?groups[group]:[ch]).map(c=>branch(c,0)).join('')+'</ul>'
 math(box);scale=1;resize(0);box.scrollTo(0,0)
 }
 function resize(dx){scale=Math.max(.45,Math.min(1.8,scale+dx));box.firstChild.style.zoom=scale}
 depth.onchange=draw;scope.onchange=()=>{depth.value='1';draw()}
 all('.tools button').forEach((b,i)=>b.onclick=()=>i===2?draw():resize(i?.15:-.15))
 box.onclick=e=>{if(e.target.matches('button')){let sub=e.target.parentNode.nextSibling;sub.hidden=!sub.hidden;e.target.textContent=sub.hidden?'+':'−'}}
 let drag
 box.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.target.closest('a,button')){drag=[e.clientX+box.scrollLeft,e.clientY+box.scrollTop];box.setPointerCapture(e.pointerId)}}
 box.onpointermove=e=>{if(drag)box.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 box.onlostpointercapture=()=>drag=null
 draw()
}
function content(n){
 let body=''
 if(/^c1_5_[1-5]$/.test(n.id))body='<section><h3>技术要点</h3>'+n.title.split('：').slice(1).join('：')+'</section>' 
 function section(title,h){if(h)body+='<section><h3>'+title+'</h3>'+h+'</section>'}
 section('知识讲解',(n.plain||'')+(n.analogy?'<blockquote>'+n.analogy+'</blockquote>':''))
 section('核心公式',(n.formula?'<div class="equation">'+n.formula+'</div>':'')+(n.symbols?'<div class="scroll"><table><tr><th>符号</th><th>中文含义</th><th>物理意义 / 单位</th></tr>'+n.symbols.map(s=>'<tr>'+s.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>':'')+(n.intuition||''))
 let fig=figs[n.svg]
 const figure=(media,cap)=>'<button class="figure">'+media+'<span>'+cap+'</span></button>'
 section('原理图与课件',(fig?figure(fig.svg,fig.caption):'')+[n.img||[]].flat().map(f=>figure('<img loading="lazy" alt="课件原图" src="'+(f.src||f)+'">',f.caption||'课件原图')).join(''))
 section('计算演练',n.calc);section('真题与易错点',n.exam)
 return body
}
function article(){
 let n=cur,p=n.parent,crumb=[],list=flat(ch),i=list.indexOf(n)
 while(p){crumb.unshift('<a href="#'+p.id+'">'+(p===ch?label(p)+' '+name(p):p.title)+'</a>');p=p.parent}
 main.innerHTML='<div class="crumb">'+crumb.join(' / ')+'</div><article><h1>'+(/^c1_5_[1-5]$/.test(n.id)?n.title.split('：')[0]:n.title)+'</h1><div class="tags">'+[n.gap?'历年真题':'',...n.tags||[]].filter(Boolean).map(t=>'<em>'+t+'</em>').join('')+'</div><div class="line"><button id="master"></button><button id="highlight">'+icon('pen')+'荧光笔</button></div>'+content(n)+(kids(n).length?'<h3>下级知识点</h3>'+rows(kids(n)):'')+'</article><footer><a href="#'+list[i-1].id+'">← '+(i===1?'章节目录':'上一条')+'</a><a href="#'+(list[i+1]||ch).id+'">'+(list[i+1]?'下一条':'章节目录')+' →</a></footer>'
 const master=$('#master'),hl=$('#highlight')
 function sync(){master.innerHTML=icon('check')+(done.has(n.id)?'已掌握':'标记掌握');master.classList.toggle('on',done.has(n.id));hl.classList.toggle('on',!document.body.classList.contains('off'));progress()}
 master.onclick=()=>{if(done.has(n.id))done.delete(n.id);else done.add(n.id);try{localStorage.sensorDone=JSON.stringify([...done])}catch{}sync()}
 hl.onclick=()=>{document.body.classList.toggle('off');sync()};sync()
}
function render(){
 let [key,t]=location.hash.slice(1).split('/')
 if(!Object.hasOwn(notes,key)&&!byId.has(key))key='ch01'
 cur=byId.get(key);ch=cur?.ch;group=cur?.group||0;tab=t==='tree'||(t==='pic'&&ch?.id!=='ch15')?t:'list'
 filter=false
 all('nav a').forEach((e,i)=>e.classList.toggle('on',i===(cur?group:key==='formula'?2:3)))
 chapters()
 if(!cur){main.innerHTML='<article class="note">'+notes[key]+'</article>'}
 else if(cur===ch)chapter()
 else article()
 if(key==='review'){
 const order=[3,4,5,8,6,7,9,10,11,14,2,1,12,13,15]
 $('article h1').insertAdjacentHTML('afterend','<h3>建议复习顺序</h3><div class="route">'+order.map(i=>'<a href="#'+groups[0][i-1].id+'">'+(i===15?'设计专题':'第'+i+'章')+'</a>').join(' → ')+'</div>')
 }
 document.title=main.querySelector('h1').textContent+' · 传感器与检测技术'
 math(main);main.scrollTo(0,0)
}
const searchBox=$('#search'),input=$('input')
function results(){
 let q=input.value.toLowerCase().trim(),list=[...byId.values()].filter(n=>q?n.text.includes(q):n.gap)
 $('#results').innerHTML='<h4>'+(q?'找到 '+list.length+' 个知识点':'历年真题')+'</h4>'+list.map(n=>'<a href="#'+n.id+'"><small>'+(n.group?'进阶 · ':'')+label(n.ch)+'</small>'+n.title+'</a>').join('')+Object.keys(notes).filter(k=>q&&notes[k].toLowerCase().includes(q)).map(k=>'<a href="#'+k+'">'+(k==='formula'?'公式速查':'考前复习')+'</a>').join('')
}
input.oninput=results
$('#find').onclick=()=>{results();searchBox.showModal();input.focus();input.select()}
const closeMenu=()=>document.body.classList.remove('open')
$('#menu').onclick=()=>document.body.classList.toggle('open');$('#shade').onclick=closeMenu
document.onkeydown=e=>{if(e.key==='Escape')closeMenu();if(e.key==='/'&&!$('dialog[open]')){e.preventDefault();$('#find').click()}}
document.addEventListener('click',e=>{
 if(e.target.closest('a')){closeMenu();searchBox.close()}
 if(e.target.closest('[data-close]')||e.target.matches('dialog'))e.target.closest('dialog').close()
 let f=e.target.closest('.figure')
 if(f){$('#picture').replaceChildren(f.querySelector('img,svg').cloneNode(true));$('#zoom').showModal();$('#picture').scrollTo(0,0)}
 let b=e.target.closest('[data-zoom]')
 if(b){let el=$('#picture').firstChild;el.style.width=Math.min(500,Math.max(100,(parseInt(el.style.width)||100)+50*Number(b.dataset.zoom)))+'%'}
})
window.onhashchange=render;render()

