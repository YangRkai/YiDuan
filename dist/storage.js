(function(root){
'use strict';
const C=root.GaodaoCore||(typeof require==='function'?require('./core.js'):null);
const RECORDS='gaodao.records.v1',DRAFT='gaodao.draft.v1',RECOVERY='gaodao.corrupt-records.v1';
function createStore(storage){
 function load(){
  const raw=storage.getItem(RECORDS);if(!raw)return [];
  try{const data=JSON.parse(raw);if(!Array.isArray(data))throw Error();return data.map(C.validateRecord);}catch{const error=Error('本地记录格式损坏，已保留原数据。请先导出原始数据，再导入备份恢复。');error.code='CORRUPT_RECORDS';throw error;}
 }
 function write(records){try{storage.setItem(RECORDS,JSON.stringify(records));}catch{throw Error('保存失败：浏览器存储不可用或空间不足。请导出记录备份后再试。');}}
 function save(record){const valid=C.validateRecord(record),rs=load(),idx=rs.findIndex(r=>r.id===valid.id);if(idx>=0)rs[idx]=valid;else rs.unshift(valid);write(rs);return valid;}
 function remove(id){write(load().filter(r=>r.id!==id));}
 function exportJSON(){return JSON.stringify({app:'高岛易断求签记录器',version:1,exported:new Date().toISOString(),records:load()},null,2);}
 function importJSON(raw,{recoverCorrupt=false}={}){
  if(typeof raw!=='string'||raw.length>25*1024*1024)throw Error('备份文件过大，最多支持25MB。');
  let data;try{data=JSON.parse(raw);}catch{throw Error('这不是有效的JSON备份文件。');}
  if(!data||data.version!==1||!Array.isArray(data.records)||data.records.length>2000)throw Error('请选择本程序导出的记录备份，单次最多2000条。');
  const incoming=data.records.map(C.validateRecord);let rs;
  try{rs=load();}catch(e){
   if(e.code!=='CORRUPT_RECORDS'||!recoverCorrupt)throw e;
   try{const backups=JSON.parse(storage.getItem(RECOVERY)||'[]');if(!Array.isArray(backups))throw Error();backups.push({date:new Date().toISOString(),raw:storage.getItem(RECORDS)});storage.setItem(RECOVERY,JSON.stringify(backups));}
   catch{throw Error('无法保留损坏的原始数据，恢复已停止。请先导出原始数据并检查浏览器存储空间。');}
   rs=[];
  }
  const ids=new Set(rs.map(r=>r.id));let count=0;
  for(const r of incoming){if(!ids.has(r.id)){rs.push(r);ids.add(r.id);count++;}}
  rs.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));write(rs);return count;
 }
 function saveDraft(d){try{storage.setItem(DRAFT,JSON.stringify(d));}catch{throw Error('草稿保存失败，当前输入仍保留在页面中。');}}
 function loadDraft(){const raw=storage.getItem(DRAFT);if(!raw)return null;try{const d=JSON.parse(raw);if(!d||![0,1,2,3,4].includes(d.step)||!['male','female'].includes(d.gender)||typeof d.question!=='string'||d.question.length>2000||!Array.isArray(d.counts)||d.counts.length!==3||d.counts.some(n=>n!==null&&C.parseCount(n)!==n))throw Error();return d;}catch{throw Error('草稿格式无效。可点击“重新开始”清除草稿。');}}
 function clearDraft(){storage.removeItem(DRAFT);}
 function recoveryRaw(){try{return storage.getItem(RECOVERY)||'';}catch{return '';}}
 return {load,save,remove,exportJSON,importJSON,saveDraft,loadDraft,clearDraft,raw:()=>storage.getItem(RECORDS)||'[]',recoveryRaw};
}
const api={createStore};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.GaodaoStorage=api;
})(globalThis);
