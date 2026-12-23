"""從教育部《臺灣台語常用詞辭典》例句抽出 40 句完整句子，並取出對應的真人錄音。
用法：python sample.py <kautian.ods> <leku-mp3.zip> <錄音輸出資料夾> <sample.json>；需要 pandas、odfpy。"""
import json
import sys
import zipfile
from pathlib import Path

import pandas as pd

COUNT = 40
SEED = 20261224
MIN_LEN, MAX_LEN = 12, 25


def main() -> None:
    ods, archive, audio_dir, output = map(Path, sys.argv[1:5])
    rows = pd.read_excel(ods, sheet_name="例句", engine="odf", dtype=str).dropna(subset=["音檔檔名", "漢字", "羅馬字"])
    length = rows["漢字"].str.len()
    pool = rows[length.between(MIN_LEN, MAX_LEN) & rows["漢字"].str.contains("[。？！]$")]
    picked = pool.sample(COUNT, random_state=SEED)
    audio_dir.mkdir(parents=True, exist_ok=True)
    items = []
    with zipfile.ZipFile(archive) as bundle:
        members = {name.rsplit("/", 1)[-1]: name for name in bundle.namelist()}
        for number, row in enumerate(picked.to_dict("records"), 1):
            clip = f"{row['音檔檔名']}.mp3"
            (audio_dir / f"{number:02d}.mp3").write_bytes(bundle.read(members[clip]))
            items.append({"id": number, "source": clip, "han": row["漢字"], "tailo": row["羅馬字"], "mandarin": row["華語"]})
    output.write_text(json.dumps({"pool": len(pool), "seed": SEED, "items": items}, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
