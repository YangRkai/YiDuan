import io, unittest, sys, tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pypdf import PdfReader
from pdf_fixture import make_book
import bundle

class BundleTests(unittest.TestCase):
 def test_bundle_contains_searchable_prompt_and_exact_original_chapter_pages(self):
  text='【所问问题】\n测试求问：如何安排学习？\n【本卦】第48卦水风井\n【变卦】第39卦水山蹇\n九二动，阳变阴。'
  with tempfile.TemporaryDirectory() as folder:
   path=make_book(Path(folder)/'fixture.pdf')
   with patch('bundle.PDF_PATH',path):data,info=bundle.build_bundle(text,48,39)
   result=PdfReader(io.BytesIO(data))
   self.assertIn('测试求问：如何安排学习？',''.join(p.extract_text() for p in result.pages[:info['promptPages']]))
   self.assertEqual(info['sourcePages'],list(range(340,346))+list(range(282,288)))
   self.assertEqual(len(result.pages),info['promptPages']+12)
   source=PdfReader(path)
   for offset,n in enumerate(info['sourcePages']):
    actual=result.pages[info['promptPages']+offset];expected=source.pages[n-1]
    self.assertEqual(actual.mediabox,expected.mediabox)
    self.assertEqual(actual.get_contents().get_data(),expected.get_contents().get_data())
 def test_invalid_ranges_and_oversized_prompt_are_rejected(self):
  for values in [('',48,39),('测试',0,39),('测试',48,65),('测试',True,39),('字'*50001,48,39)]:
   with self.assertRaises(ValueError):bundle.build_bundle(*values)
 @unittest.skipUnless(bundle.PDF_PATH.exists(),'Optional user-owned book integration')
 def test_user_book_pages_are_preserved(self):
  data,info=bundle.build_bundle('测试问题：学习安排',29,60)
  result=PdfReader(io.BytesIO(data));source=PdfReader(bundle.PDF_PATH)
  for offset,n in enumerate(info['sourcePages']):
   self.assertEqual(result.pages[info['promptPages']+offset].get_contents().get_data(),source.pages[n-1].get_contents().get_data())
