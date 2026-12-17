// Fixed-layout reader. Match local brightness against digit masks with a half-pixel alignment search.
function readStaff({width:w,height:h,data:pixels},year){
 const templates=typeof module==='undefined'?digits:require('./glyphs.js')
 const scale=w/1179, X=n=>Math.round(n*scale), ink=new Uint8Array(w*h),blue=new Uint8Array(w*h)
 for(let i=0;i<ink.length;i++){
  const r=pixels[4*i],g=pixels[4*i+1],b=pixels[4*i+2]
  ink[i]=g<171?1:0
  blue[i]=r<133&&g-r>43&&b-r>65&&g>96?1:0
 }
 const runs=(a,b,test)=>{
  let rs=[],s=-1
  for(let i=a;i<=b;i++){
   if(i<b&&test(i)){if(s<0)s=i}
   else if(s>=0){rs.push([s,i]);s=-1}
  }
  return rs
 }
 const lines=(a,b,x,z,mask=ink)=>runs(a,b,y=>{
  let n=0;for(let i=X(x);i<X(z);i++)if(mask[y*w+i]&&++n>=2)return true;return false
 }).filter(([s,e])=>e-s>=X(18))
 const chars=(a,b,x,z,mask=ink)=>runs(X(x),X(z),i=>{
  for(let j=a;j<b;j++)if(mask[j*w+i])return true;return false
 })
 let uncertain=false
 function readDigit([left,right],a,b,bold=false,narrow=false){
  const mask=bold?blue:ink
  const mark=y=>{for(let x=left;x<right;x++)if(mask[y*w+x])return true;return false}
  while(a<b&&!mark(a))a++
  while(b>a&&!mark(b-1))b--
  if(b-a<X(16))throw Error('Нечёткая цифра')
  if((right-left)/(b-a)<(narrow ? .16 : .22))throw Error('Нечёткая цифра')
  if((right-left)/(b-a)<.49)return '1'
  const patch=[]
  for(let y=a;y<b;y++)for(let x=left;x<right;x++){
   const ix=(y*w+x)*4
   let darkness=bold?(230-pixels[ix])/190:(232-pixels[ix+1])/137
   patch.push(Math.min(1,Math.max(0,darkness)))
  }
  let best=Infinity,found,delta=Infinity
  for(const [k,tm] of Object.entries(templates)){
   if(k[0]!==String(+bold)||k[1]==='1')continue
   let score=Infinity
   for(let dx=-.5;dx<=.5;dx+=.5)for(let dy=-.5;dy<=.5;dy+=.5){
    let dist=0,q=0
    for(let y=0;y<b-a;y++){
     const line=tm[Math.min(19,Math.max(0,Math.floor((y+.5+dy)*20/(b-a))))]
     for(let x=0;x<right-left;x++){
      const bit=13-Math.min(13,Math.max(0,Math.floor((x+.5+dx)*14/(right-left))))
      dist+=(patch[q++]-((line>>bit)&1))**2
     }
    }
    score=Math.min(score,dist/patch.length)
   }
   if(score<best){delta=best;best=score;found=k[1]}else delta=Math.min(delta,score)
  }
  if(best>.275)throw Error('Проверь цифры')
  if(delta-best<.014||best>.18)uncertain=true
  return found
 }
 // Read the groups for both “X h Y min” and “X godz Y min”.
 // Compression can bridge two digits or split the trailing "min" into extra runs.
 function workedMinutes(u,v,length){
  const votes=new Map()
  for(const cutoff of [133,115,98,80,65,150]){
   for(let y=u;y<v;y++)for(let x=X(500);x<X(1050);x++){
    const idx=y*w+x,r=pixels[idx*4],g=pixels[idx*4+1],b=pixels[idx*4+2]
    blue[idx]=r<cutoff&&g-r>36&&b-r>52&&g>90?1:0
   }
   const groups=[]
   for(const span of chars(u,v,500,1050,blue)){
    const prev=groups.at(-1)?.at(-1)
    if(!prev||span[0]-prev[1]>X(10))groups.push([])
    groups.at(-1).push(span)
   }
   if(groups.length<4)continue
   const unitWidth=groups[1].at(-1)[1]-groups[1][0][0]
   if(unitWidth<X(12)||unitWidth>X(135)||(unitWidth>X(36)&&unitWidth<X(66)))continue
   const before=uncertain
   try{
    const number=parts=>{
     if(!parts.length||parts.length>2||parts.some(([l,r])=>r-l>X(35)||r-l<X(6)))throw Error()
     return +parts.map(z=>readDigit(z,u,v,true)).join('')
    }
    const hh=number(groups[0]),mm=number(groups[2]),paid=hh*60+mm
    if(hh>23||mm>59||!paid||(Number.isFinite(length)&&(paid>length+2||length-paid>180)))continue
    votes.set(paid,(votes.get(paid)||0)+(uncertain&&!before ? .5 : 1))
   }catch{}finally{uncertain=before}
  }
  const sorted=[...votes].sort((a,b)=>b[1]-a[1])
  if(!sorted.length||sorted[0][1]===sorted[1]?.[1])throw Error('Worked Time')
  if(sorted.length>1||sorted[0][1]<2)uncertain=true
  return sorted[0][0]
 }
 const shifts=[],rejected=[]
 const cards=runs(0,h,y=>blue[y*w+X(58)]&&blue[y*w+X(55)]).filter(([a,b])=>b-a>X(105)&&b-a<X(650))
 for(const [a,b] of cards){
  uncertain=false
  const partial={status:b-a>X(220)?'worked':'planned'}
  const dayLines=lines(a,b,108,240)
  if(dayLines.length<2)continue
  try{
   // An unreadable date still allows a reviewer to keep the hours.
   try{
    const [start,stop]=dayLines.at(-1)
    // In DD.MM the separator occupies only the baseline. Do not mask a
    // diagonal through the numerals unless there is actually a slash.
    const asDate=stamp=>year+'-'+stamp.slice(2)+'-'+stamp.slice(0,2)
    const validStamp=stamp=>Number.isFinite(Date.parse(asDate(stamp)))&&new Date(asDate(stamp)).toISOString().slice(0,10)===asDate(stamp)
    let stamp
    for(const threshold of [171,181,160,192]){
     for(let y=start;y<stop;y++)for(let x=X(100);x<X(258);x++){
      const idx=y*w+x
      ink[idx]=pixels[4*idx+1]<threshold?1:0
     }
     const parts=chars(start,stop,100,258)
     // A compressed dot sometimes disappears. Require a clear gap and
     // four full-height figures on either side of the midpoint.
     if(parts.length===5&&parts[2][1]-parts[2][0]<=X(9)){
      const [l,r]=parts[2]
      let dot=true
      for(let y=start;y<start+(stop-start)*.6;y++)for(let x=l;x<r;x++)if(ink[y*w+x])dot=false
      if(dot)parts.splice(2,1)
     }
     if(parts.length!==4||parts[2][0]-parts[1][1]<X(9)||parts.some(([l,r])=>r-l>X(30)))continue
     try{
      const candidate=parts.map(span=>readDigit(span,start,stop,false,true)).join('')
      if(validStamp(candidate)){stamp=candidate;break}
     }catch{ /* Try the next contrast threshold. */ }
    }
    if(!stamp){
     let mid=(start+stop)/2
     // Remove the slash with a diagonal mask, leaving thin adjacent strokes intact.
     let high=-1, center
     for(let base=X(148);base<X(205);base+=.25){
      let score=0
      for(let y=Math.max(0,start-X(3));y<Math.min(h,stop+X(3));y++){
       const px=Math.round(base-(y-mid)*.36)
       const c=y*w+px
       score+=(pixels[(c-X(5))*4+1]+pixels[(c+X(5))*4+1])/2-pixels[c*4+1]
      }
      if(score>high){high=score;center=base}
     }
     const top=Math.max(a,Math.round(mid-X(14))),end=Math.min(b,Math.round(mid+X(14)))
     let dates
     for(const threshold of [178,167,155,187,139]){
      for(let y=top;y<end;y++){
       const px=center-(y-mid)*.36
       for(let x=X(108);x<X(240);x++){
        const idx=y*w+x
        ink[idx]=Math.abs(x-px)>scale*2.7&&pixels[idx*4+1]<threshold?1:0
       }
      }
      dates=chars(top,end,108,240).filter(([l,r])=>r-l>=X(5))
      if(dates.length===4&&dates.every(([l,r])=>r-l<X(26)))break
     }
     if(dates.length!==4)throw Error('Дата')
     stamp=dates.map(bounds=>readDigit(bounds,top,end)).join('')
    }
    if(!validStamp(stamp))throw Error('Дата')
    partial.date=asDate(stamp)
   }catch{uncertain=true}
   // The Android card has a wider date column. Use the complete
   // HH:MM - HH:MM run, stopping before the coloured department tag.
   let found
   for(const [y,Y] of lines(a,b,267,680)){
    const cs=chars(y,Y,267,680)
    if(cs.length>11&&cs[11][0]-cs[10][1]>=X(12))cs.length=11
    if(cs.length!==11||cs[2][1]-cs[2][0]>X(9)||cs[8][1]-cs[8][0]>X(9))continue
    let vals=[0,1,3,4,6,7,9,10].map(i=>readDigit(cs[i],y,Y)).join('')
    found={start:vals.slice(0,2)+':'+vals.slice(2,4),end:vals.slice(4,6)+':'+vals.slice(6),y,Y};break
   }
   if(!found||![found.start,found.end].every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)))throw Error('Интервал')
   Object.assign(partial,{start:found.start,end:found.end})
   const s=partial
   const clock=x=>Number(x.slice(0,2))*60+Number(x.slice(3))
   const length=(clock(s.end)-clock(s.start)+1440)%1440
   const worked=lines(found.Y,b,500,790,blue)[0]
   if(worked){
    s.status='worked'
    s.paidMinutes=workedMinutes(...worked,length)
   }else{
    if(found.y-a>X(80)||b-found.Y<X(70))throw Error('Не видно всей смены')
    Object.assign(s,{status:'planned',breakMinutes:10})
   }
   if(!length||length>840||s.paidMinutes>length||length-s.paidMinutes>90)uncertain=true
   if(!s.date)throw Error('Дата')
   shifts.push({...s,check:uncertain,top:a,bottom:b})
  }catch(e){
   // A bad date or clock should not force retyping a readable duration.
   if(!partial.start){
    const paidLine=lines(a,b,500,790,blue)[0]
    if(paidLine){
     partial.status='worked'
     try{partial.paidMinutes=workedMinutes(...paidLine)}catch{ /* Leave blank for review. */ }
    }
   }
   rejected.push({reason:e.message,partial,top:a,bottom:b})
  }
 }
 return {shifts,rejected}
}
if(typeof module!=='undefined')module.exports=readStaff
