(function(root){
'use strict';
const TRIGRAMS=[null,...[['乾','天','☰',7],['兑','泽','☱',3],['离','火','☲',5],['震','雷','☳',1],['巽','风','☴',6],['坎','水','☵',2],['艮','山','☶',4],['坤','地','☷',0]].map((t,i)=>({number:i+1,name:t[0],element:t[1],symbol:t[2],bits:t[3]}))];
const TABLE=[[1,10,13,25,44,6,33,12],[43,58,49,17,28,47,31,45],[14,38,30,21,50,64,56,35],[34,54,55,51,32,40,62,16],[9,61,37,42,57,59,53,20],[5,60,63,3,48,29,39,8],[26,41,22,27,18,4,52,23],[11,19,36,24,46,7,15,2]];
const NAMES='乾为天 坤为地 水雷屯 山水蒙 水天需 天水讼 地水师 水地比 风天小畜 天泽履 地天泰 天地否 天火同人 火天大有 地山谦 雷地豫 泽雷随 山风蛊 地泽临 风地观 火雷噬嗑 山火贲 山地剥 地雷复 天雷无妄 山天大畜 山雷颐 泽风大过 坎为水 离为火 泽山咸 雷风恒 天山遁 雷天大壮 火地晋 地火明夷 风火家人 火泽睽 水山蹇 雷水解 山泽损 风雷益 泽天夬 天风姤 泽地萃 地风升 泽水困 水风井 泽火革 火风鼎 震为雷 艮为山 风山渐 雷泽归妹 雷火丰 火山旅 巽为风 兑为泽 风水涣 水泽节 风泽中孚 雷山小过 水火既济 火水未济'.split(' ');
function parseCount(value){
 if(!['number','string'].includes(typeof value)||!/^\d+$/.test(String(value).trim()))throw Error('请输入这一只手实际抓到的整数签数。');
 const n=Number(value);if(!Number.isInteger(n)||n<1||n>48)throw Error('两手各抓一把，请输入 1–48 根；两手合计 49 根。');return n;
}
function remainder(n,mod){n=parseCount(n);if(mod!==8&&mod!==6)throw Error('除数应为8或6');return n%mod||mod;}
function handFor(gender,index){if(!['male','female'].includes(gender)||!Number.isInteger(index)||index<0||index>2)throw Error('求签者性别或步骤无效');return (gender==='male')===(index!==1)?'左':'右';}
function hexagram(upper,lower){const number=TABLE[upper-1][lower-1];return {number,name:NAMES[number-1],symbol:String.fromCodePoint(0x4dc0+number-1),upper,lower};}
function getHexagram(number){if(!Number.isInteger(number)||number<1||number>64)throw Error('卦序无效');for(let u=1;u<=8;u++)for(let l=1;l<=8;l++)if(TABLE[u-1][l-1]===number)return hexagram(u,l);}
function calculate(counts){
 if(!Array.isArray(counts)||counts.length!==3)throw Error('请依次完成三次签数输入。');
 const nums=counts.map(parseCount),upper=remainder(nums[0],8),lower=remainder(nums[1],8),moving=remainder(nums[2],6);
 const bits=TRIGRAMS[lower].bits|(TRIGRAMS[upper].bits<<3),changed=bits^(1<<(moving-1));
 const cu=TRIGRAMS.find(t=>t&&t.bits===(changed>>3)).number,cl=TRIGRAMS.find(t=>t&&t.bits===(changed&7)).number;
 const lines=Array.from({length:6},(_,i)=>(bits>>i)&1),changedLines=Array.from({length:6},(_,i)=>(changed>>i)&1);
 return {upper,lower,moving,base:hexagram(upper,lower),changed:hexagram(cu,cl),lines,changedLines,lineName:lineName(lines[moving-1],moving)};
}
function lineName(yang,index){const type=yang?'九':'六';return index===1?'初'+type:index===6?'上'+type:type+'一二三四五六'[index-1];}
function electronicCount(random=globalThis.crypto){
 const byte=new Uint8Array(1);
 do{random.getRandomValues(byte);}while(byte[0]>=240);
 return (byte[0]%48)+1;
}
function transformations(number){
 const base=getHexagram(number);
 return Array.from({length:6},(_,i)=>calculate([base.upper,base.lower,i+1]));
}
const ELECTRONIC_ODDS=Object.freeze({base:1/64,lineGivenBase:1/6,baseAndLine:1/(64*6)});
function validateRecord(r){
 if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||r.id.length>100||typeof r.date!=='string'||!/^\d{4}-\d\d-\d\dT/.test(r.date)||!Number.isFinite(Date.parse(r.date)))throw Error('记录编号或时间格式无效');
 if(typeof r.question!=='string'||!r.question.trim()||r.question.length>2000||!['male','female'].includes(r.gender))throw Error('问题或求签者信息无效');
 if(r.notes!=null&&(typeof r.notes!=='string'||r.notes.length>20000))throw Error('心得格式无效');
 const result=calculate(r.counts);
 let text=null;
 if(r.text!=null){if(typeof r.text!=='object'||Array.isArray(r.text))throw Error('卦文备份格式无效');text={};for(const key of ['edition','source','general','moving']){if(typeof r.text[key]!=='string'||r.text[key].length>150000)throw Error('卦文备份格式无效');text[key]=r.text[key];}}
 const record={id:r.id,date:r.date,question:r.question.trim(),gender:r.gender,counts:r.counts.map(parseCount),notes:r.notes||'',result,text};
 if(r.mode==='electronic')record.mode='electronic';
 return record;
}
const api={TRIGRAMS,NAMES,parseCount,remainder,handFor,hexagram,getHexagram,calculate,lineName,electronicCount,transformations,ELECTRONIC_ODDS,validateRecord};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.GaodaoCore=api;
})(globalThis);
