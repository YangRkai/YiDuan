"""Combine a readable Chinese AI prompt and unmodified original chapter pages."""
import io,json,re,threading
from pathlib import Path
from xml.sax.saxutils import escape
from pypdf import PdfReader,PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer

ROOT=Path(__file__).resolve().parent
PDF_PATH=ROOT/'dist/pdf/book.pdf'
RANGES=json.loads((ROOT/'docs/book-pages.json').read_text())
_lock=threading.Lock()
pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))

def build_bundle(prompt,base,changed):
 if not isinstance(prompt,str) or not prompt.strip() or len(prompt)>50000:
  raise ValueError('提示词内容无效或过长。')
 if any(type(n) is not int or not 1<=n<=64 for n in (base,changed)):
  raise ValueError('卦序应为1至64的整数。')
 source_pages=[]
 for n in (base,changed):
  p=RANGES[str(n)];source_pages.extend(range(p['start'],p['end']+1))
 with _lock:
  front=io.BytesIO()
  doc=SimpleDocTemplate(front,pagesize=A4,leftMargin=45,rightMargin=45,topMargin=43,bottomMargin=43,
   title=f'AI解卦资料包 - 第{base}卦至第{changed}卦',author='高岛易断求签手记')
  body=ParagraphStyle('body',fontName='STSong-Light',fontSize=10.5,leading=17,wordWrap='CJK',spaceAfter=5,textColor=colors.HexColor('#273027'))
  heading=ParagraphStyle('heading',parent=body,fontSize=13,leading=20,spaceBefore=9,spaceAfter=8,textColor=colors.HexColor('#8b463a'))
  title=ParagraphStyle('title',parent=heading,fontSize=23,leading=30,spaceAfter=13)
  story=[Paragraph('AI 解卦资料包',title),Paragraph('提示词与两卦原书页面已合并，可直接保存并交给 AI 阅读。',body),Spacer(1,8)]
  # These ornamental hexagram glyphs are already present on the original pages.
  readable=re.sub(r'（[\u4dc0-\u4dff]）','',prompt).replace('÷','除以').replace('–','-')
  for line in readable.splitlines():
   if line.strip():story.append(Paragraph(escape(line),heading if line.startswith('【') and line.endswith('】') else body))
   else:story.append(Spacer(1,5))
  def footer(canvas,_doc):
   canvas.setFont('STSong-Light',9);canvas.setFillColor(colors.HexColor('#788072'))
   canvas.drawString(45,24,'高岛易断 · 提示词');canvas.drawRightString(A4[0]-45,24,str(_doc.page))
  doc.build(story,onFirstPage=footer,onLaterPages=footer)
  front.seek(0);reader=PdfReader(front);count=len(reader.pages)
  writer=PdfWriter();writer.append(reader,import_outline=False)
  writer.add_outline_item('AI 解读提示词',0)
  sections=[];offset=count
  with PDF_PATH.open('rb') as stream:
   source=PdfReader(stream)
   for label,n in [('本卦原书',base),('变卦原书',changed)]:
    p=RANGES[str(n)];pages=list(range(p['start']-1,p['end']))
    writer.append(source,pages=pages,import_outline=False)
    writer.add_outline_item(f'{label} - 第{n}卦 - 原PDF {p["start"]}-{p["end"]}',offset)
    sections.append({'number':n,'start':offset+1,'end':offset+len(pages),'sourceStart':p['start'],'sourceEnd':p['end']})
    offset+=len(pages)
   writer.add_metadata({'/Title':f'AI解卦资料包 - 第{base}卦至第{changed}卦','/Author':'高岛易断求签手记'})
   output=io.BytesIO();writer.write(output)
  return output.getvalue(),{'promptPages':count,'pages':offset,'sourcePages':source_pages,'sections':sections}
