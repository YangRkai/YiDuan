const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const core=require('../dist/core');
const {formatChapter,asText}=require('../dist/chapter-layout');

const dist=path.join(__dirname,'../dist');
for(const file of fs.readdirSync(dist).filter(name=>/^transcript-\d{2}\.js$/.test(name)))require(path.join(dist,file));

function layout(number){
 const hex=core.getHexagram(number);
 return formatChapter(globalThis.YiDuanTranscript[number],core.transformations(number).map(row=>row.lineName),hex.name.slice(2));
}

test('all 64 chapters have six ordered lines and retain printed-page provenance',()=>{
 let pages=0;
 for(let number=1;number<=64;number++){
  const source=globalThis.YiDuanTranscript[number];
  const sections=layout(number);
  pages+=source.length;
  assert.deepEqual(sections.filter(section=>section.position).map(section=>section.position),[1,2,3,4,5,6],String(number));
  for(const section of sections)for(const block of [...section.blocks,...(section.notes||[])]){
   assert.ok(block.start>=source[0][0]&&block.end<=source.at(-1)[0]&&block.start<=block.end);
  }
 }
 assert.equal(pages,410);
});

test('Gui Mei and Kui separate headings, topic bullets, footnotes and illustrations reviewed against the scan',()=>{
 const [general,first,second]=layout(54);
 assert.ok(general.blocks.some(block=>block.kind==='topic'&&block.label==='问六甲'&&block.text==='生女。'));
 assert.ok(first.blocks.some(block=>block.kind==='statement'&&block.text==='归妹以娣［221］。跛能履，征吉。'));
 assert.ok(first.blocks.some(block=>block.kind==='topic'&&block.label==='问营商'));
 assert.ok(!second.blocks.some(block=>block.label==='问日'));
 assert.ok(second.blocks.some(block=>block.kind==='example'&&block.text.includes('问曰：主公好《易》乎？')));
 assert.match(asText([second]),/潮花曰：抽生欲卜生命/);
 const [kui]=layout(38);
 assert.ok(kui.blocks.some(block=>block.label==='卦辞'&&block.text==='睽［175］：小事吉。'));
 assert.ok(kui.notes.some(note=>note.label==='原书图注'&&note.text==='金文睽'));
 assert.ok(kui.blocks.every(block=>!block.text.includes('A金文睽')));
 assert.match(asText([kui]),/原书图注：金文睽/);
});
