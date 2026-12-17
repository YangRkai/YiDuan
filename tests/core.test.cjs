const { test } = require('node:test');
const assert = require('node:assert/strict');
let C = {}; try { C = require('../dist/core.js'); } catch {}
test('hands follow the person: male left/right/left, female right/left/right', () => {
 assert.equal(typeof C.handFor, 'function');
 assert.deepEqual([0,1,2].map(i=>C.handFor('male',i)), ['左','右','左']);
 assert.deepEqual([0,1,2].map(i=>C.handFor('female',i)), ['右','左','右']);
});
test('zero remainders resolve to Kun and the top line', () => {
 assert.equal(C.remainder(24,8),8); assert.equal(C.remainder(18,6),6);
 const r=C.calculate([24,16,18]); assert.equal(r.base.number,2); assert.equal(r.moving,6); assert.equal(r.changed.number,23);
});
test('first is upper, second lower: earth over heaven is Tai', () => {
 const r=C.calculate([24,17,13]); assert.equal(r.base.number,11);assert.equal(r.base.name,'地天泰');assert.equal(r.changed.number,46);
 assert.equal(C.calculate([17,24,13]).base.number,12);
});
test('change starts from the bottom and flips only the selected line', () => {
 assert.equal(C.calculate([17,17,13]).changed.number,44);
 assert.equal(C.calculate([17,17,18]).changed.number,43);
 for(let u=1;u<=8;u++) for(let l=1;l<=8;l++) for(let m=1;m<=6;m++) {
  const r=C.calculate([u+8,l+8,m+6]);
  assert.equal(r.lines.length,6);assert.equal(r.changedLines.length,6);
  assert.deepEqual(r.lines.map((v,i)=>v!==r.changedLines[i]?i+1:null).filter(Boolean),[m]);
 }
});
test('all 64 combinations have a unique King Wen number', () => {
 const ids=new Set(); for(let u=1;u<=8;u++)for(let l=1;l<=8;l++)ids.add(C.calculate([u+8,l+8,13]).base.number);
 assert.equal(ids.size,64);assert.ok([...ids].every(n=>n>=1&&n<=64));
});
test('blank, decimal, exponential, zero and out-of-range counts are rejected', () => {
 for(const v of ['',null,undefined,'1.5',1.5,'1e1',0,49,50,-1,'abc',true]) assert.throws(()=>C.parseCount(v));
 assert.equal(C.parseCount(' 24 '),24); assert.equal(C.parseCount(1),1);assert.equal(C.parseCount(48),48);
 assert.throws(()=>C.calculate([24,24]));assert.throws(()=>C.handFor('other',0));
});
test('record validation recomputes results and rejects malformed backup records', () => {
 const record={id:'a',date:'2026-10-09T07:00:00.000Z',question:'这个月的学习安排',gender:'female',counts:[24,17,13],notes:'记下感想',result:{base:{number:64}}};
 const normalized=C.validateRecord(record); assert.equal(normalized.result.base.number,11);
 for (const v of [{...record,counts:[24,49,13]},{...record,gender:'unknown'},{...record,question:''},{...record,date:'bad'},null])assert.throws(()=>C.validateRecord(v));
});
