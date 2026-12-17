const {test}=require('node:test');
const assert=require('node:assert/strict');
const {copy}=require('../dist/clipboard.js');
test('a hosted page copies through the browser and needs no Python endpoint',async()=>{
 let copied='';
 const result=await copy('第29卦，初六动 → 第60卦。',{localServer:false},
  {navigator:{clipboard:{writeText:async text=>{copied=text;}}},fetch:async()=>{throw Error('A static site has no API');}});
 assert.equal(copied,'第29卦，初六动 → 第60卦。');
 assert.equal(result.destination,'browser');
});
test('a local server keeps verified Mac clipboard copying',async()=>{
 const result=await copy('学习安排',{localServer:true},{fetch:async(url,opts)=>{
  assert.equal(url,'/api/clipboard');assert.equal(JSON.parse(opts.body).text,'学习安排');
  return {ok:true,json:async()=>({copied:true,destination:'macOS-system'})};
 }});
 assert.equal(result.destination,'macOS-system');
});
test('clipboard denial and rejected native writes report failure',async()=>{
 await assert.rejects(copy('问题',{localServer:false},{navigator:{clipboard:{writeText:async()=>{throw Error('Permission denied');}}}}));
 await assert.rejects(copy('问题',{localServer:true},{fetch:async()=>({ok:false,json:async()=>({copied:false})})}));
});
