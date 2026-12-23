import unittest

from score import distance, syllables


class ScoreTest(unittest.TestCase):
    def test_marks_and_digits_give_the_same_syllables(self) -> None:
        self.assertEqual(syllables("Lí ài ē-kì-tit, m̄ tsai!"), syllables("li2 ai3 e7-ki3-tit4 m7 tsai1"))

    def test_checked_syllables(self) -> None:
        self.assertEqual(syllables("tsia̍h pn̄g kah"), [("tsiah", "8"), ("png", "7"), ("kah", "4")])

    def test_light_tone(self) -> None:
        self.assertEqual(syllables("kuah--tio̍h--ah"), [("kuah", "4"), ("tioh", "0"), ("ah", "0")])

    def test_distance_counts_missing_extra_and_wrong(self) -> None:
        self.assertEqual(distance(["a", "b", "c"], ["a", "x", "c", "d"]), 2)


if __name__ == "__main__":
    unittest.main()
