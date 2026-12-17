const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../dist/book.js');
let P={};try{P=require('../dist/prompt.js');}catch{}
const book=globalThis.GaodaoBook;
test('AI prompt carries the question, real hand counts, Tai first-line change and original PDF references',()=>{
 assert.equal(typeof P.build,'function');
 const text=P.build({question:'接下来三个月如何安排学习？',gender:'female',counts:[24,17,13],notes:'先落实基础课程'},book);
 assert.ok(text.includes('接下来三个月如何安排学习？'));
 assert.match(text,/第一次：右手 24 根.*余 0.*按 8.*上卦.*坤/);
 assert.match(text,/第二次：左手 17 根.*下卦.*乾/);
 assert.match(text,/第三次：右手 13 根.*第 1 爻.*初九/);
 assert.match(text,/本卦：第 11 卦，地天泰/);
 assert.match(text,/动爻：初九.*第 1 爻.*阳变阴/);
 assert.match(text,/下卦.*第 1 爻.*乾.*巽/);
 assert.match(text,/变卦：第 46 卦，地风升/);
 assert.ok(text.includes('PDF 第 103–109 页'));
 assert.ok(text.includes('PDF 第 328–333 页'));
 assert.ok(text.includes('先落实基础课程'));
});
test('top-line zero remainder changes the upper trigram, including a yin-to-yang change',()=>{
 assert.equal(typeof P.build,'function');
 const yang=P.build({question:'求问',gender:'male',counts:[17,17,18]},book);
 assert.match(yang,/第三次：左手 18 根.*余 0.*按 6.*第 6 爻.*上九/);
 assert.match(yang,/动爻：上九.*阳变阴/);
 assert.match(yang,/上卦.*第 3 爻.*乾.*兑/);
 assert.match(yang,/变卦：第 43 卦，泽天夬/);
 const yin=P.build({question:'求问',gender:'male',counts:[24,24,18]},book);
 assert.match(yin,/动爻：上六.*阴变阳/);
 assert.match(yin,/变卦：第 23 卦，山地剥/);
});
test('incomplete divination cannot produce an AI interpretation prompt',()=>{
 assert.equal(typeof P.build,'function');
 assert.throws(()=>P.build({question:'求问',gender:'male',counts:[24,17,null]},book));
 assert.throws(()=>P.build({question:' ',gender:'male',counts:[24,17,13]},book));
});
test('a complete PDF bundle prompt directs the AI to the included original pages',()=>{
 const text=P.build({question:'求问',gender:'male',counts:[22,21,26]},book,{includePages:true});
 assert.ok(text.includes('本资料包已附'));
 assert.ok(text.includes('水风井'));
 assert.ok(text.includes('水山蹇'));
 assert.ok(!text.includes('若我未附原书'));
 assert.ok(!text.includes('一并提供的原书PDF'));
});
