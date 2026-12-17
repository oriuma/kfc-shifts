const assert=require('node:assert/strict'),Hours=require('./src/core.js')
const actual={status:'worked',paidMinutes:408,date:'2027-01-15',start:'08:00',end:'15:00'}
const plan={status:'planned',date:'2027-01-15',start:'08:00',end:'15:00'}
assert.equal(Hours.minutes(actual),408)
assert.equal(Hours.minutes(plan),410)
assert.equal(Hours.minutes({...plan,start:'21:00',end:'02:00'}),290)
assert.equal(Hours.minutes({...plan,breakMinutes:0}),420)
assert(!Hours.valid({...plan,end:plan.start}))
assert(!Hours.valid({...actual,date:'2027-02-29'}))
const shifts=new Map()
assert.equal(Hours.merge(shifts,plan),'add')
assert.equal(Hours.merge(shifts,actual),'replace')
assert.equal(Hours.merge(shifts,actual),'skip')
assert.equal(Hours.merge(shifts,plan),'skip')
assert.equal(Hours.merge(shifts,{...actual,paidMinutes:410}),'conflict')
assert.equal(Hours.merge(shifts,{...plan,date:'2027-01-16'}),'add')
assert.deepEqual(Hours.sum([...shifts.values()]),{worked:408,planned:410,breaks:10,done:1,count:2,total:818})

// Exercise the standalone scripts together, with lightweight DOM stubs for each locale.
const vm=require('node:vm'),fs=require('node:fs')
const page=fs.readFileSync(__dirname+'/dist/index.html','utf8')
for(const language of ['ru','uk','pl','en']){
 const listeners={},nodes={}
 const document={
  documentElement:{},
  addEventListener:(event,fn)=>listeners[event]=fn,
  getElementById:id=>nodes[id]??={addEventListener(){},close(){}}
 }
 const ctx=vm.createContext({document,window:{addEventListener(){}},navigator:{language}})
 for(const [,script] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx)
 assert.equal((nodes.stage.innerHTML.match(/data-action="language:/g)||[]).length,4)
 listeners.click({target:{closest:()=>({isConnected:true,dataset:{action:'language:'+language}})}})
 assert.match(nodes.stage.innerHTML,/data-action="pick"/)
 assert.equal(document.documentElement.lang,language)
 vm.runInContext("rows.set('2027-01-15',{date:'2027-01-15',status:'worked',paidMinutes:408});view='results';render()",ctx)
 assert.match(nodes.stage.innerHTML,/data-action="edit:2027-01-15"/)
 assert(!nodes.stage.innerHTML.includes('undefined'))
}

for(const v of ['7:05','705','07:05','7 godz 5 min','7 h 05 min','7 год 5 хв','7 ч 05 мин'])assert.equal(Hours.duration(v),425)
for(const v of ['','24:00','0:00','7:65','760','7.5','-1:00'])assert(Number.isNaN(Hours.duration(v)))

// Synthetic cards exercise the Polish layout without storing any employee images.
const glyphs=require('./src/glyphs.js'),readStaff=require('./src/scan.js')
function card(worked,hideClock=false){
 const width=1179,height=400,data=new Uint8ClampedArray(width*height*4).fill(255)
 function block(x,y,w,h,blue=false){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   const k=(j*width+i)*4
   data[k]=blue?0:80;data[k+1]=blue?155:89;data[k+2]=blue?215:110
  }
 }
 function number(s,x,y,bold=false){
  for(const d of s){
   const mask=glyphs[Number(bold)+d]
   for(let j=0;j<20;j++)for(let i=0;i<14;i++){
    if(mask[j]&(1<<(13-i)))block(x+(d==='1'?1:2)*i,y+2*j,d==='1'?1:2,2,bold)
   }
   x+=33
  }
 }
 block(52,10,19,worked?320:185,true)
 block(155,50,59,25,true)
 number('23',116,100);block(181,135,5,5);number('08',192,100)
 const y=worked?93:37
 if(!hideClock){
  for(const pos of [302,497]){
   number(pos===302?'08':'16',pos,y)
   block(pos+66,y+10,5,5);block(pos+66,y+26,5,5)
   number('00',pos+76,y)
  }
  block(460,y+20,15,4)
 }
 if(worked){
  number('7',583,157,true);block(628,157,110,38,true)
  number('44',756,157,true);block(836,157,73,38,true)
 }
 return readStaff({width,height,data},2028)
}
const sample=card(true)
assert.equal(sample.shifts[0]?.paidMinutes,464)
assert.equal(sample.shifts[0]?.date,'2028-08-23')
assert.equal(sample.shifts[0]?.end,'16:00')
assert.equal(Hours.minutes(card(false).shifts[0]),470)
assert.equal(card(true,true).rejected[0]?.partial.paidMinutes,464)
