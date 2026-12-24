from unittest import TestCase
from datetime import date
from campus import postings

class RegionalTest(TestCase):
    def test_region_and_date(self):
        html="""<input name="title_type"><li><div class="sousuo_list_com">機構</div>
        <div class="sousuo_list_xx"><a class="f18" href="/job/view/id/1">AI算法工程师</a>
        <div>广东省 - 深圳市｜实习｜硕士</div></div>
        <div class="sousuo_span1">发布时间：2026-10-01</div>
        <div class="sousuo_span2">结束时间：2026-12-31</div></li>"""
        today=date(2026,12,31)
        self.assertEqual(list(postings(html,today))[0]['city'],'深圳')
        self.assertEqual(list(postings(html.replace('深圳','上海'),today)),[])
        self.assertEqual(list(postings(html,date(2027,1,1))),[])

