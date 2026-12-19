(function(root){
'use strict';
const C=root.GaodaoCore||(typeof require==='function'?require('./core.js'):null);
function build(record,book,{includePages=false}={}){
 if(typeof record?.question!=='string'||!record.question.trim())throw Error('请先填写所问的问题。');
 const r=C.calculate(record.counts),gender=record.gender;
 const electronic=record.mode==='electronic';
 const hands=electronic?[]:record.counts.map((_,i)=>C.handFor(gender,i));
 const library=root.YiDuanReading;
 const reading=library?.forExport(r)||'';
 const transcript=root.YiDuanTranscript;
 const transcribedChapters=[[r.base,'本卦'],[r.changed,'变卦']].map(([hex,role])=>{
  const pages=transcript?.[hex.number];
  if(!pages)return '';
  const layout=root.YiDuanChapterLayout;
  const text=layout?layout.asText(layout.formatChapter(pages,C.transformations(hex.number).map(r=>r.lineName),hex.name.slice(2)))
   :pages.map(([page,entry])=>`〔书内第 ${page} 页〕\n${entry}`).join('\n\n');
  return `【${role} · 第 ${hex.number} 卦 ${hex.name} · 原书文字】\n\n${text}`;
 }).filter(Boolean).join('\n\n');
 const bothChapters=!!(transcript?.[r.base.number]&&transcript?.[r.changed.number]);
 const fullReading=!!(library?.entries[r.base.number]?.lines[r.moving]&&library?.entries[r.changed.number]);
 const pageInstructions=includePages
  ?'本资料包已附本卦和变卦的完整原书页面，排在提示词之后，顺序为本卦、变卦。请直接阅读本文件后面的原页，无需我另找原书或截图。依据所附原文解读，不能把未核对的文字冒充本书原文。'
  :bothChapters
   ?'这份资料已附两卦的 OCR 转录文字。请结合书内页码解读，对疑似识别错误处保留判断。'
  :fullReading
   ?'可先依据下方卦辞、动爻与分类占断摘要解读。若必须核对原书逐字措辞，再请我补充相应页。'
   :reading
    ?'下方内置摘要只覆盖部分内容。请先使用已有摘要，对缺少的卦或爻明确说明；如需按原书细解，再请我补充相应页。'
    :'此提示词包含求签数据和页码，不包含扫描版原文。请先查看我一并提供的原书PDF或以上两卦的页面；不能通过此提示词访问我电脑上的本地文件。\n若我未附原书，请先提示我补充这两卦的页面；若暂用一般易理解释，请明确注明依据，不能把未核对的文字冒充本书原文。';
 const trigram=n=>`${C.TRIGRAMS[n].name}（${n}，${C.TRIGRAMS[n].element}）`;
 const movingUpper=r.moving>3,localLine=movingUpper?r.moving-3:r.moving;
 const before=r.lines[r.moving-1]?'阳':'阴',after=r.changedLines[r.moving-1]?'阳':'阴';
 const original=movingUpper?r.upper:r.lower,changed=movingUpper?r.changed.upper:r.changed.lower;
 const positions=['初爻','二爻','三爻','四爻','五爻','上爻'];
 const numbers=record.counts.map((value,i)=>{
  const n=C.parseCount(value),mod=i===2?6:8,raw=n%mod,v=C.remainder(n,mod);
  return `${['第一次','第二次','第三次'][i]}：${electronic?'摇签数':hands[i]+'手'} ${n} 根，${n} ÷ ${mod}，余 ${raw}${raw===0?`（按 ${mod} 计）`:''} → ${i===2?`从下往上第 ${v} 爻，${r.lineName}动`:`${i===0?'上卦':'下卦'}为${trigram(v)}`}。`;
 }).join('\n');
 const lines=r.lines.map((n,i)=>`第 ${i+1} 爻（${positions[i]}）：${n?'阳':'阴'} → ${r.changedLines[i]?'阳':'阴'}${i+1===r.moving?'【唯一动爻】':'（不变）'}`).join('\n');
 const source=(h)=>{const p=book.ranges[h.number];if(!p)throw Error('缺少对应卦的原书页码。');return `第 ${h.number} 卦 ${h.name}：PDF 第 ${p.start}–${p.end} 页，书内第 ${p.printedStart}–${p.printedEnd} 页。`;};
 return `请结合我所问的问题，按照《高岛易断》解读下面这次求签，解释本卦、动爻和变卦之间的关系，并给出贴合问题的建议。

【所问问题】
${record.question.trim()}

【求签方法与签数】
${electronic?'采用网页摇签。静心默念问题后，分三轮摇筒、揭签；每轮签数由程序从 1 至 48 中均匀随机生成，没有实体抓签或左右手之分。':`以求签者本人为准：${gender==='male'?'男性，左手 → 右手 → 左手':'女性，右手 → 左手 → 右手'}。
每轮使用全部 49 根签：贴紧眉心、默念问题，深呼吸，吐气至憋不住的瞬间吸气，双手各抓一把；由我数清指定手的签数并手动输入，程序不生成求签数字。`}
第一次除以 8 取上卦，第二次除以 8 取下卦；乾1、兑2、离3、震4、巽5、坎6、艮7、坤8，余0按8计。第三次除以6取动爻，余0按6计，爻从下往上数。
${numbers}

【本卦与变卦】
卦序采用《周易》六十四卦通行序，区别于上面的八卦取数序。
本卦：第 ${r.base.number} 卦，${r.base.name}（${r.base.symbol}）；上卦${trigram(r.upper)}，下卦${trigram(r.lower)}。
动爻：${r.lineName}，从下往上第 ${r.moving} 爻，${before}变${after}。
变化发生在${movingUpper?'上卦':'下卦'}的第 ${localLine} 爻（该三爻卦也从下往上数），使${C.TRIGRAMS[original].name}变为${C.TRIGRAMS[changed].name}；另外五爻保持不变。
变卦：第 ${r.changed.number} 卦，${r.changed.name}（${r.changed.symbol}）；上卦${trigram(r.changed.upper)}，下卦${trigram(r.changed.lower)}。
这两个卦来自同一次求签：本卦只反转上述一个动爻的阴阳，得到变卦。

【六爻对照：从下往上】
${lines}

【原书来源与页码】
${book.edition}
${book.authors}
${source(r.base)}
${source(r.changed)}
PDF页码从文件第一页开始计数，与书内印刷页码不同。
${pageInstructions}
${reading?`\n【内置卦文与占断整理】\n卦辞、爻辞来自《周易》。其余为依据上述版本所作的摘要，请区分经典原文、历史占例与解读推断。\n\n${reading}\n`:''}
${transcribedChapters?`\n${transcribedChapters}\n`:''}
${record.notes?.trim()?`\n【我的背景补充或心得】\n${record.notes.trim()}\n`:''}
【请按以下顺序解读】
1. 先复述我的问题，核对本卦卦序、动爻与变卦；不要重新起卦或改动输入数字。
2. 结合原书的本卦卦文，解释它与问题所处情境的关系。
3. 重点解释本卦的${r.lineName}爻辞与占断，说明它在这个问题中提示的关键变化。
4. 将变卦与本卦对照，说明变化的方向、条件及值得留意的事项，而不是把两卦当成互不相关的两次结果。
5. 给出清楚的判断、理由和具体可执行的建议；信息不足时指出需要补充的背景，不要自行编造。
6. 引用原书时注明卦名、爻名及对应PDF页码，将原文依据与自己的推断分开说明。
`;
}
const api={build};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.GaodaoPrompt=api;
})(globalThis);
