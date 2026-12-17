import subprocess,sys,unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server

class ClipboardTests(unittest.TestCase):
 def test_mac_copy_verifies_utf8_text_on_the_system_clipboard(self):
  text='求问：学习安排\n第48卦水风井，九二动 → 水山蹇。'
  self.assertTrue(hasattr(server,'copy_to_system'))
  def run(command,**kwargs):
   if command==['/usr/bin/pbcopy']:
    self.assertEqual(kwargs['input'],text.encode('utf-8'))
    return subprocess.CompletedProcess(command,0,b'',b'')
   self.assertEqual(command,['/usr/bin/pbpaste'])
   return subprocess.CompletedProcess(command,0,text.encode('utf-8'),b'')
  with patch('server.sys.platform','darwin'),patch('server.subprocess.run',side_effect=run):
   server.copy_to_system(text)
 def test_copy_never_claims_success_when_clipboard_contains_other_text(self):
  self.assertTrue(hasattr(server,'copy_to_system'))
  with patch('server.sys.platform','darwin'),patch('server.subprocess.run',return_value=subprocess.CompletedProcess([],0,b'old text',b'')):
   with self.assertRaises(RuntimeError):server.copy_to_system('新的提示词')
