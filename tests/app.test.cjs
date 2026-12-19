const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
test('editing history notes synchronizes the matching draft and cannot overwrite newer notes',()=>{
 const memory=new Map(),nodes={};
 const node=key=>nodes[key]??={value:'',textContent:'',innerHTML:'',addEventListener(){},classList:{add(){},remove(){}}};
 const context={GaodaoCore:require('../dist/core.js'),GaodaoStorage:require('../dist/storage.js'),
  localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},
  document:{querySelector:node,querySelectorAll:()=>[],addEventListener(){}},
  crypto:require('node:crypto'),setTimeout(){},clearTimeout(){},window:{addEventListener(){}}};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/book.js'),'utf8'),context);
 const source=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8').replace("window.addEventListener('hashchange',route);route();",
  'globalThis.testAPI={setState:s=>state=s,setSelected:r=>selected=r,saveRecord,resultRecord,store};');
 vm.runInContext(source,context);
 const A=context.testAPI;
 A.setState({step:4,question:'测试',gender:'male',counts:[24,17,13],rawCounts:['24','17','13'],notes:'A',savedId:null,date:null});
 node('#notes').value='A';A.saveRecord();
 A.setSelected(A.store.load()[0]);node('#notes').value='B';A.saveRecord();A.setSelected(null);
 assert.equal(A.resultRecord().notes,'B');
 assert.equal(A.store.loadDraft().notes,'B');
 node('#notes').value=A.resultRecord().notes;A.saveRecord();
 assert.equal(A.store.load()[0].notes,'B');
});
test('a public checkout renders the chapter as selectable, escaped text without PDF requests',()=>{
 const node=()=>({textContent:'',value:'',innerHTML:'',addEventListener(){},classList:{add(){},remove(){}}});
 const context={GaodaoCore:require('../dist/core.js'),GaodaoStorage:require('../dist/storage.js'),YiDuanRuntime:{bookReady:false},YiDuanTranscript:{29:[[221,'问营商：示例 <script>']]},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},document:{querySelector:node,querySelectorAll:()=>[],addEventListener(){}},
  setTimeout(){},clearTimeout(){},window:{addEventListener(){}}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/book.js'),'utf8'),context);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/chapter-layout.js'),'utf8'),context);
 const source=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8').replace("window.addEventListener('hashchange',route);route();",'globalThis.reader=transcriptPanel;');
 vm.runInContext(source,context);
 const html=context.reader(context.GaodaoCore.getHexagram(29),'本卦');
 assert.ok(html.includes('书内第 221 页'));
 assert.ok(html.includes('<strong>问营商：</strong><p>示例 &lt;script&gt;</p>'));
 assert.ok(!html.includes('<img'));
 assert.ok(!html.includes('pdf/book.pdf#page='));
});
