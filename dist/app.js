(function(){
'use strict';
const C=GaodaoCore,B=GaodaoBook,$=s=>document.querySelector(s);
const localServer=globalThis.YiDuanRuntime?.localServer===true;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fresh=()=>({step:0,mode:'manual',question:'',gender:'male',counts:[null,null,null],rawCounts:['','',''],notes:'',savedId:null,date:null});
let state=fresh(),view='draw',selected=null,librarySelected=null,search='',records=[],storageError='',toastTimer;
let shakenRound=null;
let store;
try{store=GaodaoStorage.createStore(localStorage);records=store.load();const draft=store.loadDraft();if(draft)state={...fresh(),...draft,rawCounts:draft.rawCounts||draft.counts.map(n=>n===null?'':String(n))};}catch(e){storageError=e.message;}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),4500);}
function error(msg){const el=$('#form-error');if(el)el.textContent=msg;else toast(msg);}
function draft(){try{store.saveDraft(state);}catch(e){toast(e.message);}}
function refreshRecords(){try{records=store.load();storageError='';}catch(e){storageError=e.message;}$('#history-count').textContent=records.length||'';}
function dateText(value){return new Date(value).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});}
function intro(title,desc,label='求 签 手 记',actions=''){return `<div class="intro ${actions?'with-actions':''}"><div><div class="eyebrow">${label}</div><h1>${title}</h1><p class="subtitle">${desc}</p></div>${actions?`<div class="top-actions">${actions}</div>`:'<div class="intro-right"><span>静心 · 取数 · 成卦</span><span class="intro-symbol" aria-hidden="true">☰</span></div>'}</div>`;}
function warning(){const recovery=store&&store.recoveryRaw();return (storageError?`<div class="failure">${escape(storageError)} <button class="btn small" data-action="raw-backup">导出原始数据</button></div>`:'')+(recovery?`<div class="failure">此前损坏的原始数据已另行保留。<button class="btn small" data-action="recovery-backup">导出保留的原始数据</button></div>`:'');}
function castingMode(){return `<div class="field"><div class="form-label" id="mode-label">求签方式</div><div class="gender-group" role="radiogroup" aria-labelledby="mode-label"><label class="gender-choice"><input type="radio" name="mode" value="manual" ${state.mode==='electronic'?'':'checked'}><span><strong>手动取签</strong><small>用实体签，自己输入签数</small></span></label><label class="gender-choice"><input type="radio" name="mode" value="electronic" ${state.mode==='electronic'?'checked':''}><span><strong>摇签</strong><small>在网页上摇筒、揭签</small></span></label></div></div>`;}
function electronicPreparation(){return `<div class="instructions"><div class="instructions-title"><span class="small-icon">静</span>先收一收心</div><ol><li>把手放松，自然呼吸一两次。</li><li>在心里默念一遍刚写下的问题。</li><li>准备好再开始。三次各摇一签，依次取上卦、下卦和动爻。</li></ol></div><p class="hint">网页摇签由程序随机取数，仅作简化体验。如果你看重传统求签所说的灵验和仪式，建议用实体签手动取数。</p>`;}
function electronicRound(){
 const index=state.step-1,count=state.counts[index],revealed=count!==null;
 const shaken=shakenRound?.index===index,mod=index===2?6:8;
 const label=['上卦','下卦','动爻'][index];
 const result=revealed?C.remainder(count,mod):null;
 const action=revealed?'next-sign':shaken?'reveal-sign':'shake-sign';
 const button=revealed?(index===2?'查看本卦与变卦':'收签，进入下一轮'):shaken?'揭签':'轻摇签筒';
 const description=revealed?`${count} ÷ ${mod}，余 ${count%mod}${count%mod===0?`，按 ${mod} 计`:''} → ${index===2?`从下往上第 ${result} 爻`:C.TRIGRAMS[result].name+'卦'}`:shaken?'签已落定。准备好，再揭开这支签。':'在心里再默念一遍所问之事，准备好再摇。';
 const base=index===2?C.hexagram(C.remainder(state.counts[0],8),C.remainder(state.counts[1],8)):null;
 return `<section class="card"><div class="card-head"><div><h2>第 ${index+1} 次 · 取${label}</h2><p>所问之事 · ${escape(state.question)}</p></div><span class="pill">摇签</span></div><div class="card-body shake-stage" tabindex="-1">${base?`<p class="hint">前两签已得本卦 · 第 ${base.number} 卦 ${base.name}</p>`:''}<div class="sign-vessel ${shaken?'is-shaken':''}" aria-hidden="true">${revealed?count:'签'}</div><p role="status" class="shake-description">${revealed?`本次签数：${count}。`:''}${description}</p></div><div class="form-actions"><button type="button" class="text-btn" data-action="back">← 上一步</button><button type="button" class="btn primary" data-action="${action}">${button} <span aria-hidden="true">→</span></button></div></section>`;
}
function changeElectronicRound(action){
 if(view!=='draw'||state.mode!=='electronic'||state.step<1||state.step>3)return;
 const index=state.step-1;
 if(action==='shake-sign'&&state.counts[index]===null&&shakenRound?.index!==index){
  shakenRound={index,count:C.electronicCount()};
 }else if(action==='reveal-sign'&&state.counts[index]===null&&shakenRound?.index===index){
  const {count}=shakenRound;
  state.counts[index]=count;
  state.rawCounts[index]=String(count);
  shakenRound=null;
  draft();
 }else if(action==='next-sign'&&state.counts[index]!==null){
  state.step++;
  shakenRound=null;
  draft();
 }else return;
 render();
 const focus=$('.shake-stage')||$('#app h1');
 if(focus){focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
}
function steps(){const titles=['静心问事','第一次 · 取上卦','第二次 · 取下卦','第三次 · 取动爻','成卦 · 读原书'];return `<aside><div class="stepper" aria-label="求签进度">${titles.map((title,i)=>{
 const electronic=state.mode==='electronic';let desc=(electronic?['写下问题，自然呼吸','摇签取上卦，签数除以 8','摇签取下卦，签数除以 8','摇签取动爻，签数除以 6','本卦与变卦，对照卦文']:['备好 49 根签，心中有所问','第一次看的手，签数除以 8','换另一只手，签数除以 8','回到第一次的手，除以 6','本卦与变卦，对照原书'])[i];if(i>0&&i<4&&state.counts[i-1]!==null){const n=state.counts[i-1],v=C.remainder(n,i===3?6:8);desc=`${electronic?'摇签':C.handFor(state.gender,i-1)+'手'} ${n} 根 → ${i===3?`第 ${v} 爻`:C.TRIGRAMS[v].name+'卦'}`;}
 return `<div class="step ${i===state.step?'active':i<state.step?'done':''}" ${i===state.step?'aria-current="step"':''}><span class="dot">${i<state.step?'✓':String(i+1).padStart(2,'0')}</span><div><strong>${title}</strong><small>${desc}</small></div></div>`;
 }).join('')}</div><div class="side-note"><strong>一事一问，循序成卦。</strong>${state.mode==='electronic'?'<p>默念问题，摇筒、揭签。三次分别取上卦、下卦和动爻。</p>':'<p>取数以求签者本人为准。<br>男：左 → 右 → 左<br>女：右 → 左 → 右</p><p>签数由你实际抓取后输入，<br>每一轮都重新使用全部 49 根签。</p>'}</div></aside>`;}
function ritual(isPrep){return `<div class="instructions"><div class="instructions-title"><span class="small-icon">${isPrep?'静':'签'}</span>${isPrep?'先安其心，再问其事':'重新合拢 49 根签，重复抓签动作'}</div><ol><li>把 49 根签拿在手上，贴紧眉心。</li><li>心中默念这一次想问的问题。</li><li>深呼吸，吐完气至憋不住的瞬间，吸气并双手各抓一把。</li>${isPrep?'':'<li>数清本次指定的那只手，另一只手用于核对，总数应为 49。</li>'}</ol></div>`;}
function preparation(){const electronic=state.mode==='electronic';return `<form id="draw-form" class="card"><div class="card-head"><div><h2>静心，问一件事。</h2><p>先记下所问之事，再开始三次取签。</p></div><span class="pill">${electronic?'准备 · 摇签':'准备 · 49 根签'}</span></div><div class="card-body">${castingMode()}<div class="field"><label class="form-label" for="question">这次，你想问什么？</label><textarea id="question" class="textarea" maxlength="2000" placeholder="把问题写清楚。例如：接下来三个月，我该如何安排学习？" required>${escape(state.question)}</textarea><p class="hint">一个具体的问题，留作日后回看。</p></div>${electronic?electronicPreparation():`<div class="field"><div class="form-label" id="gender-label">求签者本人</div><div class="gender-group" role="radiogroup" aria-labelledby="gender-label"><label class="gender-choice"><input type="radio" name="gender" value="male" ${state.gender==='male'?'checked':''}><span><strong>男性 · 先看左手</strong><small>左手 → 右手 → 左手</small></span></label><label class="gender-choice"><input type="radio" name="gender" value="female" ${state.gender==='female'?'checked':''}><span><strong>女性 · 先看右手</strong><small>右手 → 左手 → 右手</small></span></label></div><p class="hint">以实际求签的人为标准，与所问的人或事情无关。</p></div>${ritual(true)}<label class="check"><input id="ready" type="checkbox" required><span>已备好 49 根签，所问之事和求签者已确认。</span></label>`}<p class="error" id="form-error" role="alert"></p></div><div class="form-actions"><small>过程中的输入会自动保存草稿</small><button class="btn primary" type="submit">${electronic?'开始摇签':'开始第一次取签'} <span>→</span></button></div></form>`;}
function round(){const i=state.step-1,hand=C.handFor(state.gender,i),mod=i===2?6:8,n=state.counts[i],titles=['第一次，取上卦。','第二次，取下卦。','第三次，取动爻。'];let preview='';if(i===2&&state.counts[0]&&state.counts[1]){const r=C.calculate([state.counts[0],state.counts[1],13]);preview=`<div class="base-preview"><span class="library-symbol">${r.base.symbol}</span><div><small>前两次已得本卦</small><strong>${r.base.name}</strong><p>上卦 ${C.TRIGRAMS[r.upper].name} · 下卦 ${C.TRIGRAMS[r.lower].name} · 等待确定动爻</p></div><button type="button" class="btn small" data-action="preview-base" data-number="${r.base.number}">查看卦文</button></div>`;}
return `<form id="draw-form" class="card"><div class="card-head"><div><h2>${titles[i]}</h2><p>${i===1?'这次换看另一只手。':i===2?'这次回到第一次看的那只手。':'先根据求签者本人，确定取数的手。'}</p></div><span class="round-mark">${hand}</span></div><div class="card-body"><div class="step-question">所问之事 · <strong>${escape(state.question)}</strong></div>${preview}${ritual(false)}<div class="count-section"><label class="form-label" for="count">请输入这次${hand}手的实际签数</label><div class="count-box"><input id="count" class="count-input" type="text" inputmode="numeric" pattern="[0-9]+" maxlength="2" autocomplete="off" value="${escape(state.rawCounts[i])}" aria-describedby="count-hint" required><span class="count-unit">根</span><div class="other-hand">另一只手应有<br><strong id="other-count">${n?49-n:'—'}</strong> 根</div></div><p id="count-hint" class="hint">两手各抓一把，输入 1–48 的整数；请核对两手合计 49 根。</p><div id="calculation" class="calculation" aria-live="polite"></div></div><label class="check"><input id="ready" type="checkbox" required><span>已重复上述动作，完成本次抓签并核对签数。</span></label><p class="error" id="form-error" role="alert"></p></div><div class="form-actions"><button type="button" class="text-btn" data-action="back">← 上一步</button><button type="submit" class="btn primary">${i===2?'查看本卦与变卦':'确认，进入下一次'} <span>→</span></button></div></form>`;}
function liveCount(){const el=$('#count');if(!el)return;const mod=state.step===3?6:8;try{const n=C.parseCount(el.value),raw=n%mod,v=C.remainder(n,mod);$('#other-count').textContent=49-n;$('#calculation').innerHTML=`<span>${n} ÷ ${mod}，余 ${raw}${raw===0?`，按 ${mod} 计`:''}</span><span>→</span><strong class="result">${mod===6?'从下向上第 '+v+' 爻':C.TRIGRAMS[v].symbol+' '+C.TRIGRAMS[v].name+'卦'}</strong>`;}catch{$('#other-count').textContent='—';$('#calculation').textContent=el.value?'请输入 1–48 根的整数签数。':'输入签数后，这里显示取数过程。';}}
function diagram(lines,moving){return `<div class="hex-drawing" aria-label="${lines.map(n=>n?'阳':'阴').join('，')}；由下往上，第${moving}爻变化">${lines.map((n,i)=>`<div class="hex-line ${n?'':'yin'} ${i+1===moving?'moving':''}"><span>${i+1}</span></div>`).join('')}</div>`;}
function resultRecord(){if(selected)return selected;return{...state,id:state.savedId||'',date:state.date,result:C.calculate(state.counts)};}
function resultSummary(r){return `<div class="result-summary"><div class="result-hex"><div><small>本卦 · 第 ${r.base.number} 卦</small><h2>${r.base.name}</h2></div><div class="mini-diagram">${diagram(r.lines,r.moving)}</div></div><div class="result-middle"><strong>${r.lineName}动</strong><span>第 ${r.moving} 爻，由下向上数</span><span class="hex-arrow">→</span></div><div class="result-hex"><div><small>变卦 · 第 ${r.changed.number} 卦</small><h2>${r.changed.name}</h2></div><div class="mini-diagram">${diagram(r.changedLines,r.moving)}</div></div></div>`;}
function topicList(topics){return `<dl class="reading-topics">${Object.entries(topics).map(([title,text])=>`<div><dt>${escape(title)}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>`;}
function textPanel(hex,role,moving){
 const entry=globalThis.YiDuanReading?.entries[hex.number];
 const head=`<div class="eyebrow">${role}</div><h3>${hex.symbol} 第 ${hex.number} 卦 · ${hex.name}</h3>`;
 if(!entry)return `<section class="card"><div class="card-body">${head}<p class="hint">这一卦的原书摘要尚未整理。</p></div></section>`;
 const lines=moving===undefined?Object.values(entry.lines):[entry.lines[moving]].filter(Boolean);
 return `<section class="card"><div class="card-body">${head}<blockquote>${escape(entry.statement)}</blockquote><p>${escape(entry.overview)}</p>${topicList(entry.topics)}<p class="hint">全卦摘要 · 书内 ${entry.pages} 页</p>${lines.map(line=>`<details class="reading-line" ${moving?'open':''}><summary>${escape(line.statement)}</summary><p>${escape(line.overview)}</p>${topicList(line.topics)}${line.example?`<p><strong>书中占例摘要</strong><br>${escape(line.example)}</p>`:''}<p class="hint">书内 ${line.pages} 页</p></details>`).join('')}${moving&&!lines.length?'<p class="hint">本次动爻的分类占断尚未整理。</p>':''}</div></section>`;
}
function transcriptBlocks(blocks){
 return blocks.map(({kind,label,text,start,end})=>{
  const pages=start===end?start:`${start}–${end}`;
  const page=`<small class="reading-page">书内第 ${pages} 页</small>`;
  const content=escape(text);
  const heading=label?`<strong>${escape(label)}${kind==='topic'?'：':''}</strong>`:'';
  return `<div class="transcript-block transcript-${kind}">${heading}<p>${content}</p>${page}</div>`;
 }).join('');
}
function transcriptPanel(hex,role,moving){
 const pages=globalThis.YiDuanTranscript?.[hex.number];
 const layout=globalThis.YiDuanChapterLayout;
 const sections=pages&&layout?.formatChapter(pages,C.transformations(hex.number).map(r=>r.lineName),hex.name.slice(2));
 const reading=sections?.map(({title,position,blocks,notes})=>{
  const active=moving===position;
  return `<details class="transcript-section${active?' active-line':''}" ${position===0||active?'open':''}><summary>${escape(title)}${active?' <span class="pill">本次动爻</span>':''}</summary><div class="transcript-section-body">${transcriptBlocks(blocks)}${notes?.length?`<details class="transcript-notes"><summary>原书注释与图注</summary>${transcriptBlocks(notes)}</details>`:''}</div></details>`;
 }).join('');
 return `<section class="card transcript-panel"><div class="card-body"><div class="eyebrow">${role}</div><h3>${hex.symbol} 第 ${hex.number} 卦 · ${hex.name}</h3>${reading?`<div class="transcript-scroll" role="region" aria-label="${hex.name}原书文字" tabindex="0">${reading}</div>`:'<p class="hint">此卦转录文字暂不可用。</p>'}</div></section>`;
}
function textComparison(result){
 return `<div class="reader-heading"><div><h3>本卦与变卦 · 原书文字</h3><p>${B.edition} · OCR 转录，段落保留书内页码。</p></div></div><div class="pdf-compare">${transcriptPanel(result.base,'本卦',result.moving)}${transcriptPanel(result.changed,'变卦')}</div>`;
}
function changeTable(number){
 const odds=C.ELECTRONIC_ODDS;
 const percent=(value,digits)=>`${(value*100).toFixed(digits)}%`;
 return `<section class="card change-card"><div class="card-body"><h2>六爻变卦表</h2><p class="hint">每一行只变一爻，从下往上数。网页摇签出现此本卦的概率是 ${percent(odds.base,4)}（1/64）。</p><div class="change-table-wrap"><table class="rule-table"><thead><tr><th scope="col">动爻</th><th scope="col">阴阳变化</th><th scope="col">变卦</th><th scope="col">已得本卦</th><th scope="col">从头摇签</th></tr></thead><tbody>${C.transformations(number).map(r=>`<tr><th scope="row">${r.lineName}</th><td>${r.lines[r.moving-1]?'阳 → 阴':'阴 → 阳'}</td><td><button type="button" class="text-btn" data-action="open-book" data-number="${r.changed.number}">${r.changed.number} · ${r.changed.name}</button></td><td>${percent(odds.lineGivenBase,2)}</td><td>${percent(odds.baseAndLine,4)}</td></tr>`).join('')}</tbody></table></div><p class="hint">已得本卦时，每爻动的概率是 1/6。从头摇签时，每个「本卦＋动爻」组合是 1/384。如果只看最终变卦、允许本卦不同，每个变卦单独出现的概率也是 1/64。以上概率只适用于网页摇签。</p></div></section>`;
}
function resultPage(){const rec=resultRecord(),r=rec.result,electronic=rec.mode==='electronic';const actions=selected?'<button class="btn small" data-action="history-back">← 返回记录</button>':`<button class="btn small" data-action="back">${electronic?'回看摇签':'修改签数'}</button><button class="btn small" data-action="new">新问一事 +</button>`;
return intro('本卦与变卦，合而观之。','并排读两卦的原书文字，朱色标出动爻。','成 卦 · 读 卦 文',actions+`<button class="btn small" data-action="ai-prompt">导出 AI 解读资料包 ↗</button>`)+`<div class="result-query"><span>所问之事</span><strong>${escape(rec.question)}</strong><small>${electronic?'摇签 · 程序随机取数':rec.gender==='male'?'男性 · 左→右→左':'女性 · 右→左→右'}${rec.date?' · '+dateText(rec.date):''}</small></div>${resultSummary(r)}<div class="number-strip">${rec.counts.map((n,i)=>{const m=i===2?6:8,v=C.remainder(n,m);return `<div><small>${['第一次 · 上卦','第二次 · 下卦','第三次 · 动爻'][i]}</small><span>${electronic?'签数':C.handFor(rec.gender,i)+'手'} <b>${n}</b> 根 ÷ ${m}，余 ${n%m}${n%m===0?'（按 '+m+' 计）':''} <em>→ ${i===2?r.lineName:C.TRIGRAMS[v].name}</em></span></div>`;}).join('')}</div>${textComparison(r)}<div class="card result-notes"><label class="form-label" for="notes">求签手记 <span class="optional">可选 · 记下当下的理解，或日后的应验</span></label><textarea id="notes" class="textarea" maxlength="20000" placeholder="读完两卦，记录你的理解与后续情况……">${escape(rec.notes)}</textarea><div class="actions-row"><span class="saved-status" id="saved-status">${selected||state.savedId?'已保存，可补充心得':'完成后保存本次问题、签数和卦象'}</span><div class="top-actions">${selected?'<button class="btn small danger" data-action="delete-record">删除记录</button>':''}<button class="btn primary" data-action="save">${selected||state.savedId?'保存心得':'保存本次求签'} <span>✓</span></button></div></div></div>`;}
function historyList(){const query=search.trim().toLowerCase();const filtered=records.filter(r=>[r.question,r.notes,r.result.base.name,r.result.changed.name,dateText(r.date),r.counts.join(' ')].join(' ').toLowerCase().includes(query));return filtered.length?filtered.map(r=>`<button class="card history-item" data-action="open-record" data-id="${escape(r.id)}"><span class="symbol">${r.result.base.symbol}</span><div><h3>${escape(r.question)}</h3><p class="meta">${dateText(r.date)} · ${r.mode==='electronic'?'摇签':r.gender==='male'?'手动 · 男性':'手动 · 女性'} · 签数 ${r.counts.join(' / ')}</p></div><div class="result-name">${r.result.base.name} <span>→</span> ${r.result.changed.name}<small>${r.result.lineName}动 · 查看卦文 ↗</small></div></button>`).join(''):`<div class="card empty"><div class="symbol">${query?'☷':'☰'}</div><h2>${query?'没有找到对应记录':'把每一次求问，留作手记。'}</h2><p>${query?'试试问题关键词、卦名或日期。':'完成三次实际抓签，保存签数与卦象，日后再回看。'}</p>${query?'':'<a href="#draw" class="btn primary">开始求签 →</a>'}</div>`;}
function historyPage(){return intro('问过的事，都有迹可循。',`共 ${records.length} 次求签记录，保存在当前浏览器中。`,'我 的 记 录')+warning()+`<div class="toolbar"><div class="search"><input id="history-search" placeholder="搜索问题、卦名、日期或心得" aria-label="搜索求签记录" value="${escape(search)}"></div><div class="toolbar-buttons"><button class="btn small" data-action="import">导入备份 ↓</button><button class="btn small" data-action="export">导出备份 ↑</button></div></div><div class="history-list" id="history-list">${historyList()}</div><p class="hint" style="margin-top:20px">清理浏览器数据会移除记录。导出 JSON 备份可恢复问题、签数、卦象及心得；卦文随程序提供。</p>`;}
function libraryGrid(){const q=search.trim();return C.NAMES.map((name,i)=>({name,number:i+1})).filter(h=>!q||h.name.includes(q)||String(h.number)===q).map(h=>{const p=B.ranges[h.number];return `<button class="card library-item" data-action="open-book" data-number="${h.number}"><span class="library-symbol">${String.fromCodePoint(0x4dc0+h.number-1)}</span><span><small>第 ${String(h.number).padStart(2,'0')} 卦 · PDF ${p.start}–${p.end}</small><strong>${h.name}</strong></span></button>`;}).join('')||'<p class="hint">没有找到这卦，请试试卦名或卦序。</p>';}
function libraryPage(){if(librarySelected){const h=C.getHexagram(librarySelected);return `<button class="back-link" data-action="library-back">← 返回六十四卦</button>`+intro(h.name,'查阅此卦的六种单爻变化、摇签概率与卦文。',`第 ${h.number} 卦`)+`${changeTable(h.number)}${globalThis.YiDuanReading?.entries[h.number]?`<div class="single-book">${textPanel(h,'卦文与占断')}</div>`:''}<div class="single-book">${transcriptPanel(h,'原书文字 · OCR 转录')}</div>`;}return intro('六十四卦，随手翻阅。','按卦名或卦序查看六种单爻变化、摇签概率及原书索引。','原 书 · 六 十 四 卦')+`<div class="toolbar"><div class="search"><input id="library-search" placeholder="搜索卦名或卦序，例如：乾、11" aria-label="搜索六十四卦" value="${escape(search)}"></div><span class="hint">${B.edition}</span></div><div id="library-grid" class="library-grid">${libraryGrid()}</div>`;}
function guidePage(){return intro('有序取签，有据读卦。','可用实体签手动取数，也可在网页上摇签。','求 签 说 明')+`<div class="guide-grid"><section class="card guide-card"><h2>一次求签，三次取数。</h2><ol><li><strong>准备问题与 49 根签。</strong><br>把全部签拿在手上，贴紧眉心，心中默念所问之事。</li><li><strong>按你的呼吸动作，双手各抓一把。</strong><br>深呼吸，吐完气至憋不住的瞬间，吸气并双手各抓一把。数清指定手的签数，核对两手总计 49 根。</li><li><strong>第一次取上卦。</strong><br>男看左手，女看右手；签数除以 8，取余数。</li><li><strong>第二次取下卦。</strong><br>合拢全部 49 根签，重复动作。这次看另一只手；签数除以 8，取余数。本卦为第一次的上卦、第二次的下卦。</li><li><strong>第三次取动爻。</strong><br>再次合拢全部 49 根签并重复动作。回到第一次看的手；签数除以 6，取余数。爻从下往上数，反转该爻的阴阳，得到变卦。</li><li><strong>对读本卦与变卦，保存手记。</strong><br>两个阅读栏直接显示本卦与变卦的文字，可以选择和复制。</li></ol><table class="rule-table"><thead><tr><th>求签者本人</th><th>上卦 ÷ 8</th><th>下卦 ÷ 8</th><th>动爻 ÷ 6</th></tr></thead><tbody><tr><td>男性</td><td>左手</td><td>右手</td><td>左手</td></tr><tr><td>女性</td><td>右手</td><td>左手</td><td>右手</td></tr></tbody></table></section><div><section class="card guide-card"><h2>网页摇签</h2><p>写下问题，静心默念。每轮先轻摇签筒，再揭签，依次取上卦、下卦和动爻。每次签数由程序在 1–48 中独立均匀抽取。</p></section><section class="card guide-card"><h2>取余数，成卦象。</h2><p>八卦使用先天序，界面逐次显示计算过程。</p><div class="trigram-grid">${C.TRIGRAMS.slice(1).map(t=>`<div class="trigram-cell"><span class="symbol">${t.symbol}</span><small>${t.number} · ${t.name}为${t.element}</small></div>`).join('')}</div><div class="note-box">除以 8 余 0，按 8 计，得坤卦。<br>除以 6 余 0，按 6 计，即最上面的爻。<br>输入对应手的实际签数，每次重新使用全部 49 根签。</div><p>例：上卦取 8（坤）、下卦取 1（乾），得地天泰；第 1 爻变化，得地风升。</p></section><section class="card guide-card" style="margin-top:22px"><h2>你指定的原书。</h2><p>${B.edition}<br>${B.authors}</p><div class="note-box">这是扫描版 PDF，共 441 页。页码按 PDF 阅读器从 1 开始计数，书内页码比 PDF 页码少 2。程序根据目录第 5–10 页建立 64 卦页码索引，直接呈现原版页面。</div>${bookReady?`<a class="btn small" href="${B.file}#page=5" target="_blank" rel="noopener">打开原书目录 ↗</a>`:'<p class="hint">原书内容在安装原书后的本机版中阅读，在线版不提供原书扫描页。</p>'}<p class="hint" style="margin-top:18px">记录保存在当前浏览器的本地存储中。使用“我的记录”导出备份，可在同一程序中导入恢复。</p></section></div></div>`;}
function render(){document.querySelectorAll('nav [data-view]').forEach(a=>a.classList.toggle('active',a.dataset.view===view));refreshRecords();let content='';if(view==='draw')content=state.step===4?resultPage():intro('一事一问，循序成卦。','选一种求签方式，依次取上卦、下卦和动爻。')+warning()+`<div class="draw-layout">${steps()}<div>${state.step===0?preparation():state.mode==='electronic'?electronicRound():round()}${state.step?'<p class="hint" style="text-align:right;margin-top:12px"><button class="text-btn" data-action="new">重新开始</button></p>':''}</div></div>`;else if(view==='history')content=selected?resultPage():historyPage();else if(view==='library')content=libraryPage();else content=guidePage();$('#app').innerHTML=`<div class="wrap">${content}</div>`;liveCount();}
function download(text,name,type='application/json;charset=utf-8'){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function promptPreview(){
 const record={...resultRecord(),notes:$('#notes').value};
 const dialog=document.createElement('dialog');
 dialog.className='prompt-dialog';
 dialog.setAttribute('aria-labelledby','prompt-title');
 dialog.innerHTML=`<div class="dialog-head"><h2 id="prompt-title">AI 解读资料包</h2><button class="btn small" data-action="close-dialog">关闭 ×</button></div><p class="hint">含所问问题、取数、动爻和两卦原书文字。下载 TXT 后可以直接交给 AI。</p><label class="sr-only" for="ai-prompt">可复制的 AI 解读资料</label><textarea id="ai-prompt" class="textarea" readonly spellcheck="false">${escape(GaodaoPrompt.build(record,B))}</textarea><div class="prompt-actions"><span id="prompt-status" class="hint" role="status">已包含当前填写的心得。</span><div class="top-actions"><button class="btn" data-action="copy-prompt">复制资料</button><button class="btn primary" data-action="download-prompt-text">下载资料 TXT ↓</button></div></div>`;
 document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();
}
async function copyPrompt(){
 const field=$('#ai-prompt'),status=$('#prompt-status');
 status.textContent='正在写入系统剪贴板…';
 try{
  const result=await YiDuanClipboard.copy(field.value,{localServer}).catch(error=>{
   if(!localServer)throw error;
   return YiDuanClipboard.copy(field.value);
  });
  status.textContent=result.destination==='browser'?'✓ 浏览器已复制提示词，可粘贴给 AI。':'✓ 已写入 Mac 系统剪贴板，可直接粘贴给 AI。';
 }catch{
  field.focus();field.select();
  status.textContent='系统剪贴板写入失败，已选中全文，请按 ⌘C（Mac）或 Ctrl+C 复制。';
 }
}
function newDraw(){if(state.step>0&&!state.savedId&&!confirm('开始新求签将清除当前未保存的草稿，继续吗？'))return;state=fresh();shakenRound=null;selected=null;try{store.clearDraft();}catch(e){toast(e.message);}view='draw';location.hash='draw';render();window.scrollTo(0,0);}
function saveRecord(){const rec=resultRecord();const r=rec.result,base=B.ranges[r.base.number],changed=B.ranges[r.changed.number];const notes=$('#notes').value;try{const id=rec.id||crypto.randomUUID(),date=rec.date||new Date().toISOString();const saved=store.save({id,date,question:rec.question,gender:rec.gender,mode:rec.mode,counts:rec.counts,notes,text:{edition:B.edition,source:B.file,general:`本卦 ${r.base.name}：PDF ${base.start}–${base.end}，书内 ${base.printedStart}–${base.printedEnd}`,moving:`${r.lineName}动；变卦 ${r.changed.name}：PDF ${changed.start}–${changed.end}，书内 ${changed.printedStart}–${changed.printedEnd}`}});if(selected){selected=saved;if(state.savedId===id){state.notes=notes;draft();}}else{state.savedId=id;state.date=date;state.notes=notes;draft();}refreshRecords();$('#saved-status').textContent='✓ 已保存到当前浏览器';document.querySelector('[data-action="save"]').innerHTML='保存心得 <span>✓</span>';toast('问题、三次签数、两卦页码和心得已保存。');}catch(e){error(e.message);}}
document.addEventListener('submit',e=>{if(e.target.id!=='draw-form')return;e.preventDefault();if(state.mode!=='electronic'&&!$('#ready').checked){error('请先完成本步实际操作并勾选确认。');return;}try{if(state.step===0){const q=$('#question').value.trim();if(!q)throw Error('请先记下本次问题。');state.question=q;const g=state.mode==='electronic'?state.gender:document.querySelector('[name="gender"]:checked').value;if(g!==state.gender){state.counts=[null,null,null];state.rawCounts=['','',''];}state.gender=g;state.savedId=null;state.date=null;}else{const i=state.step-1,n=C.parseCount($('#count').value);if(state.counts[i]!==n){state.counts[i]=n;for(let j=i+1;j<3;j++){state.counts[j]=null;state.rawCounts[j]='';}state.savedId=null;state.date=null;} }state.step++;draft();render();window.scrollTo(0,0);}catch(err){error(err.message);}});
document.addEventListener('input',e=>{if(e.target.id==='question'){
 if(state.mode==='electronic'&&state.step===0&&state.question.trim()!==e.target.value.trim()&&state.counts.some(n=>n!==null)){
  state={...fresh(),mode:state.mode,gender:state.gender,question:e.target.value};
  shakenRound=null;
 }else state.question=e.target.value;
 draft();
}if(e.target.id==='count'){state.rawCounts[state.step-1]=e.target.value;draft();liveCount();}if(e.target.id==='notes'){if(!selected){state.notes=e.target.value;draft();}$('#saved-status').textContent='心得有修改，点击保存后存入记录';}if(e.target.id==='history-search'){search=e.target.value;$('#history-list').innerHTML=historyList();}if(e.target.id==='library-search'){search=e.target.value;$('#library-grid').innerHTML=libraryGrid();}});
document.addEventListener('change',e=>{
 if(e.target.name==='mode'&&state.step===0&&e.target.value!==state.mode){
  state={...fresh(),mode:e.target.value,question:state.question,gender:state.gender};
  shakenRound=null;draft();render();
  document.querySelector('[name="mode"]:checked')?.focus();
 }
 if(e.target.name==='gender'){if(state.gender!==e.target.value){state.gender=e.target.value;state.counts=[null,null,null];state.rawCounts=['','',''];state.savedId=null;}draft();}});
document.addEventListener('click',e=>{const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;try{
if(['shake-sign','reveal-sign','next-sign'].includes(action)){changeElectronicRound(action);return;}
if(action==='ai-prompt')promptPreview();if(action==='download-prompt-text'){download($('#ai-prompt').value,'YiDuan-AI解读资料包.txt','text/plain;charset=utf-8');$('#prompt-status').textContent='已生成 AI 资料包 TXT 下载。';}if(action==='copy-prompt')void copyPrompt();if(action==='back'){shakenRound=null;state.step=Math.max(0,state.step-1);draft();render();window.scrollTo(0,0);}if(action==='new')newDraw();if(action==='save')saveRecord();if(action==='open-record'){selected=records.find(r=>r.id===button.dataset.id);render();window.scrollTo(0,0);}if(action==='history-back'){selected=null;render();}if(action==='delete-record'){if(confirm('删除这条求签记录？')){store.remove(selected.id);if(state.savedId===selected.id){state.savedId=null;draft();}selected=null;render();toast('这条记录已删除。');}}if(action==='export'){download(store.exportJSON(),`求签手记备份-${new Date().toISOString().slice(0,10)}.json`);toast('备份已导出。');}if(action==='raw-backup')download(store.raw(),'求签手记原始数据.json');if(action==='recovery-backup')download(store.recoveryRaw(),'求签手记损坏数据留存.json');if(action==='import')$('#import-file').click();if(action==='open-book'){librarySelected=Number(button.dataset.number);view='library';render();window.scrollTo(0,0);}if(action==='library-back'){librarySelected=null;render();}if(action==='preview-base'){librarySelected=Number(button.dataset.number);view='library';location.hash='library';render();window.scrollTo(0,0);}if(action==='close-dialog')button.closest('dialog').close();
}catch(err){toast(err.message);}});
$('#import-file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>25*1024*1024)throw Error('备份最多支持25MB。');const raw=await f.text();let n;try{n=store.importJSON(raw);}catch(err){if(err.code!=='CORRUPT_RECORDS')throw err;if(!confirm('现有记录已损坏。将先单独保留损坏的原始数据，再用这份备份恢复记录。继续吗？'))return;n=store.importJSON(raw,{recoverCorrupt:true});}render();toast(`已导入 ${n} 条新记录，已有记录保留。`);}catch(err){toast(err.message);}finally{e.target.value='';}});
function route(){const name=location.hash.slice(1);const next=['draw','history','library','guide'].includes(name)?name:'draw';if(next!==view){selected=null;librarySelected=null;search='';}view=next;render();window.scrollTo(0,0);}
window.addEventListener('hashchange',route);route();
})();
