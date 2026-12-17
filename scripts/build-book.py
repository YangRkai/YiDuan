"""Build the verified page index for the user-supplied 2010 PDF (no OCR rewriting)."""
import pathlib,json
ROOT=pathlib.Path(__file__).resolve().parents[1]
# Transcribed and visually checked against the six contents pages (PDF pages 5-10).
starts=[28,36,45,54,61,69,75,82,88,95,101,108,115,122,128,135,141,148,155,161,169,175,182,188,194,201,208,215,221,227,234,239,244,249,255,261,267,273,280,286,292,298,305,313,320,326,332,338,344,350,356,362,368,374,380,386,392,398,403,409,415,421,427,433]
assert len(starts)==64
ranges={str(i+1):{'number':i+1,'printedStart':s,'printedEnd':(starts[i+1]-1 if i<63 else 438),'start':s+2,'end':(starts[i+1]+1 if i<63 else 440)} for i,s in enumerate(starts)}
# Between the two books lies a title leaf on printed page 233 / PDF page 235.
ranges['30']['printedEnd']=232;ranges['30']['end']=234
payload={'edition':'《高岛易断》占断破解 · 中央编译出版社 · 2010','authors':'高岛嘉右卫门著 · 王治本译 · 曾子恒校','file':'pdf/book.pdf','pageCount':441,'pageOffset':2,'sha256':'ffd1c6832c784be26441e8352fbeee7555b07aef1c74ded2fea54d2c98134aff','notice':'按你提供的 PDF 原页显示。书内印刷页码与 PDF 页码相差 2 页。','ranges':ranges}
(ROOT/'dist/book.js').write_text('globalThis.GaodaoBook = '+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n')
(ROOT/'docs/book-pages.json').write_text(json.dumps(ranges,ensure_ascii=False,indent=2))
print('Indexed 64 chapters from PDF contents pages 5-10; original PDF pages 30-440.')
