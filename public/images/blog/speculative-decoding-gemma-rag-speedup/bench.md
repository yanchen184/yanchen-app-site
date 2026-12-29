# 投機解碼實測原始紀錄（2026-12-29）

## 環境

- RTX 4070 12GB（驅動 610.88）、64GB RAM、Windows 11
- llama.cpp 1.2.0-dev build 13368（commit 7b923e60a），Windows CUDA 13.5 版
- Ollama 0.40.24
- 測試前 GPU 沒有其他大型工作，桌面程式占用約 0.5–1.1GB；GPU 測試一次只跑一組
- 主模型：Ollama `gemma4:12b`（Q4_K_M，7.38GB），草稿：同一個 tag 內附的 `DRAFT` 檔（0.47GB）
- 題目：`bench_kb.json` 6 題，輸入約 880 token，temperature 0，關閉 thinking，不使用 prompt 快取
- `per_request_tok_s`＝每題生成速度；`total_tok_s`＝整台總吞吐（含讀輸入的時間）；`accept_rate`＝草稿命中率
- `vram_mib` 是整張卡的用量，含桌面程式

## 指令

```bash
# MAIN / DRAFT 取自 ollama show gemma4:12b --modelfile 的 FROM / DRAFT
llama-server -m $MAIN -ngl 99 -c 8192 -np 1 -fa on --jinja --port 8099                       # base
#   加上 -md $DRAFT -ngld 99 --spec-type draft-mtp --spec-draft-n-max N                        # mtpN
#   加上 --spec-type ngram-simple --spec-draft-n-max 16                                        # ngsimple
#   加上 --spec-default                                                                        # ngmod
#   -ngl 20                                                                                    # ngl20*
#   -c 9216 -np 4 --kv-unified                                                                 # c-*（併發）
python bench.py --label <名稱> --concurrency <1|2|4> --out results.jsonl
python bench_ollama.py --draft <0|3|4>
```

## 1. 單人使用：第一輪掃描

```text
{"label": "base", "concurrency": 1, "per_request_tok_s": 52.7, "total_tok_s": 47.2, "avg_out": 234, "avg_latency_s": 4.95, "accept_rate": null}
{"label": "mtp1", "concurrency": 1, "per_request_tok_s": 77.9, "total_tok_s": 65.9, "avg_out": 228, "avg_latency_s": 3.47, "accept_rate": 0.742}
{"label": "mtp2", "concurrency": 1, "per_request_tok_s": 96.4, "total_tok_s": 78.4, "avg_out": 229, "avg_latency_s": 2.92, "accept_rate": 0.683}
{"label": "mtp4", "concurrency": 1, "per_request_tok_s": 105.5, "total_tok_s": 84.5, "avg_out": 231, "avg_latency_s": 2.73, "accept_rate": 0.501}
{"label": "mtp6", "concurrency": 1, "per_request_tok_s": 99.7, "total_tok_s": 80.8, "avg_out": 231, "avg_latency_s": 2.85, "accept_rate": 0.393}
{"label": "ngsimple", "concurrency": 1, "per_request_tok_s": 55.0, "total_tok_s": 49.0, "avg_out": 234, "avg_latency_s": 4.77, "accept_rate": 0.153}
{"label": "ngmod", "concurrency": 1, "per_request_tok_s": 52.7, "total_tok_s": 47.2, "avg_out": 236, "avg_latency_s": 5.01, "accept_rate": 0.062}
```

## 2. 單人使用：重測，以及併發 1／2／4

```text
{"label": "c-base", "concurrency": 1, "per_request_tok_s": 52.7, "total_tok_s": 46.3, "avg_out": 221, "avg_latency_s": 4.78, "accept_rate": null}
{"label": "c-base", "concurrency": 2, "per_request_tok_s": 44.2, "total_tok_s": 75.4, "avg_out": 226, "avg_latency_s": 5.84, "accept_rate": null}
{"label": "c-base", "concurrency": 4, "per_request_tok_s": 34.3, "total_tok_s": 113.2, "avg_out": 224, "avg_latency_s": 7.61, "accept_rate": null}
{"label": "c-mtp4", "concurrency": 1, "per_request_tok_s": 106.3, "total_tok_s": 86.0, "avg_out": 234, "avg_latency_s": 2.72, "accept_rate": 0.497}
{"label": "c-mtp4", "concurrency": 2, "per_request_tok_s": 79.8, "total_tok_s": 121.3, "avg_out": 222, "avg_latency_s": 3.63, "accept_rate": 0.51}
{"label": "c-mtp4", "concurrency": 4, "per_request_tok_s": 53.1, "total_tok_s": 162.5, "avg_out": 227, "avg_latency_s": 5.51, "accept_rate": 0.5}
{"label": "c-mtp2", "concurrency": 1, "per_request_tok_s": 98.2, "total_tok_s": 80.6, "avg_out": 229, "avg_latency_s": 2.84, "accept_rate": 0.682}
{"label": "c-mtp2", "concurrency": 2, "per_request_tok_s": 70.0, "total_tok_s": 112.2, "avg_out": 224, "avg_latency_s": 3.97, "accept_rate": 0.674}
{"label": "c-mtp2", "concurrency": 4, "per_request_tok_s": 50.0, "total_tok_s": 153.6, "avg_out": 224, "avg_latency_s": 5.69, "accept_rate": 0.671}
{"label": "base", "concurrency": 1, "per_request_tok_s": 52.9, "total_tok_s": 47.5, "avg_out": 234, "avg_latency_s": 4.93, "accept_rate": null}
{"label": "mtp4", "concurrency": 1, "per_request_tok_s": 106.5, "total_tok_s": 85.7, "avg_out": 231, "avg_latency_s": 2.69, "accept_rate": 0.501}
{"label": "mtp3", "concurrency": 1, "per_request_tok_s": 102.1, "total_tok_s": 82.4, "avg_out": 223, "avg_latency_s": 2.71, "accept_rate": 0.558}
```

顯存（整張卡）：base 9057 MiB，mtp4 9506 MiB；併發組 c-base 9482 MiB，c-mtp4 9910 MiB。

## 3. 只有 20 層在 GPU

```text
{"label": "ngl20", "concurrency": 1, "per_request_tok_s": 9.4, "total_tok_s": 8.5, "avg_out": 226, "avg_latency_s": 26.57, "accept_rate": null}
vram_mib 4383
{"label": "ngl20-mtp4", "concurrency": 1, "per_request_tok_s": 14.8, "total_tok_s": 12.8, "avg_out": 223, "avg_latency_s": 17.48, "accept_rate": 0.518}
vram_mib 4949
{"label": "ngl20-mtp2", "concurrency": 1, "per_request_tok_s": 16.8, "total_tok_s": 14.2, "avg_out": 227, "avg_latency_s": 15.93, "accept_rate": 0.686}
vram_mib 4960
Q2_DONE
```

## 4. GPU 同時被另一個服務占用

另一個 llama-server 載入 gemma-3-1b-it Q8_0，兩條請求不停生成（每條 1500 token，結束就再送）。

```text
{"label": "busy-base", "concurrency": 1, "per_request_tok_s": 24.8, "total_tok_s": 22.8, "avg_out": 234, "avg_latency_s": 10.27, "accept_rate": null}
vram_mib 9933
{"label": "busy-mtp4", "concurrency": 1, "per_request_tok_s": 54.3, "total_tok_s": 45.1, "avg_out": 231, "avg_latency_s": 5.11, "accept_rate": 0.501}
vram_mib 10371
{"label": "busy-mtp2", "concurrency": 1, "per_request_tok_s": 48.2, "total_tok_s": 40.8, "avg_out": 229, "avg_latency_s": 5.61, "accept_rate": 0.683}
vram_mib 10344
noise: 
Q3_DONE
```

## 5. Ollama

```text
{"model": "gemma4:12b", "draft_num_predict": 0, "tok_s": 53.2, "avg_out": 231, "avg_total_s": 4.85}
gemma4:12b    6114515d63c1    8.1 GB    100% GPU     8192       llamacpp    4 minutes from now    
8935 MiB
{"model": "gemma4:12b", "draft_num_predict": 3, "tok_s": 107.3, "avg_out": 222, "avg_total_s": 2.55}
gemma4:12b    6114515d63c1    1.4 GB    100% GPU     8192       llamacpp    4 minutes from now    
9743 MiB
{"model": "gemma4:12b", "draft_num_predict": 4, "tok_s": 108.0, "avg_out": 225, "avg_total_s": 2.6}
gemma4:12b    6114515d63c1    1.1 GB    100% GPU     8192       llamacpp    4 minutes from now    
9441 MiB
{"model": "gemma4:12b", "draft_num_predict": 0, "tok_s": 53.6, "avg_out": 225, "avg_total_s": 4.68}
gemma4:12b    6114515d63c1    8.4 GB    100% GPU     8192       llamacpp    4 minutes from now    
9241 MiB
{"model": "gemma4:12b", "draft_num_predict": 3, "tok_s": 108.0, "avg_out": 222, "avg_total_s": 2.53}
gemma4:12b    6114515d63c1    1.4 GB    100% GPU     8192       llamacpp    4 minutes from now    
9690 MiB
Q4_DONE
```

不指定 `draft_num_predict` 時（文章裡的 curl 指令，一題）：

```text
{"opt":"draft_num_predict: 0","tok_s":54.7,"n":85}
{"opt":"draft_num_predict: 3","tok_s":104.4,"n":85}
{"opt":"沒有設定 draft_num_predict（只給 top_k: 64）","tok_s":113.6,"n":99}
```

## 6. 縮短答案（不開草稿模型）

系統提示詞改成「先用一句話給結論，再用最多三點列出必要步驟，總長 80 到 120 字」。

```text
{"label": "short", "concurrency": 1, "per_request_tok_s": 53.1, "total_tok_s": 41.3, "avg_out": 98, "avg_latency_s": 2.38, "accept_rate": null}
SHORT_DONE
```

## 7. Gemma 3 12B（Q4_K_M）＋ Gemma 3 1B（Q8_0）當一般草稿模型

`--spec-type draft-simple`，`-c 6144 -np 1`。

```text
{"label": "g3-base", "concurrency": 1, "per_request_tok_s": 53.2, "total_tok_s": 48.0, "avg_out": 268, "avg_latency_s": 5.58, "accept_rate": null}
vram_mib 8808
{"label": "g3-1b-2", "concurrency": 1, "per_request_tok_s": 60.3, "total_tok_s": 53.5, "avg_out": 279, "avg_latency_s": 5.22, "accept_rate": 0.669}
vram_mib 9882
{"label": "g3-1b-4", "concurrency": 1, "per_request_tok_s": 66.2, "total_tok_s": 57.6, "avg_out": 261, "avg_latency_s": 4.53, "accept_rate": 0.539}
vram_mib 9927
others_after 0
Q5_DONE
```

## 8. 答案文字比對（6 題中一字不差的題數）

- base 重跑一次：6／6；mtp4 重跑一次：6／6
- base 對 mtp4：2／6
- base（1 個併發位）對 c-base（4 個併發位，都沒開草稿）：1／6

## 9. 25 秒拆解（時間軸）

12 段參考資料，輸入約 2580 token，串流接收，3 題。`ttft` 是送出到第一個字，換算公式：合計 = ttft + 230 ÷ 每秒 token。

```bash
python bench_timeline.py --help   # 參數
# full：-ngl 99；full-mtp4：再加 draft-mtp 猜 4 個；slow：-ngl 20；slow-mtp2：-ngl 20 加 draft-mtp 猜 2 個
```

```text
{"label": "full", "mean": {"prompt_n": 2580.0, "out_n": 209.0, "ttft_s": 1.14, "decode_s": 4.02, "total_s": 5.16, "tok_s": 51.67}, "rows": [{"prompt_n": 2582, "out_n": 231, "ttft_s": 1.12, "decode_s": 4.45, "total_s": 5.58, "tok_s": 51.7}, {"prompt_n": 2582, "out_n": 222, "ttft_s": 1.15, "decode_s": 4.27, "total_s": 5.42, "tok_s": 51.7}, {"prompt_n": 2576, "out_n": 174, "ttft_s": 1.14, "decode_s": 3.35, "total_s": 4.49, "tok_s": 51.6}]}
{"label": "full-mtp4", "mean": {"prompt_n": 2580.0, "out_n": 195.33, "ttft_s": 1.11, "decode_s": 2.28, "total_s": 3.39, "tok_s": 85.4}, "rows": [{"prompt_n": 2582, "out_n": 231, "ttft_s": 1.1, "decode_s": 2.57, "total_s": 3.67, "tok_s": 89.6}, {"prompt_n": 2582, "out_n": 175, "ttft_s": 1.13, "decode_s": 1.94, "total_s": 3.07, "tok_s": 89.6}, {"prompt_n": 2576, "out_n": 180, "ttft_s": 1.11, "decode_s": 2.33, "total_s": 3.44, "tok_s": 77.0}]}
{"label": "slow", "mean": {"prompt_n": 2580.0, "out_n": 215.33, "ttft_s": 4.99, "decode_s": 24.25, "total_s": 29.24, "tok_s": 8.87}, "rows": [{"prompt_n": 2582, "out_n": 235, "ttft_s": 4.51, "decode_s": 27.51, "total_s": 32.02, "tok_s": 8.5}, {"prompt_n": 2582, "out_n": 207, "ttft_s": 5.62, "decode_s": 23.19, "total_s": 28.81, "tok_s": 8.9}, {"prompt_n": 2576, "out_n": 204, "ttft_s": 4.83, "decode_s": 22.05, "total_s": 26.88, "tok_s": 9.2}]}
{"label": "slow-mtp2", "mean": {"prompt_n": 2580.0, "out_n": 186.67, "ttft_s": 4.88, "decode_s": 12.79, "total_s": 17.66, "tok_s": 14.47}, "rows": [{"prompt_n": 2582, "out_n": 236, "ttft_s": 5.1, "decode_s": 15.97, "total_s": 21.06, "tok_s": 14.7}, {"prompt_n": 2582, "out_n": 175, "ttft_s": 4.81, "decode_s": 11.73, "total_s": 16.54, "tok_s": 14.8}, {"prompt_n": 2576, "out_n": 149, "ttft_s": 4.72, "decode_s": 10.67, "total_s": 15.38, "tok_s": 13.9}]}
```

量測期間其他程式的 CPU 使用率：slow 平均 9%、最高 19%；slow-mtp2 平均 7%、最高 20%。full 兩組全部在 GPU 上跑，取自前一輪。

記憶體頻寬上限（公開規格換算，不是實測）：

- RTX 4070：504GB/s ÷ 7.4GB = 68 token/s
- GB10 跑 31B NVFP4：273GB/s ÷ 32.6GB = 8.4 token/s
- GB10 跑 31B AWQ 4-bit：273GB/s ÷ 20.9GB = 13.1 token/s

客服那台主機沒有量過。

## 作廢與不採用的數據

- `-c 24576 -np 8`：顯存到 11931 MiB，借用系統記憶體，不列入併發比較。伺服器 log 裡 4 題同時跑時每題 6.52、8.13 token/s，文章只拿來說明顯存滿了的後果：

```text
{"label": "c-base", "concurrency": 1, "per_request_tok_s": 47.1, "total_tok_s": 32.4, "avg_out": 234, "avg_latency_s": 7.22, "accept_rate": null}
{"label": "c-base", "concurrency": 2, "per_request_tok_s": 25.5, "total_tok_s": 38.2, "avg_out": 220, "avg_latency_s": 11.37, "accept_rate": null}
```

- 有一輪因為舊程序沒停乾淨，兩個伺服器搶同一張 GPU，整輪作廢重測。
- 時間軸的 slow、slow-mtp2 第一輪是 7.53、13.23 token/s，當時其他程式在吃 CPU，作廢重測。
- Gemma 3 第一輪是 53.1／58.4／44.3 token/s，猜 4 個那組與第二輪（66.2）差很多，命中率相同。第二輪全程記錄其他程式 CPU 平均 6%、最高 17%，採用第二輪；第一輪沒有同樣的 CPU 紀錄。
- vLLM 沒有在本機跑，文章裡的 vLLM 段落只引用官方文件。
