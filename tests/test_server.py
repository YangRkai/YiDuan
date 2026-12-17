import sys, unittest, io, tempfile
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server
from PIL import Image
from pdf_fixture import make_book

class PDFPageTests(unittest.TestCase):
 def test_range_errors_do_not_open_other_pages(self):
  for n in (0,-1,442):
   with self.assertRaises(ValueError):server.render_page(n)
 def test_original_page_is_rendered_and_reused_from_cache(self):
  with tempfile.TemporaryDirectory() as folder:
   root=Path(folder);path=make_book(root/'fixture.pdf')
   with patch('server.PDF_PATH',path),patch('server.CACHE',root/'cache'),patch('server._document',None):
    try:
     data=server.render_page(30)
     self.assertTrue(data.startswith(b'\xff\xd8'))
     im=Image.open(io.BytesIO(data));self.assertEqual(im.size,(1350,2000))
     self.assertEqual(data,server.render_page(30))
    finally:
     if server._document is not None:server._document.close()
if __name__=='__main__':unittest.main()
