(function(root){
'use strict';

const lineHeading=/^(初[六九]|[六九][二三四五]|上[六九]|用[九六])\s*[：:；;，,]\s*(\S.*)$/u;
const classicHeading=/^《(?:彖传|象传|大象|小象|文言传|文言|说卦传|序卦传)》\s*[曰日:]?/u;
const markers=/^(?:[【[［〔]\s*([占例])\s*[】\]］〕])\s*[|｜]?\s*/u;
const topicHeading=/^(?:[○〇◎●◯•·Oo0|｜丨1l]\s*)*(问[\u3400-\u9fff]{1,7})\s*[：:；;]\s*/u;
const asideHeading=/^(?:[（(【［]\s*(?:附言|附录|按语|编者按)\s*[）)】］]|按[：:])/u;
const noteHeading=/^[【\[［]\s*\d{1,3}\s*[】\]］]/u;
const footer=/^(?:[高髙][岛島]易[断斷斬](?:\s*\d+)?(?:\s*[占佔][断斷]破[解觧])?|[占佔][断斷]破[解觧])$/u;
const sentenceEnd=/[。！？][”’」』）》）]*$/u;
const caption=/^(?:[▲△A4]\s*)?(?:甲骨文|金文|篆书|小篆|古文)\s*[“「《]?[\u3400-\u9fff]{1,4}[”」》]?[字]?$/u;
const checkedCorrections={
  65:[['六四：需于血，出自穴［331','六四：需于血，出自穴［33］。'],['［331 穴：','［33］ 穴：']],
  202:[['初九：有厉，利己［121］','初九：有厉，利己［121］。'],['|121］ 已：注','［121］ 己：jǐ']],
  273:[['睽【1751：','睽［175］：'],['《彖传》日；','《彖传》曰：'],['《彖传》日“亨','《彖传》曰“亨'],['屈已','屈己'],['帷《睽》','惟《睽》']],
  276:[['见舆曳〔170，其牛掣【17，其人天且劓【178。','见舆曳［176］，其牛掣［177］，其人天且劓［178］。']],
  278:[['载鬼〔1191一车','载鬼［179］一车']],
  375:[['初九：归妹以娣［231。','初九：归妹以娣［221］。'],['《大象》日：','《大象》曰：'],['《象传》日：','《象传》曰：'],['地磐有动','地盘有动'],['问菅商','问营商'],['防之于末然','防之于未然'],['先生精羲《易》','先生精义《易》']],
  376:[['问日：主公好《易》乎？余日：然。潮花曰：抽生','问曰：主公好《易》乎？余曰：然。潮花曰：抽生']],
  378:[['其君之袂［222，不如','其君之袂［222］，不如'],['女承筐［2231，无实，士封【224］ 羊','女承筐［223］，无实，士刲［224］羊']],
};
const labelVariants={问菅商:'问营商',问管商:'问营商',问时連:'问时运'};

function pageRows(pages){
 return pages.flatMap(([page,text])=>{
  const corrected=(checkedCorrections[page]||[]).reduce((value,[before,after])=>value.replaceAll(before,after),text);
  const rows=corrected.split(/\r?\n/).map(row=>row.trim());
  return rows.flatMap((text,i)=>{
   if(footer.test(text))return [];
   if(/^\d{1,3}$/.test(text)&&Number(text)===page&&(footer.test(rows[i-1]||'')||footer.test(rows[i+1]||'')))return [];
   if(/^[○〇◎●◯•·Oo|｜丨'‘’“”()（）\s]+$/u.test(text))return [];
   return [{page,text}];
  });
 });
}

function joinText(lines){
 return lines.map((row,i)=>{
  if(!i)return row;
  const previous=lines[i-1];
  return (/[A-Za-z0-9]$/.test(previous)&&/^[A-Za-z0-9]/.test(row)?' ':'')+row;
 }).join('');
}

function findLine(rows,start,end,name){
 const candidates=[];
 for(let i=start;i<end;i++){
  const match=rows[i].text.match(lineHeading);
  if(match?.[1]===name){
   const quote=rows.slice(i+1,i+5).some(r=>/^《(?:象传|小象|象|彖传)》/u.test(r.text));
   const strong=quote&&!/^[，,]/u.test(rows[i].text.slice(name.length).trim());
   candidates.push({index:i,quote,strong});
  }
 }
 return candidates.find(candidate=>candidate.strong)?.index
     ??candidates.find(candidate=>candidate.quote)?.index??candidates[0]?.index??-1;
}

function formatChapter(pages,names,shortName=''){
 const rows=pageRows(pages);
 if(!rows.length)return [];
 const anchors=Array(names.length).fill(-1);
 let boundary=rows.length;
 // Search in reverse order to avoid mistaking a late recap for a line heading.
 for(let i=names.length-1;i>=0;i--){
  const index=findLine(rows,0,boundary,names[i]);
  if(index!==-1){anchors[i]=index;boundary=index;}
 }
 const starts=new Map(anchors.flatMap((value,i)=>value<0?[]:[[value,i+1]]));
 const firstLine=Math.min(rows.length,...starts.keys());
 const chapters=[{title:'卦辞与总论',position:0,blocks:[]}];
 let section=chapters[0], block=null, mode='prose', note=null;
 function add(kind,row,label='',text=row.text){
  block={kind,label,start:row.page,end:row.page,lines:text?[text]:[]};
  section.blocks.push(block);
 }
 function append(row){
  block.lines.push(row.text);
  block.end=row.page;
 }
 for(const [i,row] of rows.entries()){
  if(note&&note.start!==row.page)note=null;
  if(!row.text){block=null;continue;}
  const line=row.text.match(lineHeading);
  if(starts.has(i)){
   section={title:line[1],position:starts.get(i),blocks:[]};chapters.push(section);
   add('statement',row,'爻辞',line[2]);mode='prose';continue;
  }
  if(i>firstLine&&line&&line[1].startsWith('用')&&classicHeading.test(rows[i+1]?.text||'')){
   section={title:line[1],position:0,blocks:[]};chapters.push(section);
   add('statement',row,'爻辞',line[2]);mode='prose';continue;
  }
  if(i===0&&/^\d{1,2}\s*\S+$/u.test(row.text))continue;
  if(i<firstLine&&shortName&&row.text.startsWith(shortName)&&/^(?:\s*[［【[][^］】\]:：]{1,6}[］】\]]?)?\s*[：:]/u.test(row.text.slice(shortName.length))&&!section.blocks.some(b=>b.kind==='statement')){
   add('statement',row,'卦辞',row.text);mode='prose';continue;
  }
  if(caption.test(row.text)){
   section.notes??=[];section.notes.push({kind:'caption',label:'原书图注',start:row.page,end:row.page,text:row.text.replace(/^[▲△A4]\s*/u,'')});continue;
  }
  const marker=row.text.match(markers);
  const remainder=marker?row.text.slice(marker[0].length):row.text;
  const question=/^问[曰日][：:]/u.test(remainder)?null:remainder.match(topicHeading);
  if(marker?.[1]==='例'){mode='example';add('example',row,'占例',remainder);continue;}
  if(marker?.[1]==='占'||question){
   mode='topic';
   const title=question?.[1];
   add('topic',row,labelVariants[title]||title||'占断',question?remainder.slice(question[0].length):remainder);continue;
  }
  if(asideHeading.test(row.text)){mode='prose';add('aside',row);continue;}
  if(noteHeading.test(row.text)){
   section.notes??=[];
   note={kind:'note',label:'原书注',start:row.page,end:row.page,text:row.text};
   section.notes.push(note);continue;
  }
  if(note){note.text=joinText([note.text,row.text]);continue;}
  if(classicHeading.test(row.text)&&mode!=='example'){mode='prose';add('classic',row);continue;}
  if(!block){add(mode,row);continue;}
  const previous=block.lines.at(-1)||'';
  if((mode==='example'&&/^(?:断[曰日]|占[曰日]|后果|其后果)/u.test(row.text))
      ||((block.kind==='prose'||block.kind==='classic'||block.kind==='statement')&&sentenceEnd.test(previous))){
   add(mode,row);
  }else append(row);
 }
 return chapters.map(section=>({...section,blocks:section.blocks.map(({lines,...block})=>({...block,text:joinText(lines)})).filter(b=>b.text||b.label)}));
}

function asText(sections){
 return sections.map(section=>[`〔${section.title}〕`,...[...section.blocks,...(section.notes||[])].map(({label,text,start,end})=>{
  const pages=start===end?String(start):`${start}–${end}`;
  return `（书内 ${pages} 页）${label?`${label}：`:''}${text}`;
 })].join('\n')).join('\n\n');
}

const api={formatChapter,asText};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.YiDuanChapterLayout=api;
})(globalThis);
