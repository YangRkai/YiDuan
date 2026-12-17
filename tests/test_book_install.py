import hashlib, importlib.util, tempfile, unittest
from pathlib import Path
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('install_book',Path(__file__).resolve().parents[1]/'scripts/install-book.py')
book=importlib.util.module_from_spec(spec);spec.loader.exec_module(book)

class BookInstallTests(unittest.TestCase):
 def test_wrong_edition_does_not_create_or_replace_book(self):
  with tempfile.TemporaryDirectory() as folder:
   root=Path(folder);source=root/'wrong.pdf';source.write_bytes(b'wrong edition')
   destination=root/'book.pdf';destination.write_bytes(b'existing book')
   with self.assertRaises(ValueError):book.install(source,destination)
   self.assertEqual(destination.read_bytes(),b'existing book')
 def test_matching_copy_is_installed_and_reused_without_overwriting_other_content(self):
  with tempfile.TemporaryDirectory() as folder:
   root=Path(folder);source=root/'source.pdf';source.write_bytes(b'test book')
   destination=root/'installed/book.pdf'
   with patch.object(book,'EXPECTED',hashlib.sha256(b'test book').hexdigest()):
    self.assertEqual(book.install(source,destination),destination)
    self.assertEqual(destination.read_bytes(),source.read_bytes())
    self.assertEqual(book.install(source,destination),destination)
    destination.write_bytes(b'other book')
    with self.assertRaises(FileExistsError):book.install(source,destination)
    self.assertEqual(destination.read_bytes(),b'other book')
