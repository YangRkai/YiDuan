const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync('dist/book.js','utf8'),context);const B=context.GaodaoBook;
test('all 64 chapters refer to valid ranges in the supplied 441-page PDF',()=>{
 assert.equal(Object.keys(B.ranges).length,64);
 for(let n=1;n<=64;n++){const r=B.ranges[n];assert.equal(r.start,r.printedStart+2);assert.equal(r.end,r.printedEnd+2);assert.ok(r.start<=r.end);assert.ok(r.end<=441);if(n>1)assert.ok(B.ranges[n-1].end<r.start);}
});
test('hand-checked Qian, Tai, Guaimei and Weiji page ranges match the original contents',()=>{
 assert.equal(B.ranges[1].start,30);assert.equal(B.ranges[1].end,37);
 assert.equal(B.ranges[11].start,103);assert.equal(B.ranges[11].end,109);
 assert.equal(B.ranges[54].start,376);assert.equal(B.ranges[54].end,381);
 assert.equal(B.ranges[64].start,435);assert.equal(B.ranges[64].end,440);
 assert.equal(B.ranges[30].end,234);assert.equal(B.ranges[31].start,236);
});
