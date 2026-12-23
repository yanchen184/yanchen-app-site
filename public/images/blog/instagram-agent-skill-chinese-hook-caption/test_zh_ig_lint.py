"""python -m unittest test_zh_ig_lint"""
import unittest
import zh_ig_lint as L


class Hook(unittest.TestCase):
    def test_blocks(self):
        for text, name in (("各位朋友們大家好", "打招呼"), ("我是小明，今天很開心", "自報家門"),
                           ("今天我們要跟大家分享", "前言"), ("先別滑走", "要求注意力")):
            self.assertIn(name, L.blocks(text), text)

    def test_plain_hook_passes(self):
        self.assertEqual(L.check_hook("這 3 筆錢你每個月白繳")["verdict"], "通過")

    def test_late_greeting_is_ignored(self):
        self.assertEqual(L.blocks("老闆傳訊息來的時候我正在開會所以沒看到，他說嗨"), [])


class Caption(unittest.TestCase):
    def test_chinese_hashtags_without_spaces(self):
        self.assertEqual(len(L.hashtags("#省錢#理財 #AI工具")), 3)

    def test_url_fragment_is_not_a_hashtag(self):
        self.assertEqual(L.hashtags("https://example.com/a#top"), [])

    def test_comment_then_dm_is_one_ask(self):
        self.assertEqual(L.find_ctas("留言「省錢」，我私訊你"), ["留言"])

    def test_real_asks(self):
        for text in ("👉追蹤一下", "別忘了按讚訂閱", "歡迎分享給朋友", "快私訊小編", "點擊連結加入"):
            self.assertTrue(L.find_ctas(text), text)

    def test_mentions_are_not_asks(self):
        for text in ("會議室資訊在留言處", "按讚破兩千留言破百", "低頭追蹤氣味", "很多人私訊小編", "分享給大家"):
            self.assertEqual(L.find_ctas(text), [], text)


class Pause(unittest.TestCase):
    def test_thousands_comma_is_not_a_pause(self):
        notes = L.check_hook("我把 1,484 支短影音的標題全部丟進評分器跑一次")["notes"]
        self.assertTrue(any("第一個停頓" in n for n in notes), notes)


class Human(unittest.TestCase):
    def test_invisible_removed(self):
        self.assertEqual(L.clean_text("省\u200b錢")[0], "省錢")


if __name__ == "__main__":
    unittest.main()
