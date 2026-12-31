"""把圖片或 PDF 裡的文字讀成 .txt，全程在自己的電腦上執行。

python ocr.py receipt.jpg              讀一個檔案
python ocr.py scans                    讀整個資料夾（只讀第一層）
python ocr.py receipt.jpg --table      表格模式，輸出 HTML 表格和 CSV
python ocr.py scans --review           多做一頁 review.html，原圖和文字並排，方便核對
"""
import argparse
import csv
import html
import re
import sys
import time
from html.parser import HTMLParser
from pathlib import Path

IMAGES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
PROMPTS = {"text": "Text Recognition:", "table": "Table Recognition:"}
MAX_NEW_TOKENS = 4096
PDF_DPI = 200


class TableParser(HTMLParser):
    """把 HTML 表格攤平成列；上下合併的每一列都填同樣內容，左右合併的只填第一格。"""

    def __init__(self):
        super().__init__()
        self.rows, self.spans, self.cell, self.span = [], {}, None, (1, 1)

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.rows.append([])
        elif tag in ("td", "th") and self.rows:
            attrs = dict(attrs)
            self.cell, self.span = "", (int(attrs.get("rowspan") or 1), int(attrs.get("colspan") or 1))

    def handle_data(self, data):
        if self.cell is not None:
            self.cell += data

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.cell is not None:
            row = len(self.rows) - 1
            self._fill(row)
            for offset in range(self.span[1]):
                column, value = len(self.rows[row]), self.cell.strip() if offset == 0 else ""
                self.rows[row].append(value)
                for below in range(1, self.span[0]):
                    self.spans[(row + below, column)] = value
            self.cell = None
        elif tag == "tr" and self.rows:
            self._fill(len(self.rows) - 1)

    def _fill(self, row):
        while (row, len(self.rows[row])) in self.spans:
            self.rows[row].append(self.spans[(row, len(self.rows[row]))])


def load_pages(path):
    from PIL import Image, ImageOps

    if path.suffix.lower() == ".pdf":
        import pypdfium2

        with pypdfium2.PdfDocument(str(path)) as pdf:
            return [page.render(scale=PDF_DPI / 72).to_pil().convert("RGB") for page in pdf]
    with Image.open(path) as image:
        return [ImageOps.exif_transpose(image).convert("RGB")]


def load_reader(model_dir, device):
    import torch
    from transformers import AutoModelForImageTextToText, AutoProcessor

    if device == "auto":
        device = "cuda" if torch.cuda.is_available() else "cpu"
    precision = torch.bfloat16 if device == "cuda" else torch.float32
    print(f"載入模型（{device}）…", flush=True)
    processor = AutoProcessor.from_pretrained(model_dir, local_files_only=True)
    model = AutoModelForImageTextToText.from_pretrained(model_dir, dtype=precision, local_files_only=True).eval().to(device)

    def read(image, mode):
        message = [{"role": "user", "content": [{"type": "image", "image": image}, {"type": "text", "text": PROMPTS[mode]}]}]
        inputs = processor.apply_chat_template(message, tokenize=True, add_generation_prompt=True, return_dict=True, return_tensors="pt").to(device)
        inputs.pop("token_type_ids", None)
        with torch.inference_mode():
            output = model.generate(**inputs, max_new_tokens=MAX_NEW_TOKENS, do_sample=False)
        tokens = output[0][inputs["input_ids"].shape[1]:]
        return processor.decode(tokens, skip_special_tokens=True).strip(), len(tokens) >= MAX_NEW_TOKENS

    return read


def table_rows(text):
    parser = TableParser()
    parser.feed(text)
    return parser.rows


def save(target, text, mode):
    if mode == "text":
        target.with_name(target.name + ".txt").write_text(text + "\n", encoding="utf-8-sig")
        return
    target.with_name(target.name + ".html").write_text(f'<!doctype html><meta charset="utf-8"><style>td,th{{border:1px solid;padding:4px}}</style>\n{text}\n', encoding="utf-8")
    rows = table_rows(text)
    if not rows:
        raise ValueError("沒有讀到表格，改用不加 --table 的文字模式")
    with target.with_name(target.name + ".csv").open("w", encoding="utf-8-sig", newline="") as file:
        csv.writer(file).writerows(rows)


def write_review(output, pages):
    folder = output / "review"
    folder.mkdir(exist_ok=True)
    blocks = []
    for number, (name, image, text, mode) in enumerate(pages, 1):
        picture = image.copy()
        picture.thumbnail((1600, 1600))
        picture.save(folder / f"{number:03d}.jpg", quality=88)
        content = "".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in row) + "</tr>" for row in table_rows(text)) if mode == "table" else ""
        content = f"<table>{content}</table>" if content else f"<pre>{html.escape(text)}</pre>"
        blocks.append(f'<h2>{html.escape(name)}</h2><section><img src="review/{number:03d}.jpg">{content}</section>')
    style = "body{font-family:sans-serif;margin:24px}section{display:flex;gap:24px;align-items:flex-start}img{width:50%;border:1px solid #999}pre{white-space:pre-wrap;font:20px/1.7 sans-serif;margin:0}td{border:1px solid #999;padding:6px}"
    (output / "review.html").write_text(f'<!doctype html><meta charset="utf-8"><title>核對</title><style>{style}</style>{"".join(blocks)}', encoding="utf-8")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="本機圖片與 PDF 轉文字（GLM-OCR）")
    parser.add_argument("input", type=Path, help="圖片、PDF，或放這些檔案的資料夾")
    parser.add_argument("-o", "--output", type=Path, default=Path("ocr-output"))
    parser.add_argument("--model", type=Path, default=Path("GLM-OCR"), help="模型資料夾")
    parser.add_argument("--table", action="store_true", help="表格模式，適合畫面裡只有一張表格")
    parser.add_argument("--review", action="store_true", help="多做一頁 review.html，原圖和文字並排")
    parser.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    args = parser.parse_args()

    if not args.input.exists():
        sys.exit(f"找不到 {args.input}")
    if not (args.model / "model.safetensors").exists():
        sys.exit(f"找不到模型 {args.model}，先下載模型或用 --model 指定位置")
    found = sorted(p for p in args.input.iterdir() if p.is_file()) if args.input.is_dir() else [args.input]
    files = [p for p in found if p.suffix.lower() in IMAGES | {".pdf"}]
    for skipped in (p for p in found if p not in files):
        print(f"略過 {skipped.name}：不支援的格式")
    if not files:
        sys.exit("沒有可以讀的檔案")

    mode = "table" if args.table else "text"
    args.output.mkdir(parents=True, exist_ok=True)
    read, failed = load_reader(args.model, args.device), 0
    checked = []
    for path in files:
        try:
            pages = load_pages(path)
            for number, image in enumerate(pages, 1):
                start = time.perf_counter()
                text, cut = read(image, mode)
                name = path.name if len(pages) == 1 else f"{path.name}-p{number:03d}"
                save(args.output / name, text, mode)
                if args.review:
                    checked.append((name, image, text, mode))
                size = len(re.sub(r"<[^>]+>|\s", "", text))
                print(f"{name}  {time.perf_counter() - start:.1f} 秒，{size} 字{'，輸出達到上限，後面可能沒讀完' if cut else ''}", flush=True)
        except Exception as error:
            failed += 1
            print(f"失敗 {path.name}：{error}", flush=True)
    if checked:
        write_review(args.output, checked)
    print(f"完成 {len(files) - failed} 個檔案，失敗 {failed} 個，結果在 {args.output}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
