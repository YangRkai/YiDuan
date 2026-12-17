<p align="center"><img src="docs/images/banner.svg" alt="YiDuan: physical ritual, transparent calculation, AI-ready context" width="100%"></p>

<h1 align="center">YiDuan · 易断</h1>
<p align="center">A local I Ching journal that connects physical stick casting, original book pages, and AI interpretation.</p>
<p align="center"><a href="README.zh-CN.md">简体中文</a> · <strong>English</strong> · <a href="#quick-start">Quick start</a> · <a href="#how-it-works">Casting method</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
<p align="center"><a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-65725b"></a> <img alt="No AI API key required" src="https://img.shields.io/badge/AI_API_key-not_required-924d40"> <img alt="Local processing" src="https://img.shields.io/badge/processing-local-65725b"></p>

**You cast the sticks. YiDuan keeps the question, calculations, source pages, and interpretation context together.**

YiDuan guides a specific three-round, 49-stick method used with *Takashima Ekidan* (高岛易断). Enter the numbers you physically count; the app derives the original hexagram, highlights one moving line, and calculates the resulting hexagram. With your own supported PDF installed, it displays both chapters and exports a single AI interpretation package.

## What makes it different

| Feature | What you get |
| --- | --- |
| Physical casting, manual input | A guided ritual and three recorded counts; no random number generator. |
| Every calculation visible | Hand order, remainders, upper/lower trigrams, King Wen numbers, and six-line comparison. |
| Read both hexagrams together | Independent scrolling, page jumps, zoom, and responsive side-by-side reading. |
| Original pages preserved | The locally supplied book is rendered directly; the app does not rewrite it with OCR. |
| A complete AI handoff | One PDF containing the question, counts, moving-line explanation, prompt, and both original chapters. |
| Your own interpretation history | Draft recovery, searchable records, notes, validated JSON import/export, and corrupt-data recovery. |
| Local processing | No account, telemetry, cloud storage, model integration, or AI API key required. |
| Small, inspectable stack | Plain HTML/CSS/JavaScript with a Python PDF server; no frontend build step. |

The exported prompt tells the AI how the single line changes, which trigram changes, and how to compare the two hexagrams. It asks for source-based reasoning and keeps cited passages separate from inference. YiDuan does **not** send anything to an AI service automatically.

## Preview

<p align="center"><img src="docs/images/journal.png" alt="YiDuan guided manual casting screen, without personal data or book scans" width="520"></p>

**Try the browser version:** [yangrkai.github.io/YiDuan](https://yangrkai.github.io/YiDuan/). It supports manual casting, calculations, browser-local records, and prompt-text export. Original book pages and the complete PDF package require the local edition below.

## Quick start

Requires **Python 3.10+**; Python 3.12 is used in CI. Node.js 22+ is needed only for development tests.

```sh
git clone https://github.com/YangRkai/YiDuan.git
cd YiDuan
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python server.py
```

Open **http://127.0.0.1:8765**. On Windows, use `py -3 -m venv .venv` and `.venv\Scripts\activate` instead. After setup, macOS users can double-click `启动求签手记.command`. Stop the server with Ctrl+C. To use another port: `python server.py --port 8766`.

The journal and hexagram calculations work without a book. Install the supported PDF locally to enable original-page reading and complete PDF exports. The interface and AI prompts are currently Chinese; the documentation is bilingual. English UI is a contribution opportunity.

### Add your own book

This repository contains **no book PDF, scans, or personal casting records**. Supply your own legally obtained copy of the supported edition:

> 《高岛易断》占断破解, 中央编译出版社, 2010. 高岛嘉右卫门著 · 王治本译 · 曾子恒校. 441 PDF pages.

```sh
python scripts/install-book.py "/path/to/your/book.pdf"
```

The installer checks the edition fingerprint before copying to `dist/pdf/book.pdf`. The 64 chapter ranges were checked against contents pages 5–10. Printed page numbers and PDF page numbers differ by two. A different edition or scan requires a new verified page index; renaming a different PDF is insufficient. See [book integration](docs/BOOK.md).

### Export for an AI

1. Complete a casting or open a saved record.
2. Select **导出 AI 解读资料包** (export AI interpretation package).
3. Select **保存完整资料 PDF** (save complete PDF).
4. Download the generated file, or find it in `output/pdf/`.
5. Give that single file to an AI that can read PDFs.

The first pages contain searchable Chinese prompt text. The original and resulting chapters follow, copied directly from your PDF with bookmarks. You do not need to find pages or take screenshots yourself. The macOS copy button writes to the system clipboard and verifies the text; other systems offer a keyboard-copy fallback.

## How it works

This is the method implemented by YiDuan, rather than a claim that all I Ching traditions use the same ritual.

1. Write one question and select the **person performing the casting**.
2. Hold all 49 sticks near the brow and focus on the question. Follow the breathing/hand separation instructions in the app. Breathe comfortably; do not force prolonged breath holding.
3. Reunite all 49 sticks before every round. Enter the designated hand's actual count, an integer from 1 to 48. The other hand is `49 − count`.
4. Use the three counts as follows:

| Round | Male caster | Female caster | Calculation |
| --- | --- | --- | --- |
| 1 | Left hand | Right hand | Count mod 8 → **upper** trigram |
| 2 | Right hand | Left hand | Count mod 8 → **lower** trigram |
| 3 | Left hand | Right hand | Count mod 6 → moving line, counted **bottom to top** |

Remainder 0 means 8 for trigrams and 6 for lines. Trigram order: **Qian 1, Dui 2, Li 3, Zhen 4, Xun 5, Kan 6, Gen 7, Kun 8**. Hexagram numbers use the separate **King Wen sequence**.

**Example:** counts `22, 22, 25` give upper Kan (6), lower Kan (6), and line 1. The original is **29, Kan / The Abysmal Water**. Changing only its bottom yin line to yang changes the lower trigram from Kan to Dui, yielding **60, Jie / Limitation**. The other five lines remain unchanged.

## Privacy and data

The server listens only on `127.0.0.1`. PDF rendering, caching, and assembly happen on your computer. Questions, notes, and drafts are stored in that browser's localStorage; browser profiles and ports have separate data. Clearing site data removes them, so export a JSON backup periodically.

Local storage, JSON backups, and exported PDFs are currently **unencrypted**. Local processing does not imply password protection. Sharing an exported PDF with an external AI is your own explicit action. Private files, generated packages, the book, virtual environments, and caches are excluded from Git.

## Development

```sh
node --test tests/*.test.cjs
python -m unittest discover -s tests -p 'test_*.py'
```

Calculation tests cover all **64 original hexagrams and 384 single-line transformations**. PDF tests use generated fixtures so CI can run without redistributing the book; optional integration checks use your local copy.

```text
dist/          Browser UI, calculation engine, storage, prompts, page index
server.py      Local HTTP server, original-page rendering, macOS clipboard
bundle.py      Prompt layout and unmodified chapter-page assembly
scripts/       Book validation/installation and page-index generation
tests/         Calculation, storage, prompts, PDFs, and clipboard tests
docs/          Book integration, architecture, and product visuals
```

## Help shape YiDuan

Contributions are welcome: English UI and prompts, additional verified book editions, portable clipboard support, accessibility improvements, and casting-history visualizations. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [roadmap](docs/ROADMAP.md). If the workflow is useful to you, a star helps others discover it.

## License and source material

The program and original project documentation are licensed under [MIT](LICENSE). Third-party book content is **not** covered by this license and is not distributed here. YiDuan is a tool for cultural study and personal reflection; its outputs are not guarantees about future events.
