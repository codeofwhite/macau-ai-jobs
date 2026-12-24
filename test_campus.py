from unittest import TestCase
from datetime import date
from campus import postings, intern_pay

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


    def test_intern_pay(self):
        self.assertEqual(intern_pay('工作内容描述 日薪180-200元/天'),dict(perDay=[180,200]))
        self.assertEqual(intern_pay('工作内容描述 硕士：5000/月 房补：1000-2000/月，非深圳本地大学享有 餐补每天50打入美团账户'),dict(stipend=5000,housing=[1000,2000],meal=50))
        self.assertEqual(intern_pay('工作内容描述 6000-7999'),{})
