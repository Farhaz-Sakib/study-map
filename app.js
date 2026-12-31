'use strict'
const $=id=>document.getElementById(id), val=id=>$(id).value, uniq=a=>[...new Set(a.filter(Boolean))], esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let D,U,V,areas=[],points=[],mode=1,z=1,ready=false,W=1500,H=900,svg='',custom=[],theme=[],themeName='',fileName=''
const divisions={'Barishal':[2,3,4,22,50,51],'Chattogram':[1,6,7,8,10,11,15,25,30,47,54],'Dhaka':[12,14,17,18,27,32,34,37,41,42,52,57,62],'Khulna':[0,9,21,23,26,29,33,36,40,56],'Mymensingh':[20,38,45,58],'Rajshahi':[5,24,39,43,44,48,53,59],'Rangpur':[13,16,28,31,46,49,55,63],'Sylhet':[19,35,60,61]}
const options=['North arrow','Scale bar','Coordinate grid','Legend','Site numbers','Zoom lines','Place labels','Show finer boundaries']
$('checks').innerHTML=options.map((s,i)=>`<label><input type="checkbox" checked id="o${i}">${s}</label>`).join('')
const on=i=>$('o'+i).checked, buttons=[$('panels'),$('linked'),$('sites'),$('single')]
const palettes=[['#1a9abe','#e3665e','#e5a025','#8666b1','#339d7e','#b36188'],['#138269','#a99835','#33788f','#789c55','#b97d43'],['#434343','#888888','#686868','#aaa']]
function color(i){let p=palettes[$('palette').selectedIndex];return p[i%p.length]}
const names=a=>a.map(f=>f.n).join(', ')
async function boot(){
 ;[D,U,V]=await Promise.all([2,3,4].map(async i=>{let r=await fetch(i+'.gz');if(!r.ok)throw Error();let b=await r.blob();return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}))
 ;['Barishal','Bogura','Brahmanbaria','Chattogram','Cumilla','Jashore','Chapainawabganj'].forEach((n,i)=>{let f=D[[3,5,6,8,10,21,44][i]];f.old=f.n;f.n=n})
 D.forEach(d=>{d.d=d;d.div=Object.keys(divisions).find(n=>divisions[n].includes(d.id))})
 U.forEach(u=>{u.u=u;u.d=D[u.parent]});V.forEach(v=>{v.u=U[v.parent];v.d=v.u.d})
 try{let res=await fetch('places.gz');places=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()}catch{ $('msg').textContent='Settlement points unavailable.' }
 try{let r=await fetch('water.gz');water=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()}catch{}
 ready=true;updateCascade();draw();$('export').disabled=false
}
const fields=[0,1,2,3,4].map(i=>$('region'+i))
let example=false
function updateCascade(index=-1,open=false){
 for(let i=index+1;i<fields.length;i++){
  let el=fields[i]
  el.options.length=1
  el.selectedIndex=0
  el.disabled=true
  el.parentElement.hidden=true
 }
 let i=index+1
 if(i===0||i<5&&fields[index].selectedIndex>0){
  let list=i===4?(places[fields[3].value]||[]).map(([n],id)=>({n,id})):i===0?Object.keys(divisions).map(n=>({id:n,n})):i===1?D.filter(d=>d.div===fields[0].value):[U,V][i-2].filter(a=>a.parent===Number(fields[index].value))
  let next=fields[i]
  list.sort((a,b)=>a.n.localeCompare(b.n)).forEach(a=>next.add(new Option(a.n,String(a.id))))
  next.disabled=!list.length
  next.parentElement.hidden=!list.length
  if(open&&list.length){
   next.focus()
   try{next.showPicker?.()}catch{}
  }
 }
 $('addArea').disabled=!fields[0].selectedIndex
 $('areaHint').textContent=fields[3].selectedIndex>0?'Settlements are approximate points. Add this area saves the union or ward.':'Choose a place to update the figure. Add each area to combine selections.'
}
fields.forEach((el,i)=>el.onchange=()=>{browse=true;if(mode!==3)mode=1;z=1;updateCascade(i,true);draw()})
function addAreas(list){
 let before=example?[]:areas
 areas=uniq(before.concat(list));browse=areas.length===1&&current().v===areas[0]
 example=false
 draw()
 $('areaHint').textContent=areas.length===before.length?'Already selected. Choose another area.':'Area added. Choose another area to combine them.'
}
$('addArea').onclick=()=>{
 let i=Math.min(3,fields.findLastIndex(f=>f.selectedIndex>0))
 if(i<0)return
 let value=fields[i].value
 addAreas(i?[[D,U,V][i-1][Number(value)]]:divisions[value].map(id=>D[id]))
}
function search(){
 if(!ready)return
 let level=$('level').selectedIndex, q=val('search').trim().toLowerCase(),list=[Object.keys(divisions).map(n=>({n})),D,U,V][level]
 $('choices').replaceChildren()
 for(let a of list.filter(a=>[a.n,a.d?.old,a.d?.n,a.u?.n].join(' ').toLowerCase().includes(q)).slice(0,40)){
 let b=document.createElement('button');b.textContent=uniq([a.n,a.u?.n,a.d?.n]).join(' · ')
 b.onclick=()=>{addAreas(level?[a]:divisions[a.n].map(i=>D[i]));$('search').value='';$('choices').replaceChildren();draw()}
 $('choices').append(b)}
 if(!$('choices').children.length)$('choices').textContent='No matching area'
}
$('search').oninput=$('search').onfocus=search
$('level').onchange=()=>{$('search').value='';$('search').focus();search()}
document.addEventListener('click',e=>{if(!['level','search'].includes(e.target.id))$('choices').replaceChildren()})
function clearAll(){if(!ready)return;browse=true;example=false;updateCascade();$('search').value='';areas=[];points=[];custom=[];theme=[];fileName=themeName='';for(let k of ['file','csv','source','gps'])$(k).value='';for(let k of ['report','data','msg'])$(k).textContent='';draw()}
$('clear').onclick=clearAll;$('reset').onclick=()=>location.reload()
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;z=1;if(i===3&&!areas.length&&!custom.length)browse=true;draw()})
for(let id of ['checks','font','palette','width','format','source'])$(id).oninput=()=>draw()
function fit(){let s=$('stage'),pad=innerWidth<=780?12:28;$('paper').style.width=Math.max(100,Math.min(s.clientWidth-pad,(s.clientHeight-pad)*W/H))*z+'px';$('zoom').textContent=Math.round(z*100)+'%'}
new ResizeObserver(fit).observe($('stage'))
$('plus').onclick=()=>{z=Math.min(4,z+.25);fit()};$('minus').onclick=()=>{z=Math.max(.5,z-.25);fit()};$('fit').onclick=()=>{z=1;fit()}
function text(x,y,s,size=19,anchor='start',bold=false,other=''){svg+=`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${bold?700:400}" ${other}>${esc(s)}</text>`}
function rect(x,y,w,h,fill='none',stroke='#203332',sw=1.6){svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`}
function line(x,y,X,Y,stroke='#52605d',sw=1){svg+=`<path d="M${x} ${y}L${X} ${Y}" stroke="${stroke}" stroke-width="${sw}"/>`}
function bounds(fs){return [0,1,2,3].map(i=>fs.reduce((a,f)=>(i<2?Math.min:Math.max)(a,f.b[i]),i<2?Infinity:-Infinity))}
function nice(x){let s=10**Math.floor(Math.log10(x));return [1,2,2.5,5,10].map(i=>i*s).filter(n=>n<=x).pop()||s}
function marker(x,y,i){
 let a=`fill="${color(i)}" stroke="#152f37" stroke-width="1.2"`
 svg+=i%3===0?`<circle cx="${x}" cy="${y}" r="7" ${a}/>`:`<rect x="${x-6}" y="${y-6}" width="12" height="12" transform="rotate(${i%3===1?0:45} ${x} ${y})" ${a}/>`
}
function key(x,y,t,c,size=18){rect(x,y-14,22,15,c,'#566865',.9);text(x+31,y,t,Math.min(size,275/Math.max(1,t.length)*1.7))}
function panel(x,y,w,h,title,fs,style,legend=[],small=false,show=false,extent=fs){
 rect(x,y,w,h);text(x+18,y+34,title,Math.min(small?21:25,(w-65)*1.72/title.length),'start',true)
 let [l,b,r,t]=bounds(extent),cx=(l+r)/2,cy=(b+t)/2,cos=Math.cos(cy*Math.PI/180)
 let rows=small?0:Math.min(6,legend.length),bottom=on(3)?rows*25:0
 let left=x+(small?192:38),right=x+w-30,top=y+57,end=y+h-57-bottom
 let k=Math.min((right-left)/Math.max(.008,(r-l)*cos),(end-top)/Math.max(.008,t-b))*.94
 let X=a=>(left+right)/2+(a-cx)*k*cos,Y=a=>(top+end)/2-(a-cy)*k
 if(on(2)){
 for(let i of [0,1]){
 let min=i?b:l,max=i?t:r,step=nice((max-min||.02)/(small?1.7:2.7))
 for(let a=Math.ceil(min/step)*step;a<=max&&step>0;a+=step){
 let pos=i?Y(a):X(a),label=+a.toFixed(step<.01?4:step<1?2:1)+'°'+(i?'N':'E')
 if(i){line(left-6,pos,right,pos,'#dae1df');text(left-12,pos,label,13,'middle',false,`transform="rotate(-90 ${left-12} ${pos})"`)}
 else{line(pos,top,pos,end+4,'#dae1df');text(pos,end+19,label,13,'middle')}
 }}}
 function path(f,fill,stroke='#5a6663',sw=1.1,opacity=1){
 let d=f.c.map(poly=>poly.map(ring=>'M'+ring.map(([a,b])=>X(a).toFixed(1)+','+Y(b).toFixed(1)).join('L')+'Z').join('')).join('')
 svg+=`<path d="${d}" fill-rule="evenodd" fill="${fill}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"><title>${esc(f.n)}</title></path>`
 }
 let id='clip'+x+'a'+y
 svg+=`<clipPath id="${id}"><rect x="${left-4}" y="${top-4}" width="${right-left+8}" height="${end-top+8}"/></clipPath><g clip-path="url(#${id})">`
 fs.forEach(f=>path(f,...style(f)))
 if(mode===3)boundaries(path,X,Y)
 if(show){
 for(let f of theme)if(f.b[2]>=l&&f.b[0]<=r&&f.b[3]>=b&&f.b[1]<=t)path(f,color(f.group),'#536a65',.6,.44)
 for(let f of custom)path(f,'none','#006044',3)
 points.forEach((p,i)=>{let a=X(p.x),b=Y(p.y);marker(a,b,p.group);if(on(4))text(a+(a>right-30?-11:11),b+5,i+1,17,a>right-30?'end':'start',true,'stroke="white" stroke-width="4" paint-order="stroke"')})
 }
 svg+='</g>'
 if(on(0)){
 let a=x+w-27,j=y+25;text(a,j,'N',16,'middle',true);svg+=`<path d="M${a} ${j+4}l-10 33 10-9 10 9Z" fill="#152221"/><path d="M${a} ${j+8}v18l7 8Z" fill="white"/>`}
 if(on(1)){
 let km=nice((right-left)*.35*111.195/k),len=km*k/111.195,a=small?x+18:x+w-85-len,j=y+h-20
 rect(a,j,len,8,'white');rect(a,j,len/2,8,'#162321');text(a-6,j+9,'0',14,'end');text(a+len+6,j+9,+km.toPrecision(3)+' km',15)}
 if(!small&&legend.length>6)legend=[['Selected areas',legend[0][1]]]
 if(on(3))legend.slice(0,small?Math.floor((h-78)/23):6).forEach(([s,c],i)=>key(x+18,small?y+73+i*23:y+h-bottom-14+i*25,s,c,small?16:19))
 return {X,Y}
}
let places=[],browse=true,view=null
function current(){
 let depth=fields.findLastIndex(f=>f.selectedIndex>0)+1
 let [division,d,u,v,p]=fields.map(f=>f.value)
 return {depth,division,d:D[d],u:U[u],v:V[v],p}
}
function drill(i,value){
 if(i<0){updateCascade();browse=true}
 else {fields[i].value=String(value);updateCascade(i)}
 browse=true;mode=3;z=1;draw()
}
$('paper').addEventListener('click',e=>{
 if(mode!==3||!view)return
 let el=e.target.closest('[data-go]')
 if(!el)return
 let item=view.items[Number(el.dataset.go)]
 if(!item)return
 if(view.combined){
  let f=item.f
  for(let [i,v] of [f.d.div,f.d.id,f.u?.id,f.u&&f!==f.u?f.id:undefined].entries()){
   if(v==null)break
   fields[i].value=String(v);updateCascade(i)
  }
  browse=true;z=1;draw()
 }else drill(Math.min(view.depth,4),item.value)
})
function anchor(f){
 if(f.center)return f.center
 let [l,b,r,t]=f.b,best=-1,result=f.c[0][0][0]
 for(let j=1;j<24;j++){
  let y=b+(t-b)*j/24
  for(let poly of f.c){
   let xs=[]
   for(let ring of poly)for(let i=1;i<ring.length;i++){
    let [a,h]=ring[i-1],[c,k]=ring[i]
    if((h>y)!=(k>y))xs.push(a+(c-a)*(y-h)/(k-h))
   }
   xs.sort((a,b)=>a-b)
   for(let n=1;n<xs.length;n+=2){
    let score=(xs[n]-xs[n-1])*(1-Math.abs(j-12)/23)
    if(score>best){best=score;result=[(xs[n]+xs[n-1])/2,y]}
   }
  }
 }
 return f.center=result
}
function singleView(){
 let {depth,division,d,u,v,p}=current(),combined=!browse&&(areas.length||custom.length||points.length)
 let ds=D.filter(f=>f.div===division),us=U.filter(f=>f.d===d),vs=V.filter(f=>f.u===u)
 let level=Math.min(depth,4),fs=[D,ds,us,vs,v?[v]:[]][level],path=['Bangladesh',division,d?.n,u?.n,v?.n].slice(0,level+1)
 let list=v?places[v.id]||[]:[]
 let title=['Divisions','Districts','Upazilas / thanas','Unions / wards','Settlements'][level]
 let items=level===0?Object.keys(divisions).map(n=>({n,value:n,f:D.filter(a=>a.div===n).sort((a,b)=>area(b)-area(a))[0]})):level===4?list.map(([n,x,y],i)=>({n,x,y,value:i})):fs.map(f=>({f,n:f.n,value:f.id}))
 function area(f){let [a,b,c,d]=f.b;return (c-a)*(d-b)}
 let extent=level===2?[d]:level===3?[u]:fs
 if(combined){
  path=['Bangladesh','Study area'];title='Selected areas';fs=areas
  items=areas.map(f=>({f,n:f.n}));extent=[...areas,...points,...custom]
  ds=uniq(areas.map(f=>f.d));us=uniq(areas.map(f=>f.u));vs=areas.filter(f=>f.u&&f!==f.u)
  level=5
 }
 items.sort((a,b)=>a.n.localeCompare(b.n,undefined,{numeric:true}))
 let outlines=level===0?[D,[],[]]:level===1?[ds,[],[]]:level===2?[[d],us,[]]:level===3?[[d],[u],vs]:level===4?[[v.d],[v.u],[v]]:[ds,us,vs]
 if(on(7)&&level>0&&level!==4){
  if(level===1)outlines[1]=U.filter(f=>ds.includes(f.d))
  if(level===5)outlines[1]=uniq([...us,...U.filter(f=>areas.includes(f.d))])
  if(level<=2||level===5)outlines[2]=uniq([...vs,...V.filter(f=>outlines[1].includes(f.u)&&(level!==5||areas.includes(f.d)||areas.includes(f.u)))])
 }
 let colors=['#99d8c4','#f8cb95','#a8cce7','#e9aca1','#babbdf','#ebda88','#8cc8cb','#c3d799']
 if($('palette').selectedIndex)colors=palettes[$('palette').selectedIndex]
 function index(f){return items.findIndex(t=>level===0?t.n===f.div:t.f===f)}
 function fill(i){return colors[i%colors.length]}
 let style=f=>[level===4?'#d6efe4':fill(index(f)),'#335f5a',level===0?1.3:2,$('palette').selectedIndex?.6:1]
 let bar=$('crumbs');bar.replaceChildren()
 path.forEach((s,i)=>{
  if(i)bar.append(' › ')
  let a=document.createElement('button');a.textContent=s
  a.onclick=()=>{if(combined&&i)return;drill(i-1,fields[i-1]?.value)}
  bar.append(a)
 })
 if(areas.length&&browse&&!(areas.length===1&&v===areas[0])){
 let a=document.createElement('button');a.textContent='All added areas';a.className='all';a.onclick=()=>{browse=false;draw()};bar.append(a)}
 let selectedPlace=level===4&&list[p]?list[p][0]:null
 let caption=combined?'':path.join(' › ')+'. '+(selectedPlace?'Highlighted settlement: '+selectedPlace+'. ':'')+(level===4?(list.length?'Settlement locations from GeoNames (CC BY 4.0). ':'No settlement points available. '):title+' shown. ')+'Boundaries from geoBoundaries gbOpen Bangladesh (2020, simplified, CC BY 3.0 IGO). WGS 84.'
 return {outlines,fs,style,extent,level,depth,ds,us,vs,items,fill,index,path,caption,title,combined,v,u,d,p,list}
}
function singleMap(height){
 let {fs,style,extent,level,items,fill,path,title,ds,us,vs,u,d,v,p,list}=view
 let side=on(3)?420:0
 let heading=path.slice(-2).join('   /   ')
 let {X,Y}=panel(18,18,1464-side,height,heading,fs,style,[],false,true,extent)
 if(!side)return
 let left=1090
 text(left,57,title,32,'start',true)
 line(left,80,1470,80)
 let step=Math.min(59,(height-227)/Math.max(items.length,1))
 if(!items.length)text(left,130,level===4?'No settlement data available.':'No smaller areas available.',21)
 items.forEach((item,i)=>{
  let y=90+step*(i+.5),size=Math.min(25,step*.76,525/item.n.length)
  svg+=`<g data-go="${i}"><rect x="${left}" y="${y-step/2}" width="380" height="${step}" fill="transparent"/>`
  if(level===4)svg+=`<circle cx="${left+15}" cy="${y}" r="${Math.min(11,step*.33)}" fill="${p===String(item.value)?'#c44b25':'#126c63'}"/>`
  else rect(left,y-Math.min(12,step*.35),30,Math.min(24,step*.7),fill(i),'#425f58',1)
  text(left+44,y+size*.34,(i+1)+'. '+item.n,size,'start',level===4&&p===String(item.value))
  svg+='</g>'
 })
 line(left,height-113,1470,height-113)
 let keys=[['District','#143e3a',4.7],['Upazila / thana','#396e74',2.8],['Union / ward','#8a5743',1.8]]
 keys.filter((k,i)=>view.outlines[i].length).forEach(([n,c,w],i)=>{
  let y=height-82+34*i;line(left,y,1140,y,c,w);text(1154,y+7,n,21)})
}
function boundaries(path,X,Y){
 let {level,ds,us,vs,d,u,v,items,index,combined,p}=view
 let groups=view.outlines
 for(let i=2;i>=0;i--)for(let f of groups[i]){
  let pos=index(f)
  if(pos>=0)svg+=`<g data-go="${pos}">`
  if(pos<0)svg+='<g pointer-events="none">';path(f,'transparent',['#143e3a','#396e74','#8a5743'][i],level===0?1.4:level===1?[4.7,1.8,.55][i]:[4.7,2.8,1.35][i])
  svg+='</g>'
 }
 let occupied=[]
 items.forEach((item,i)=>{
  let point=level===4,[lon,lat]=point?[item.x,item.y]:anchor(item.f),x=X(lon),y=Y(lat)
  let active=point&&p===String(item.value)
  let size=point?20:level===0?27:24
  let label=point||items.length>10?String(i+1):item.n
  let w=label.length*size*.54+8
  if(!point&&w>(item.f.b[2]-item.f.b[0])*(X(1)-X(0))*.96&&level!==0){label=String(i+1);w=34}
  let a=x,b=y+(point?-13:7)
  for(let n of [0,-27,27,-54,54]){
   if(!occupied.some(([x0,y0,w0])=>Math.abs(a-x0)<(w+w0)/2&&Math.abs(b+n-y0)<size)){b+=n;break}
  }
  occupied.push([a,b,w])
  svg+=`<g data-go="${i}"><title>${esc(item.n)}</title>`
  if(point)svg+=`<circle cx="${x}" cy="${y}" r="${active?12:7}" fill="${active?'#c44b25':'#126c63'}" stroke="white" stroke-width="2"/>`
  if(Math.abs(b-y)>20)line(x,y,a,b-6)
  if(on(6))text(a,b,active?item.n:on(3)?label:item.n,size,'middle',true,'stroke="white" stroke-width="5" paint-order="stroke"')
  svg+='</g>'
 })
}
let water={land:[],rivers:[]},zoomCaption=''
function linkedFigure(){
 let {depth,division,d,u,v,p}=current()
 let pending=browse&&depth>0, demo=!pending&&!areas.length&&!points.length&&!custom.length
 let selected=demo?[V[1577],V[4286]]:pending?v?[v]:u?[u]:d?[d]:D.filter(f=>f.div===division):areas
 let survey=demo?[]:points,local=pending&&v&&places[v.id]?.[p]
 let chosen=selected.length?selected:custom
 let ds=uniq(selected.map(f=>f.d)),divs=uniq(ds.map(f=>f.div))
 let focus=[...chosen,...custom,...survey]
 if(!focus.length)focus=D
 let bb=bounds(focus)
 let intersects=(b,e)=>b[0]<=e[2]&&b[2]>=e[0]&&b[1]<=e[3]&&b[3]>=e[1]
 if(!ds.length)ds=D.filter(f=>intersects(f.b,bb))
 let broad=selected.length&&selected.every(f=>!f.u)
 let middle=ds.length?ds:focus
 if(broad&&ds.length===1)middle=D.filter(f=>f.div===ds[0].div)
 if(broad&&ds.length>1)middle=ds
 let focusLabel=custom.length&&!selected.length?'Custom boundary':broad&&divs.length===1&&ds.length===divisions[divs[0]].length?divs[0]+' Division':selected.length<=3&&selected.length?names(selected):'Study area'
 let captionName=focusLabel==='Study area'&&ds.length&&ds.length<7?names(ds):focusLabel
 let red='#c83532',blue='#85b5d2',ink='#1e302f',gold='#f5c377'
 let bar=$('crumbs')
 let hint=document.createElement('strong')
 hint.textContent=demo?'Example · Jamalpur':pending?'Preview · '+focusLabel:'Study area · '+focusLabel
 bar.append(hint)
 if(pending&&areas.length){let a=document.createElement('button');a.className='all';a.textContent='All added areas';a.onclick=()=>{browse=false;draw()};bar.append(a)}
 let mapName=ds.length===1?ds[0].n+' District':'Selected districts'
 let hasRiver=false
 function frame(id,x,y,w,h,features,pad){
  let [l,b,r,t]=bounds(features),cx=(l+r)/2,cy=(b+t)/2,cos=Math.cos(cy*Math.PI/180)
  let k=Math.min(w/Math.max(.015,(r-l)*cos),h/Math.max(.015,t-b))*pad
  let X=n=>x+w/2+(n-cx)*k*cos,Y=n=>y+h/2-(n-cy)*k
  let e=[cx-w/(2*k*cos),cy-h/(2*k),cx+w/(2*k*cos),cy+h/(2*k)]
  let visible=f=>intersects(f.b,e)
  let coords=ring=>'M'+ring.map(([a,b])=>X(a).toFixed(1)+','+Y(b).toFixed(1)).join('L')
  function shape(f,fill='none',stroke='#abaea2',sw=1,attr=''){
   if(!visible(f))return
   let path=f.c.flat().map(ring=>coords(ring)+'Z').join('')
   svg+=`<path d="${path}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${attr}><title>${esc(f.n)}</title></path>`
  }
  function box(fs){
   let [a,b,c,d]=bounds(fs),m=(X(a)+X(c))/2,n=(Y(b)+Y(d))/2,dx=Math.max(10,(X(c)-X(a))/2+3),dy=Math.max(9,(Y(b)-Y(d))/2+3)
   return [Math.max(x+1,m-dx),Math.max(y+1,n-dy),Math.min(x+w-1,m+dx),Math.min(y+h-1,n+dy)]
  }
  let big=id==='c',national=id==='a'
  let sand='#f2efe7'
  rect(x,y,w,h,water.land.length?'#e3eff4':sand,'none')
  svg+=`<clipPath id="map${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#map${id})">`
  for(let ring of water.land)svg+=`<path d="${coords(ring)}Z" fill="${sand}" stroke="#c8ceca" stroke-width=".7"/>`
  let scale=e[2]-e[0],detail=scale<1.6?V:scale<4?U:D
  let layers=national?D:big?detail:scale>4?D:U
  let context=layers.filter(visible)
  if(national){for(let f of D)shape(f,'none','#273933',4);for(let f of D)shape(f,ds.includes(f)?gold:'#faf8ef','#8c968e',.85)}
  else{
   for(let f of context)shape(f,'none','#a9aca5',big?1.1:.85,layers===V?'stroke-dasharray="5 3"':'')
   for(let f of U)if(scale<1.6)shape(f,'none','#919d92',1.45)
   for(let f of D)shape(f,'none','#a3a9a1',1.4)
   if(!big)for(let f of middle)shape(f,'none',ink,2.6)
   if(big)for(let f of theme)shape(f,color(f.group),'#657b76',.9,'fill-opacity=".38"')
  }
  for(let river of water.rivers){
   let first=river.findIndex(([a,b])=>a>=e[0]&&a<=e[2]&&b>=e[1]&&b<=e[3])
   if(first<0)continue
   hasRiver=true
   svg+=`<path d="${coords(river)}" stroke="${blue}" fill="none" stroke-width="${national?1:big?2.8:1.6}" opacity=".86"/>`
  }
  if(!national){
   if(big&&chosen.length>1&&!custom.length){
    let edges=new Map()
    for(let f of chosen)for(let ring of f.c.flat())for(let i=1;i<ring.length;i++){
     let a=ring[i-1],b=ring[i],key=String(a)<String(b)?a+'|'+b:b+'|'+a
     if(edges.has(key))edges.delete(key);else edges.set(key,[a,b])
    }
    svg+='<path d="'+Array.from(edges.values(),coords).join('')+'" stroke="'+red+'" stroke-width="4.2" stroke-linecap="round" fill="none"/>'
   }else for(let f of chosen)shape(f,big?'none':'#eb8678',red,big?4.2:1.7,'fill-opacity=".65"')
   if(custom!==chosen&&big)for(let f of custom)shape(f,'none',red,3.4)
  }
  let occupied=[[x+36,y+30,66,50],[x+w-60,y+78,100,148],[x+110,y+h-42,220,85]]
  function label(a,b,s,size,active=false,force=false){
   let width=s.length*size*.51
   if(big&&active&&!force){for(let delta of [0,-38,38,-72,72])if(!survey.some(f=>Math.abs(X(f.x)-a)<width/2+35&&Math.abs(Y(f.y)-b-delta)<32)){b+=delta;break}}
   if(a<x+width/2+5||a>x+w-width/2-5||b<y+size||b>y+h-8)return
   if(!force&&occupied.some(([u,v,q,h])=>Math.abs(u-a)<(q+width)/2+6&&Math.abs(v-b)<(h+size)/2+5))return
   occupied.push([a,b,width,size])
   text(a,b,s,size,'middle',active,`fill="${active?ink:'#58665f'}" stroke="#fcfaf4" stroke-width="4" paint-order="stroke" ${active?'':'font-style="italic"'}`)
  }
  if(on(6)){
   if(national){
    for(let [s,a,b] of [['Rangpur',89.25,25.65],['Rajshahi',88.92,24.51],['Dhaka',90.35,23.84],['Sylhet',91.7,24.87],['Khulna',89.3,22.86],['Barishal',90.37,22.2],['Chattogram',91.93,22.56],['INDIA',91.6,25.97],['Bay of Bengal',89.73,21.04]])label(X(a),Y(b),s,15)
   }else{
    let named=big?selected:U.filter(f=>ds.includes(f.d)&&visible(f))
    for(let f of named){let [a,b]=anchor(f);label(X(a),Y(b),f.n,big?21:15,true)}
    if(big)for(let f of context){let [a,b]=anchor(f);label(X(a),Y(b),f.n,17)}
   }
  }
  if(big){
   if(local){
    let [n,a,b]=local
    svg+=`<circle cx="${X(a)}" cy="${Y(b)}" r="8" fill="#076750" stroke="white" stroke-width="2"/>`
    label(X(a),Y(b)-15,n,21,true,true)
   }
   survey.forEach((f,i)=>{
    let a=X(f.x),b=Y(f.y)
    svg+=`<circle cx="${a}" cy="${b}" r="6.4" fill="${red}" stroke="white" stroke-width="1.7"><title>${esc(f.n)}</title></circle>`
    if(on(4))text(a+9,b-8,'S'+(i+1),18,'start',true,'stroke="white" stroke-width="5" paint-order="stroke"')
   })
  }
  svg+='</g>'
  rect(x,y,w,h,'none',ink,2)
  rect(x+7,y+7,53,39,'#ffffffed','none')
  text(x+33,y+36,'('+id+')',29,'middle',true,'font-family="Arial,sans-serif"')
  if(on(2)){
   for(let i of [0,1]){
    let min=e[i],max=e[i+2],step=nice((max-min)/(big?3:2))
    for(let a=Math.ceil(min/step)*step;a<max;a+=step){
     let pos=i?Y(a):X(a),s=+a.toFixed(step<.01?4:step<1?2:1)+'°'+(i?'N':'E')
     if(i&&pos>y+35&&pos<y+h-35){line(x-8,pos,x,pos);text(x-14,pos,s,16,'middle',false,`transform="rotate(-90 ${x-14} ${pos})"`)}
     if(!i&&pos>x+30&&pos<x+w-30){line(pos,y+h,pos,y+h+7);text(pos,y+h+26,s,16,'middle')}
    }
   }
  }
  if(on(0)&&big){
   let a=x+w-66,j=y+70
   text(a,j,'N',28,'middle',true)
   svg+=`<path d="M${a} ${j+11}l-23 78 23-19 23 19Z" fill="${ink}"/><path d="M${a} ${j+16}v51l18 15Z" fill="white"/>`
  }
  if(on(1)&&!national){
   let km=nice(w*.26*111.195/k),len=km*k/111.195,a=x+34,j=y+h-40
   rect(a-18,j-35,len+95,60,'#ffffffcf','none')
   rect(a,j,len,10,'white',ink);rect(a,j,len/2,10,ink)
   text(a,j-9,'0',18,'middle');text(a+len,j-9,+km.toPrecision(3)+' km',18,'middle')
  }
  return {x,y,w,h,box}
 }
 let A=frame('a',53,20,435,350,D,.91)
 let B=frame('b',53,482,435,350,[...middle,...focus],broad&&ds.length>1?.61:.84)
 let C=frame('c',612,20,860,812,focus,.84)
 if(on(5)){
  let link=(a,b,c,d)=>svg+=`<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="${red}" stroke-width="1.9" stroke-dasharray="6 4" opacity=".88"/>`
  let [a,b,c,d]=A.box(middle)
  rect(a,b,c-a,d-b,'none',red,2.5);link(a,d,B.x,B.y);link(c,d,B.x+B.w,B.y)
  let [j,k,l,m]=B.box(focus)
  rect(j,k,l-j,m-k,'none',red,2.5);link(l,k,C.x,C.y);link(l,m,C.x,C.y+C.h)
 }
 if(on(3)){
  let items=[[focusLabel,'none',red],[mapName,gold,'#a79473']];if((bb[2]-bb[0])<1.2)items.push(['Union / ward boundary','dash',ink])
  if(hasRiver)items.push(['Major river','line',blue])
  if(survey.length)items.push(['Sampling point','dot',red])
  if(local)items.push([local[0],'dot','#076750'])
  items.forEach(([s,f,c],i)=>{
   let a=68+[0,585,996][i%3],b=910+Math.floor(i/3)*40
   if(f==='dot')svg+=`<circle cx="${a+16}" cy="${b-7}" r="7" fill="${c}"/>`
   else if(f==='line'||f==='dash')svg+=`<path d="M${a} ${b-6}h36" stroke="${c}" stroke-width="${f==='line'?4:2}" ${f==='dash'?'stroke-dasharray="5 3"':''}/>`
   else rect(a,b-21,35,19,f,c,2.7)
   text(a+47,b,s,Math.min(23,(i%3?610:920)/s.length))
  })
 }
 zoomCaption=(demo?'Example. ':'')+'(a) Bangladesh. (b) '+(broad&&ds.length===1?ds[0].div+' Division':ds.length<=4?names(ds):'Regional context')+'. (c) '+captionName+(local?' · '+local[0]+' (GeoNames, CC BY 4.0)':'')+'. '+(survey.length?survey.length+' sampling sites. ':'')+'Boundaries from geoBoundaries (2020, CC BY 3.0 IGO). '+(water.land.length?'Land and rivers from Natural Earth (1:10m). ':'')+'WGS 84.'+(val('source')?' '+val('source'):'')
}
function draw(){
 if(!ready)return
 let ds=uniq(areas.map(a=>a.d)),us=uniq(areas.map(a=>a.u)),vs=areas.filter(a=>a.u&&a!==a.u)
 let groups=uniq(points.map(p=>p.g)),tints=['#bde4f1','#fac3bb','#ffe7ad','#dccce9','#c4e3ce']
 let tint=i=>$('palette').selectedIndex===0?tints[i%5]:color(i)+'55'
 let base=f=>[ds.includes(f)?mode===2?"#f8e6b6":tint(ds.indexOf(f)):'#f0f1ee']
 let mid=f=>[us.includes(f)?color(ds.indexOf(f.d)):tint(ds.indexOf(f.d))]
 let local=f=>[vs.includes(f)?color(ds.indexOf(f.d)+3*vs.filter(v=>v.u===f.u).indexOf(f)):tint(ds.indexOf(f.d))]
 let details=uniq(areas.map(a=>a.u||a.d)),sub=ds.length?U.filter(u=>ds.includes(u.d)):D
 let keys=ds.map((f,i)=>[f.n,tint(i)]),subkeys=us.map(f=>[f.n,mid(f)[0]])
 let extras=uniq(theme.map(f=>f.n)),more=[...groups,...extras]
 if(mode===1)more=extras
 W=1500;H=mode===1?1000:Math.max(900,mode===0?details.length*245+56:mode===2?points.length*44+265:0,mode===2?areas.length*45+260:0)
 let extra=on(3)&&more.length?Math.ceil(more.length/4)*32+12:0
 $('crumbs').replaceChildren()
 view=mode===3?singleView():null
 if(view)H=Math.max(990,view.items.length*22+300)
 let height=H-58
 svg='';buttons.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
 if(mode===3)singleMap(height)
 else if(mode===0){
 panel(18,18,474,height,'a   Bangladesh',D,base,keys)
 panel(504,18,474,height,'b   Study upazilas',sub,mid,subkeys,false,true)
 if(!details.length)panel(990,18,492,height,'c   Study area',D,base,[],false,true)
 details.forEach((a,i)=>{
 let fs=(a.u?V:U).filter(f=>f.parent===a.id),which=a.u?local:mid
 let leg=fs.filter(f=>areas.includes(f)).map(f=>[f.n,which(f)[0]])
 panel(990,18+i*height/details.length,492,height/details.length,`c${i+1}   ${a.n}`,fs.length?fs:[a],fs.length?which:base,leg.length?leg:[[a.u?'Upazila':'District',tint(ds.indexOf(a.d))]],true,true)})
  }else if(mode===1){linkedFigure()}else{
 panel(18,18,795,height,'Bangladesh',D,base,[['Surveyed district','#f8e6b6'],['Other district','#f0f1ee']],false,true)
 // Make all surveyed districts use one colour in the index.
 let x=858;text(x,68,'Site index',35,'start',true);line(x,90,1465,90)
 let list=points.length?points:areas
 if(!list.length)text(x,145,'Add sampling points or areas to begin.',22)
 list.forEach((p,i)=>{
 let y=132+i*Math.min(58,(height-190)/list.length)
 text(x,y,(i+1)+'. '+p.n,Math.min(22,850/(p.n.length+4)),'start',true)
 text(x+43,y+20,points.length?uniq([p.v?.n,p.u?.n,p.d?.n]).join(', ')+'   '+p.y.toFixed(4)+'°N  '+p.x.toFixed(4)+'°E':uniq([p.u?.n,p.d?.n,p.d.div]).join(' · '),16)
 if(points.length)marker(1438,y,p.group);else rect(1425,y-15,22,16,'#f8e6b6')})
 text(x,height-44,'Coordinate extent',21,'start',true)
 let [l,b,r,t]=bounds(points.length?points:areas.length?areas:D);text(x,height-13,`${b.toFixed(3)}–${t.toFixed(3)}°N     ${l.toFixed(3)}–${r.toFixed(3)}°E`,20)
 }
 if(on(3))more.forEach((n,i)=>{let x=36+i%4*366,y=H-9+Math.floor(i/4)*32;if(mode!==1&&i<groups.length){marker(x,y-6,i);text(x+19,y,n,Math.min(18,515/n.length))}else key(x,y,n,color(mode===1?i:i-groups.length))})
 H+=extra
 text(19,H-13,'WGS 84  •  geoBoundaries BGD 2020 (simplified)  •  CC BY 3.0 IGO',15)
 text(1480,H-13,[mode===1&&water.land.length?'Natural Earth 1:10m':'',view?.level===4||mode===1&&current().depth===5?'GeoNames · CC BY 4.0':'',themeName,custom.length?'Custom boundary':'',val('source')].filter(Boolean).join(' · ').slice(0,82),15,'end')
 let mm=+val('width')
 svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${mm}mm" height="${mm*H/W}mm" font-family="${val('font')}" fill="#172421"><rect width="100%" height="100%" fill="white"/>${svg}</svg>`
 $('paper').innerHTML=svg;fit()
 $('chips').replaceChildren();areas.forEach(a=>{let b=document.createElement('button');b.style.setProperty('--dot',color(ds.indexOf(a.d)));b.textContent=a.n+'  ×';b.title=uniq([a.u?.n,a.d.n]).join(', ');b.onclick=()=>{example=false;areas=areas.filter(v=>v!==a);draw()};$('chips').append(b)})
 $('count').textContent=[ds,us,vs,points].map((a,i)=>a.length+' '+['district','upazila','union','point'][i]+(a.length===1?'':'s')).join('  ·  ')
 $('caption').textContent=`Study area in ${ds.length&&ds.length<9?names(ds)+', ':''}Bangladesh. `+(us.length&&us.length<=8?'Selected upazilas include '+names(us)+'. ':'')+(vs.length&&vs.length<=10?'Selected unions and local units include '+names(vs)+'. ':'')+(points.length?`${points.length} sampling site${points.length===1?'':'s'}. `:'')+`Boundaries from geoBoundaries gbOpen Bangladesh (2020, simplified, CC BY 3.0 IGO). WGS 84 coordinates with a local equirectangular projection per panel.`+((custom.length||theme.length)?' Additional layers from '+(val('source')||'user-supplied data')+'.':'')
 if(mode===1)$('caption').textContent=zoomCaption
 if(view?.caption)$('caption').textContent=view.caption
 $('size').textContent=mm+' mm';$('dims').textContent=mm+' × '+(mm*H/W).toFixed(1)+' mm'+($('format').selectedIndex?'  ·  '+pixels()+' × '+Math.round(pixels()*H/W)+' px':'')
}
function inside([x,y],a){let hit=false;for(let i=0,j=a.length-1;i<a.length;j=i++){
 let [u,v]=a[i],[w,t]=a[j];if((v>y)!=(t>y)&&x<(w-u)*(y-v)/(t-v)+u)hit=!hit}return hit}
function locate(fs,x,y){return fs.find(({b,c})=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&c.some(poly=>inside([x,y],poly[0])&&!poly.slice(1).some(r=>inside([x,y],r))))}
function coord(s){
 let a=s.trim().replace(/[°º′’'″"NEn e]+/g,' ').trim().split(/\s+/).map(Number)
 if(a.length>3||a.some((v,i)=>!Number.isFinite(v)||v<0||i&&v>=60))return NaN
 return a[0]+(a[1]||0)/60+(a[2]||0)/3600
}
function mapPoints(rows){
 let gs=[]
 let next=rows.map(([lat,lon,n,g],i)=>{
 let x=coord(String(lon)),y=coord(String(lat))
 if(!(x>=87&&x<=93&&y>=20&&y<=27))throw Error('Check latitude and longitude in data row '+(i+1))
 let v=locate(V,x,y),u=v?.u||locate(U,x,y),d=u?.d||locate(D,x,y)
 g=g||'Sampling sites';if(!gs.includes(g))gs.push(g)
 return {x,y,v,u,d,n:n||'Site '+(i+1),g,group:gs.indexOf(g),b:[x,y,x,y]}
 })
 if(!next.length)throw Error('Add at least one coordinate pair.')
 example=false;updateCascade();browse=false;points=next;areas=uniq(points.map(p=>p.v||p.u||p.d));mode=1
 let missing=points.filter(p=>!p.v).length
 $('msg').textContent=missing?missing+' site(s) without a local match. Verify the coordinates.':''
 $('report').textContent=points.length+(points.length===1?' site mapped':' sites mapped');draw()
}
function fail(e){$('msg').textContent=e.message;$('msg').scrollIntoView({block:'nearest'})}
$('apply').onclick=()=>{try{
 let rows=val('gps').trim().split(/\r?\n/).filter(s=>s.trim()).map(s=>s.split(/[,;\t]/.test(s)?/[,;\t]/:/\s+/).map(t=>t.trim().replace(/^"|"$/g,'')))
 if(/^lat/i.test(rows[0]?.[0]))rows.shift();mapPoints(rows)
}catch(e){fail(e)}}
$('sample').onclick=()=>{$('gps').value='24.37,88.60,Rajshahi,Example A\n23.81,90.41,Dhaka,Example B\n22.35,91.82,Chattogram,Example C';$('apply').click()}
$('csv').onchange=async e=>{if(e.target.files[0]){$('gps').value=await e.target.files[0].text();$('apply').click()}}
function kml(s){
 let doc=new DOMParser().parseFromString(s,'application/xml')
 let coords=a=>a.textContent.trim().split(/\s+/).map(p=>p.split(',').slice(0,2).map(Number))
 return [...doc.querySelectorAll('Placemark')].flatMap(p=>[...p.querySelectorAll('Point,Polygon')].map(el=>({properties:{name:p.querySelector('name')?.textContent},geometry:{type:el.localName,coordinates:el.localName==='Point'?coords(el.querySelector('coordinates'))[0]:[...el.querySelectorAll('coordinates')].map(coords)}})))
}
$('file').onchange=async e=>{
 let file=e.target.files[0];if(!file)return
 try{
 let j=/\.zip$/i.test(file.name)?await shp(await file.arrayBuffer()):/\.kml$/i.test(file.name)?kml(await file.text()):JSON.parse(await file.text())
 let fs=[j].flat().flatMap(a=>a.features||[a]),polys=[],rows=[],classes=[]
 for(let f of fs){
 let {type,coordinates:c}=f.geometry||f,p=f.properties||{},n=String(p.name||p.NAME||p.AEZ_NAME||p.CLASS||p.class||p.Type||Object.values(p).find(v=>typeof v==='string')||'Area '+(polys.length+1))
 if(type==='Point'){rows.push([c[1],c[0],n,p.group]);continue}
 if(type!=='Polygon'&&type!=='MultiPolygon')continue
 if(type==='Polygon')c=[c]
 let b=[Infinity,Infinity,-Infinity,-Infinity]
 for(let [x,y] of c.flat(2)){
 if(!(x>80&&x<100&&y>15&&y<32))throw Error('Use Bangladesh data in WGS 84 longitude and latitude.')
 b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]}
 if(!classes.includes(n))classes.push(n)
 polys.push({n,b,c,group:classes.indexOf(n)})
 }
 if(!rows.length&&!polys.length)throw Error('No supported polygons or points found.')
 if(rows.length)mapPoints(rows)
 if(polys.length){
 if($('layer').selectedIndex){theme=polys;themeName=val('layer')}
 else{example=false;updateCascade();browse=false;custom=polys;areas=[];mode=1;fileName=file.name}
 }
 $('data').textContent=[fileName,themeName].filter(Boolean).join(' · ')||file.name
 if(!rows.length)$('msg').textContent=''
 draw()
 }catch(e){fail(e)}finally{$('file').value=''}
}
$('remove').onclick=()=>{theme=[];custom=[];themeName=fileName='';$('data').textContent=$('source').value='';draw()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('caption').textContent);$('copy').textContent='Copied ✓';setTimeout(()=>$('copy').textContent='Copy caption',1700)}catch{getSelection().selectAllChildren($('caption'));$('copy').textContent='Press Ctrl+C'}}
$('export').onclick=()=>$('modal').showModal()
function pixels(){return Math.round(+val('width')*($('format').selectedIndex===2?600:300)/25.4)}
async function density(blob,dpi){
 const bytes=new Uint8Array(await blob.arrayBuffer()),v=new DataView(bytes.buffer)
 const chunk=new Uint8Array(21),d=new DataView(chunk.buffer)
 d.setUint32(0,9);chunk.set([112,72,89,115],4)
 d.setUint32(8,Math.round(dpi/.0254));d.setUint32(12,d.getUint32(8));chunk[16]=1
 let crc=-1
 for(let i=4;i<17;i++){crc^=chunk[i];for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 d.setUint32(17,~crc)
 let parts=[bytes.slice(0,33),chunk]
 for(let i=33;i<bytes.length;){let n=v.getUint32(i)+12;if(v.getUint32(i+4)!==0x70485973)parts.push(bytes.subarray(i,i+n));i+=n}
 return new Blob(parts,{type:'image/png'})
}
function download(blob,ext){
 let a=document.createElement('a');a.download='Bangladesh-study-map.'+ext;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('save').onclick=async()=>{
 let blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'})
 if(!$('format').selectedIndex)download(blob,'svg')
 else{
 let img=new Image(),c=document.createElement('canvas')
 c.width=pixels();c.height=Math.round(c.width*H/W)
 if(c.height>30000||c.width*c.height>80000000){$('modal').close();return fail(Error('Large figure. Export SVG or reduce width.'))}
 img.src=URL.createObjectURL(blob)
 try{await img.decode();c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(async b=>b?download(await density(b,$('format').selectedIndex===2?600:300),'png'):fail(Error('Use SVG for this size.')))}catch(e){fail(e)}finally{URL.revokeObjectURL(img.src)}
 }
 $('modal').close()
}
boot().catch(e=>{console.error(e);$('paper').textContent='Unable to load boundaries. Reload in a current browser.'})