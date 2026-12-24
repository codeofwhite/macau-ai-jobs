# 灣區 AI 職位

[網站](https://codeofwhite.github.io/macau-ai-jobs/) · [訂閱](https://codeofwhite.github.io/macau-ai-jobs/feed.xml) · [每日執行](https://github.com/codeofwhite/macau-ai-jobs/actions)

每天澳門時間 09:41 由 GitHub Actions 排程。從 MITIC 科技人才庫按公司分頁，按標題篩選技術職位，讀取匹配詳情，僅保留平台標為招聘中且未超過明列截止日的記錄。方向標籤來自標題、職責與技能關鍵詞。相同名稱的不同職位按來源編號區分。以職位條目計數，不把空缺數當作職位數。薪酬按平台列示。

推薦排序依次看無經驗、要求碩士、機器人、大模型、匹配方向數，並列時按發佈日期及編號排序。沒有以學校或居民身份推斷雇主偏好。實習、居民專區及個別職位的作品集建議為人工整理。錯過更新 36 小時會在頁面提示。收藏僅保存在瀏覽器。

Python 3.12 下依序執行 `pip install -r requirements.txt`、`python -m unittest`、`python collect.py`、`python campus.py`，再用 `python -m http.server 8000 --directory site` 預覽。

## 灣區擴展

「灣區校招」每日讀取港科廣非教職招聘目錄，及港中深招聘板中算法、機器人、大模型、人工智能、港澳、前海各關鍵詞的首個結果頁。只顯示標題匹配且在展示期內的校方職位、列明灣區城市且未超過招聘板結束日的校招線索。公開招聘板不保證接受所有校外申請。企業 RSS 僅收錄 MITIC。執行 python campus.py 可單獨刷新區域數據。若區域來源出錯，工作流標為失敗，保留上次校招時間戳及數據，企業列表仍可發佈。

「居民資助」及「定向渠道」為人工核對。九市共通政策不推定當地已開放申領。南沙、前海和橫琴按專區列明條件，不按城市或公司名稱自動判定補貼資格。具體以最新原文、單位資格及申報批次為準。
