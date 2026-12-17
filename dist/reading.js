(function(root){
'use strict';

// 卦辞、爻辞来自《周易》。解读与占例为独立摘要，页码对应 2010 年版印刷页。
const entries={
 29:{
  statement:'习坎：有孚，维心亨。行有尚。',
  overview:'上下皆坎，象征险阻反复出现。书中把「习」联系到反复经历和练习，把「有孚」视为在困境中守信、保持内在定力。',
  pages:'221–222',
  topics:{'问功名':'处境虽难，仍可以循序积累，逐步向上。','问营商':'全卦借流水不断谈财源，侧重进项持续。初六对进货和转运另有较谨慎的判断。'},
  lines:{
   1:{statement:'初六：习坎，入于坎窞，凶。',pages:'222–223',
    overview:'刚进入险境，经验不足，急于脱身可能反而陷得更深。',
    topics:{'问功名':'凭侥幸求名，容易落空并受损。','问营商':'原地销路受阻，仓促把货转到别处，仍可能遇到更小的市场。'},
    example:'书中有一位友人问气运，占得坎变节。高岛据初六把当时看作刚涉入阻碍的阶段，主张先守住处事准则，避免盲动。书中记述后来的发展与其判断相符。'},
   2:{statement:'九二：坎有险，求小得。',pages:'223',
    overview:'仍在险中，能办成的事有限，适合先争取小的进展。',
    topics:{'问营商':'以小利为目标。','问功名':'小范围尝试比谋求一下子突破更合乎此爻。'},
    example:'东京一家商铺来问经营气运，占得坎变比。书中以九二和九五分别讨论分店与总店，判断两边都处在经营压力中，尽力经营仍可争取小的收益。'}
  }
 },
 60:{
  statement:'节：亨。苦节，不可贞。',
  overview:'限制要合乎时机和分寸，才能使事情走得通。把节制推到难以维持的程度，会妨碍原本想要达成的事。',
  pages:'409–410',
  topics:{'问时运':'大势有利，仍宜节制收支，照顾身心。','问营商':'重视经营规矩，事情先商议清楚，再着手获利。','问功名':'后续发展和品行、做事的分寸有关。'},
  lines:{
   1:{statement:'初九：不出户庭，无咎。',pages:'410–411',
    overview:'当事情刚开始、条件尚不成熟时，先停一停可以免于过失。',
    topics:{'问时运':'时机未盛，先稳住自己的位置。','问营商':'书中偏向守店经营，暂缓出外行商。','问失物':'书中先从家中和院内寻找。'},
    example:'一位友人问家宅，占得节变坎。高岛联系初九，推想新居事务尚待收拾，建议迁居初期先把家中安排妥当，持守节俭。'},
   2:{statement:'九二：不出门庭，凶。',pages:'411',
    overview:'与初九相反，九二已有行动时机，一味守住原来的界限会误事。',
    topics:{'问时运':'原本有机会，顾虑过多反而会错过。','问营商':'有库存且时价合适时，迟迟不出手可能转为损失。','问公事':'此版原书将这一栏用于公事，提到陷入拘禁的风险。'},
    example:'书中以一件因资助旧友后人而背负债务的事解读此爻。高岛把「出」联系到主动与债权人沟通、处置部分资产，并从收入中逐步偿付。'}
  }
 }
};

function forExport(result){
 return [[result.base,'本卦'],[result.changed,'变卦']].map(([hex,role])=>{
  const entry=entries[hex.number];
  if(!entry)return '';
  const line=role==='本卦'?entry.lines[result.moving]:null;
  const text=[`${role} · 第 ${hex.number} 卦 ${hex.name}`,entry.statement,`全卦摘要（书内 ${entry.pages} 页）：${entry.overview}`];
  for(const [topic,summary] of Object.entries(entry.topics))text.push(`${topic}：${summary}`);
  if(line){
   text.push(line.statement,`动爻摘要（书内 ${line.pages} 页）：${line.overview}`);
   for(const [topic,summary] of Object.entries(line.topics))text.push(`${topic}：${summary}`);
   if(line.example)text.push(`书中占例摘要：${line.example}`);
  }else if(role==='本卦')text.push('本次动爻的分类占断尚未整理。');
  return text.join('\n');
 }).filter(Boolean).join('\n\n');
}

const api={entries,forExport};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.YiDuanReading=api;
})(globalThis);
