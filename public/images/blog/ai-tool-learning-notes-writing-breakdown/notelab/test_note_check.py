import unittest
from pathlib import Path

from note_check import check, read_note

HERE = Path(__file__).parent


class NoteCheckTest(unittest.TestCase):
    def test_example_passes_every_rule(self) -> None:
        self.assertTrue(all(check(read_note(HERE / "note-example-mcp.md")).values()))

    def test_blank_template_lacks_date_version_and_link(self) -> None:
        missing = [name for name, ok in check(read_note(HERE / "note-template.md")).items() if not ok]
        self.assertEqual(missing, ["查證日期", "工具版本", "官方連結"])

    def test_plain_date_is_not_a_check_date(self) -> None:
        self.assertFalse(check("這個功能在 2026-05-28 推出。")["查證日期"])

    def test_dates_are_accepted_in_three_formats(self) -> None:
        for text in ("2026-12-24 查詢", "查證日期：2026/12/24", "2026 年 12 月 24 日實測"):
            self.assertTrue(check(text)["查證日期"], text)


if __name__ == "__main__":
    unittest.main()
