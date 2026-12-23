import unittest

import zh_beats as B
import zh_detect as D

OLD_AI = "建議您可以先跟家人溝通，這可以幫助您減輕壓力。此外，建議您尋求專業的協助，這可以幫助您更好地處理情緒。最後，需要注意的是，保持積極的態度非常重要。如果您仍然感到困擾，建議您聯絡專業的醫師。"


class Beats(unittest.TestCase):
    def test_units(self):
        self.assertEqual(B.units("我用 Claude 省 30 分"), 7)

    def test_punctuation_is_free(self):
        self.assertEqual(B.units("，。！？「」"), 0)

    def test_long_line_is_split_at_sentence(self):
        self.assertEqual(len(B.split_beats("這是一句剛好十個字左右。" * 3)), 3)

    def test_thousands_comma_stays_together(self):
        beats = B.split_beats("我把一千多支影片的標題全部丟進去跑，總共 1,484 支都有結果")
        self.assertTrue(any("1,484" in b for b in beats), beats)

    def test_no_text_is_lost(self):
        script = "第一句話很短。第二句話比較長，有逗號，還有很多很多很多很多很多很多字！\n第三行 OK"
        self.assertEqual(sum(B.units(b) for b in B.split_beats(script)), B.units(script))

    def test_slow_hook_is_noted(self):
        self.assertIn("開場", B.plan("這是一個超過三秒鐘才講得完的開場白喔")[0][0]["note"])


class Detect(unittest.TestCase):
    def test_short_text_is_not_judged(self):
        self.assertIsNone(D.resemblance("太短了"))

    def test_old_ai_text_scores_high(self):
        self.assertGreater(D.resemblance(OLD_AI), 0.5)

    def test_dash_does_not_change_score(self):
        self.assertEqual(D.resemblance(OLD_AI), D.resemblance(OLD_AI + "——"))


if __name__ == "__main__":
    unittest.main()
