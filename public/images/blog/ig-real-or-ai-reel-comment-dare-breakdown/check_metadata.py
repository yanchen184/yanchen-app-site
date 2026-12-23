"""檢查影片檔裡有沒有留下 ComfyUI 工作流程或 C2PA 標記。用法：python check_metadata.py <影片檔...>"""
import sys

sys.stdout.reconfigure(encoding='utf8')
MARKS = {'ComfyUI 工作流程': (b'class_type', b'KSampler', b'UNETLoader'), 'C2PA 內容憑證': (b'c2pa',)}


def found(path):
    with open(path, 'rb') as f:
        data = f.read()
    return [name for name, keys in MARKS.items() if any(k in data for k in keys)]


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for path in sys.argv[1:]:
        print(path, '→', '、'.join(found(path)) or '沒有找到標記（不代表是實拍）')
