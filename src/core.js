'use strict'
const Hours=(()=>{
 const clock=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?60*Number(s.slice(0,2))+Number(s.slice(3)):NaN
 const interval=(a,b)=>(clock(b)-clock(a)+1440)%1440
 // Accept clock notation, a compact phone keypad entry or a copied GIR label.
 function duration(value){
  const text=value.trim().toLowerCase()
  const match=text.match(/^(\d{1,2})\s*(?::|godz\.?|h|год|ч)\s*(\d{1,2})\s*(?:min|хв|мин)?$/u)
   ||text.match(/^(\d{1,2})(\d{2})$/)
  if(!match||+match[1]>23||+match[2]>59)return NaN
  const n=Number(match[1])*60+Number(match[2])
  return n>0?n:NaN
 }
 function minutes(s){
  if(s.status==='worked')return Number.isInteger(s.paidMinutes)&&s.paidMinutes>0&&s.paidMinutes<1440?s.paidMinutes:NaN
  const pause=s.breakMinutes??10,span=interval(s.start,s.end)
  return s.status==='planned'&&Number.isInteger(pause)&&pause>=0&&pause<span?span-pause:NaN
 }
 const validDay=s=>/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
 const valid=s=>validDay(s.date)&&Number.isFinite(minutes(s))
 const same=(a,b)=>a.status===b.status&&minutes(a)===minutes(b)&&a.start===b.start&&a.end===b.end
 function merge(rows,s){
  if(!valid(s))return 'invalid'
  const old=rows.get(s.date)
  if(old){
   if(same(old,s)||old.status==='worked'&&s.status==='planned')return 'skip'
   if(old.status===s.status)return 'conflict'
  }
  rows.set(s.date,s)
  return old?'replace':'add'
 }
 function sum(list){
  let worked=0,planned=0,breaks=0,n=0
  for(const s of list){
   if(!valid(s))throw Error('invalid')
   if(s.status==='worked'){worked+=minutes(s);n++}
   else{planned+=minutes(s);breaks+=s.breakMinutes??10}
  }
  return {worked,planned,breaks,done:n,count:list.length,total:worked+planned}
 }
 return {duration,interval,minutes,valid,merge,sum}
})()
if(typeof module!=='undefined')module.exports=Hours
