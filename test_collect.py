import unittest
from collect import fields, links, BASE, TECH

class TestJobs(unittest.TestCase):
    def test_links(self):
        page=f'<table><tr><td>機器人</td><td><a href="{BASE}/9">查看</a></td></tr></table><a href="{BASE}?page=2">Next »</a>'
        self.assertEqual(links(page),({BASE+'/9':'機器人'},BASE+'?page=2'))
        with self.assertRaises(ValueError):
            links('<html/>')
    def test_fields(self):
        self.assertEqual(fields('<div class="grid"><div class="bg-gray-50">學歷要求</div><div>碩士</div></div>'),{'學歷要求':'碩士'})
    def test_keywords(self):
        for title in ['感知算法工程師','大模型算法工程師','AI Engineer','NPU 軟件工程師','智能機器人','傳感器開發工程師']:
            self.assertRegex(title,TECH)
        self.assertNotRegex('新媒體運營',TECH)

