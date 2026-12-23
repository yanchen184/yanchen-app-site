"""build_prompt.py <s2c-backend-dir> <outdir>：用 screenshot-to-code 原始碼產生 system.md 與 user.md（stack=html_tailwind、不生圖）。"""
import sys, types, pathlib
backend, outdir = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2])
chat = types.ModuleType("openai.types.chat")
chat.ChatCompletionContentPartParam = chat.ChatCompletionMessageParam = dict
for name in ("openai", "openai.types"):
    sys.modules.setdefault(name, types.ModuleType(name))
sys.modules["openai.types.chat"] = chat
sys.path.insert(0, str(backend))
from prompts.create.image import build_image_prompt_messages
msgs = build_image_prompt_messages(["data:image/png;base64,"], "html_tailwind", "", False, None)
outdir.mkdir(exist_ok=True)
(outdir / "system.md").write_text(msgs[0]["content"], encoding="utf-8")
(outdir / "user.md").write_text(msgs[1]["content"][-1]["text"], encoding="utf-8")
print("system", len(msgs[0]["content"]), "user", len(msgs[1]["content"][-1]["text"]))
