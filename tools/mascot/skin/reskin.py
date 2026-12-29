"""角色資料夾（char.png、pose/*.png、skin.json）→ 可以動的皮。
用法：python reskin.py <角色名稱> [圖層資料夾]    圖層資料夾省略時由 cut.py 切"""
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def run(script: Path, *args: Path) -> None:
    subprocess.run([sys.executable, str(script), *map(str, args)], check=True)


if __name__ == '__main__':
    name = sys.argv[1]
    folder = HERE / 'characters' / name
    work = folder / 'work'
    layers = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else work / 'parts'
    if len(sys.argv) < 3:
        run(HERE / 'cut.py', folder, layers)
    run(HERE / 'rig.py', folder, layers, work / 'base')
    live = HERE.parents[2] / 'public/mascot/skins' / name      # 已經在網站上的才寫回 public，其他的留在工具資料夾
    run(HERE.parent / '2d/build/build2d.py', work / 'base', folder / 'pose', live if live.exists() else HERE.parent / 'skins' / name, folder / 'skin.json')
