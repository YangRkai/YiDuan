const {test}=require('node:test');const assert=require('node:assert/strict');let S={};try{S=require('../dist/storage.js')}catch{}
const sample=(id='one')=>({id,date:'2026-10-09T07:00:00.000Z',gender:'male',question:'这个月的学习安排',counts:[24,17,13],notes:''});
function memory(){const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('records survive reload; updating notes keeps the original counts',()=>{
 const m=memory();const s=S.createStore(m);s.save(sample());s.save({...sample(),notes:'后续心得'});
 const records=S.createStore(m).load();assert.equal(records.length,1);assert.equal(records[0].notes,'后续心得');assert.deepEqual(records[0].counts,[24,17,13]);
});
test('invalid backup leaves existing records untouched; valid import merges without duplicate IDs',()=>{
 const s=S.createStore(memory());s.save(sample());assert.throws(()=>s.importJSON('{"version":1,"records":[{}]}'));assert.equal(s.load().length,1);
 assert.equal(s.importJSON(JSON.stringify({version:1,records:[sample(),sample('two')]})),1);assert.equal(s.load().length,2);
 const exported=JSON.parse(s.exportJSON());assert.equal(exported.records.length,2);assert.equal(exported.version,1);
});
test('quota and corrupt storage report errors, never fake a successful save or replace data',()=>{
 const s=S.createStore({getItem:()=>null,setItem:()=>{throw Error('quota')},removeItem:()=>{}});assert.throws(()=>s.save(sample()),/保存/);
 const bad=S.createStore({getItem:()=>'{broken',setItem:()=>{throw Error('must not overwrite')},removeItem:()=>{}});assert.throws(()=>bad.load(),/损坏/);
});
test('deleting a chosen record leaves other records; draft resumes and clears',()=>{
 const s=S.createStore(memory());s.save(sample());s.save(sample('two'));s.remove('one');assert.deepEqual(s.load().map(r=>r.id),['two']);
 const d={step:2,question:'求问',gender:'female',counts:[24,null,null],notes:''};s.saveDraft(d);assert.deepEqual(s.loadDraft(),d);s.clearDraft();assert.equal(s.loadDraft(),null);
});
test('explicit backup recovery preserves corrupt raw data and validates before replacement',()=>{
 const m=memory(),s=S.createStore(m);m.setItem('gaodao.records.v1','{broken');
 const valid=JSON.stringify({version:1,records:[sample()]});
 assert.throws(()=>s.importJSON(valid),e=>e.code==='CORRUPT_RECORDS');
 assert.equal(m.getItem('gaodao.records.v1'),'{broken');
 assert.throws(()=>s.importJSON('{"version":1,"records":[{}]}',{recoverCorrupt:true}));
 assert.equal(m.getItem('gaodao.records.v1'),'{broken');
 assert.equal(s.importJSON(valid,{recoverCorrupt:true}),1);
 assert.equal(s.load()[0].id,'one');
 assert.equal(JSON.parse(s.recoveryRaw())[0].raw,'{broken');
});
