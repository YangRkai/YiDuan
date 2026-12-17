(function(root){
'use strict';
async function copy(text,{localServer=false}={},environment=root){
 if(typeof text!=='string'||!text.trim())throw Error('没有可复制的提示词。');
 if(localServer){
  const response=await environment.fetch('/api/clipboard',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})});
  const result=await response.json();
  if(!response.ok||result.copied!==true)throw Error('系统剪贴板写入失败。');
  return {destination:'macOS-system'};
 }
 if(!environment.navigator?.clipboard?.writeText)throw Error('浏览器不支持自动复制。');
 await environment.navigator.clipboard.writeText(text);
 return {destination:'browser'};
}
const api={copy};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.YiDuanClipboard=api;
})(globalThis);
