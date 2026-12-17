'use strict'
const $=id=>document.getElementById(id)
const popup=$('popup'),stage=$('stage'),input=$('pictures')
const now=new Date(),current=now.getFullYear(),pad=n=>String(n).padStart(2,'0')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rows=new Map(),pending=[]
const startingLanguage=navigator.language?.split('-')[0]
let lang=Object.hasOwn(words,startingLanguage)?startingLanguage:'ru',t=words[lang],view='lang',year=current,filter='',rate='',last=null,timer
const button=(action,title,cl='',symbol='')=>`<button type="button" class="${cl}" data-action="${action}">${symbol?icon(symbol,19):''}${title}</button>`
const pretty=m=>`${Math.floor(m/60)} ${t.hour} ${pad(m%60)} ${t.minute}`
const longTime=m=>`${Math.floor(m/60)} <i>${t.hour}</i> ${pad(m%60)} <i>${t.minute}</i>`
const dateText=(day,opts)=>new Date(day+'T12:00:00').toLocaleDateString(lang,opts)
const sorted=()=>[...rows.values()].filter(s=>!filter||s.date.startsWith(filter+'-')).sort((a,b)=>a.date.localeCompare(b.date))
function notice(s){
 clearTimeout(timer);$('alert').textContent=s
 timer=setTimeout(()=>$('alert').textContent='',4700)
}
const choices=()=>`<div class="choices">${Object.entries(languages).map(([k,name])=>`<button type="button" data-action="language:${k}" lang="${k}"><span class="code" aria-hidden="true">${k==='uk'?'UA':k.toUpperCase()}</span>${name}${icon('arrow',25)}</button>`).join('')}</div>`
const years=()=>`<label class="year" title="${t.local}">${t.year}<select id="year">${Array.from({length:9},(_,i)=>current-6+i).map(y=>`<option ${year===y?'selected':''}>${y}</option>`).join('')}</select></label>`
function render(){
 t=words[lang]
 document.documentElement.lang=lang
 document.title='Shiftkit · '+t.tag
 $('privacy').innerHTML=icon('lock',15)+t.privacy
 $('footnote').textContent=t.foot
 $('locale').innerHTML=view==='lang'||view==='busy'?'':button('lang',languages[lang],'','globe')
 if(view==='lang')stage.innerHTML=`<div class="split lang">${portrait(t.animation,false)}<section><p class="kicker">${t.tag}</p><h1>${t.lang}</h1>${choices()}</section></div>`
 else if(view==='load')stage.innerHTML=`<div class="split load">${portrait(t.animation,true)}<section>
 <h1>${t.upload}</h1><p class="how">${t.how}</p>
 <ol class="steps"><li><small>01</small><strong>Worked Time<br>Czas pracy</strong><span>${t.past}</span></li><li><small>02</small><strong>Shifts<br>Zmiany</strong><span>${t.next}</span></li></ol>
 <div class="drop">${button('pick',t.select,'primary','upload')}<small>${t.drop}</small><small class="tiny">PNG · JPG · WebP</small></div>
 <div class="row spread below">${years()}${button('manual',t.manual,'textbtn','plus')}</div>
 <p class="explain">${t.explain}</p></section></div>`
 else if(view==='results')report()
 else stage.innerHTML=`<div class="wait"><h2>${t.wait}</h2><p id="count"></p><progress id="progress"></progress></div>`
}
function report(){
 const months=[...new Set([...rows.keys()].map(x=>x.slice(0,7)))].sort()
 if(!months.includes(filter))filter=''
 const list=sorted(),s=Hours.sum(list),percent=s.total?100*s.worked/s.total:0
 const message=last?[['add',last.add],['skipped',last.skip],['updated',last.replace]].filter(x=>x[1]).map(([k,v])=>t[k]+' · '+v).join('   /   '):''
 stage.innerHTML=`<div class="report">
 <div class="row spread"><h1>${t.results}</h1><div class="tools">${button('manual',t.manual,'textbtn','plus')}${button('pick',t.more,'primary','upload')}</div></div>
 ${last?.failed.length?`<p class="notice">${t.broken} · ${last.failed.join(', ')}. ${t.none}</p>`:''}
 ${pending.length?`<div class="notice"><b>${t.warn} · ${pending.length}</b>${pending.map((x,i)=>`<div class="row spread"><span>${t.file} ${x.file} · ${x.row.date||t.day} ${x.row.paidMinutes?' · '+pretty(x.row.paidMinutes):x.row.start?' · '+x.row.start+' – '+x.row.end:''}</span>${button('review:'+i,t.check,'textbtn','edit')}</div>`).join('')}</div>`:''}
 <section class="totals">
 <div><small>${t.total} · ${t.count} (${s.count})</small><b class="big">${longTime(s.total)}</b></div>
 <div><small><i class="pin"></i>${t.worked} (${s.done})</small><b>${longTime(s.worked)}</b></div>
 <div><small><i class="pin planned"></i>${t.planned} (${s.count-s.done})</small><b>${longTime(s.planned)}</b></div>
 <section class="track" aria-hidden="true"><i style="width:${percent}%"></i><i style="width:${s.total?100-percent:0}%"></i></section></section>
 <div class="row spread"><small>${t.cut} · ${pretty(s.breaks)}</small><small>${message}</small></div>
 <div class="panel"><div><div class="row spread"><h2>${t.count}</h2>
 ${months.length>1?`<select id="month" aria-label="${t.all}"><option value="">${t.all}</option>${months.map(m=>`<option value="${m}" ${m===filter?'selected':''}>${dateText(m+'-01',{month:'long',year:'numeric'})}</option>`).join('')}</select>`:''}</div>
 ${list.map(x=>`<button class="line" data-action="edit:${x.date}">
 <time datetime="${x.date}">${dateText(x.date,{day:'numeric',month:'short'})}${x.check?`<small style="color:#a84914">${t.check}</small>`:''}</time>
 <span class="status"><i class="pin ${x.status}"></i>${t[x.status]}</span><span class="interval">${x.start?x.start+' – '+x.end:'Worked Time'}${x.status==='planned'?`<small>−${x.breakMinutes} ${t.minute}</small>`:''}</span>
 <strong>${pretty(Hours.minutes(x))}</strong>${icon('edit',17)}</button>`).join('')}
 </div><aside><div class="box">${years()}<p class="explain">${t.explain} ${t.rule}</p></div>
 <details class="box" ${rate?'open':''}><summary>${t.pay}</summary><label>${t.rate}<input type="text" inputmode="decimal" id="rate" value="${esc(rate)}" placeholder="0,00" maxlength="9"></label><output id="pay"></output></details>
 ${button('clear',t.clear,'link')}</aside></div></div>`
 showPay()
}
function showPay(){
 const n=Number(rate.replace(',','.')),s=Hours.sum(sorted())
 const fmt=m=>(Math.round(n*100*m/60)/100).toLocaleString(lang,{style:'currency',currency:'PLN'})
 $('pay').innerHTML=/^\d{1,6}([.,]\d{1,2})?$/.test(rate)&&n>0?[[t.worked,s.worked],[t.planned,s.planned],[t.estimate,s.total]].map(([k,m])=>`<div>${k}<b>${fmt(m)}</b></div>`).join(''):'—'
}
function dialog(title,content){
 popup.innerHTML=`<div class="row spread"><h2 id="modalHeading">${title}</h2><button class="close" type="button" aria-label="${t.close}" data-action="close">${icon('close')}</button></div>${content}`
 if(!popup.open)popup.showModal()
}
function ask(question,cb){
 dialog(t.check,`<p class="how">${question}</p><div class="row spread below">${button('close',t.cancel,'textbtn')}${button('confirm',t.erase,'primary')}</div>`)
 popup.querySelector('[data-action=confirm]').onclick=()=>{popup.close();cb();render()}
}
function editor(original='',index=-1){
 const entry=pending[index],s=entry?.row||rows.get(original)||{status:'planned',date:filter?filter+'-01':year+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate()),breakMinutes:10}
 const initPaid=s.paidMinutes?Math.floor(s.paidMinutes/60)+':'+pad(s.paidMinutes%60):''
 dialog(entry?t.check:original?t.edit:t.open,`
 ${entry?`<p class="explain">${entry.conflict?t.conflict:t.miss}</p><img src="${entry.preview}" alt="${t.file} ${entry.file}">`:''}
 <form id="editForm">
 <label>${t.day}<input name="day" type="date" min="2000-01-01" max="2099-12-31" required value="${s.date||''}"></label>
 <select name="kind" aria-label="${t.count}"><option value="worked">${t.worked}</option><option value="planned" ${s.status==='planned'?'selected':''}>${t.planned}</option></select>
 <label id="paid">${t.duration}<input name="paid" type="text" value="${initPaid}" placeholder="${t.format}" aria-describedby="paidHelp error" autocomplete="off"><small id="paidHelp">${t.paidHelp}</small></label>
 <div class="fields"><label>${t.start}<input name="start" type="time" value="${s.start||''}"></label><label>${t.end}<input name="end" type="time" value="${s.end||''}"></label></div>
 <label id="break">${t.pause}<input name="pause" type="number" min="0" max="1439" step="1" value="${s.breakMinutes??10}"></label>
 <small>${t.explain}</small><p id="error" role="alert"></p>
 <button type="submit" class="primary">${entry?.conflict?t.replace:t.save}</button>
 ${original||entry?button('remove',entry?.conflict?t.keep:t.erase,'red textbtn'):''}</form>`)
 const form=$('editForm'),f=form.elements
 function switchKind(){
  const done=f.kind.value==='worked'
  $('paid').hidden=!done;$('break').hidden=done
  f.pause.disabled=done;f.paid.disabled=!done
  f.start.required=f.end.required=!done
 }
 switchKind();f.kind.onchange=switchKind
 form.oninput=()=>{$('error').textContent=''}
 form.onsubmit=e=>{
  e.preventDefault()
  const row={date:f.day.value,status:f.kind.value,start:f.start.value,end:f.end.value}
  const paid=f.paid.value.trim()
  if(row.status==='planned')row.breakMinutes=f.pause.value===''?NaN:Number(f.pause.value)
  else{
   row.paidMinutes=Hours.duration(paid)
   if(!Number.isFinite(row.paidMinutes)){
    $('error').textContent=t.paidError;f.paid.focus();return
   }
  }
  if(!Hours.valid(row)||!!row.start!==!!row.end||(row.start&&(!Hours.interval(row.start,row.end)||row.paidMinutes>Hours.interval(row.start,row.end)+2))){
   $('error').textContent=row.status==='planned'?t.planError:t.invalid;return
  }
  if(row.date!==original&&rows.has(row.date)&&!(entry?.conflict&&row.date===s.date)&&!(row.status==='worked'&&rows.get(row.date).status==='planned')){
   $('error').textContent=t.dup;return
  }
  if(original)rows.delete(original)
  if(entry)pending.splice(index,1)
  rows.set(row.date,row);filter='';view='results';last=null;popup.close();render()
 }
 const remove=form.querySelector('[data-action=remove]')
 if(remove)remove.onclick=()=>{
  function discard(){if(entry)pending.splice(index,1);else rows.delete(original);last=null;if(!pending.length&&!rows.size)view='load'}
  if(entry){discard();popup.close();render()}else ask(t.deleteAsk,discard)
 }
}
async function scanFile(file){
 const url=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=url;await img.decode()
  const w=img.naturalWidth,h=img.naturalHeight
  if(w<400||h<=w||w*h>26000000)throw Error('size')
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0)
  const result=readStaff(ctx.getImageData(0,0,w,h),year)
  const preview=(top,bottom)=>{
   const card=document.createElement('canvas');card.width=Math.min(w,850);card.height=Math.round((bottom-top)*card.width/w)
   card.getContext('2d').drawImage(canvas,0,top,w,bottom-top,0,0,card.width,card.height)
   return card.toDataURL('image/jpeg',.92)
  }
  return {...result,preview}
 }finally{URL.revokeObjectURL(url)}
}
async function collect(files){
 if(!files.length||popup.open||view==='busy'||view==='lang')return
 if(files.length>40)return notice(t.limit)
 view='busy';render();last={add:0,replace:0,skip:0,failed:[]}
 for(const [i,file] of files.entries()){
  $('count').textContent=(i+1)+' / '+files.length
  $('progress').value=i/files.length
  try{
   const {shifts,rejected,preview}=await scanFile(file)
   if(!shifts.length&&!rejected.length)throw Error('empty')
   for(const shift of shifts){
    const {top,bottom,...row}=shift
    const action=Hours.merge(rows,row)
    if(action==='conflict'||action==='invalid')pending.push({row,conflict:action==='conflict',file:i+1,preview:preview(top,bottom)})
    else last[action]++
   }
   for(const card of rejected)pending.push({row:card.partial,file:i+1,preview:preview(card.top,card.bottom)})
  }catch{last.failed.push(i+1)}
 }
 filter='';view='results';render();window.scrollTo(0,0)

}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]')
 if(!target||!target.isConnected)return
 const [action,value]=target.dataset.action.split(':')
 switch(action){
  case 'language':lang=value;if(view==='lang')view='load';popup.close();render();break
  case 'lang':dialog(t.lang,choices());break
  case 'close':popup.close();break
  case 'pick':input.value='';input.click();break
  case 'manual':editor();break
  case 'edit':editor(value);break
  case 'review':editor('',Number(value));break
  case 'clear':ask(t.ask,()=>{rows.clear();pending.length=0;last=null;rate='';filter='';year=current;view='load';input.value='';window.scrollTo(0,0)});break
 }
})
document.addEventListener('change',e=>{
 if(e.target.id==='month'){filter=e.target.value;report()}
 if(e.target.id==='year')year=Number(e.target.value)
})
document.addEventListener('input',e=>{if(e.target.id==='rate'){rate=e.target.value;showPay()}})
popup.addEventListener('close',()=>{if(!popup.open)popup.replaceChildren()})
input.onchange=()=>{const files=[...input.files];input.value='';collect(files)}
window.addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drag')})
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drag')})
window.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drag');collect([...e.dataTransfer.files])})
document.addEventListener('paste',e=>{if(e.clipboardData.files.length){e.preventDefault();collect([...e.clipboardData.files])}})
render()
