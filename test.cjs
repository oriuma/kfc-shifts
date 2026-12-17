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
