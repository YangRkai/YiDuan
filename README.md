<p align="center"><img src="docs/images/banner.svg" alt="YiDuan: physical ritual, transparent calculation, AI-ready context" width="100%"></p>

<h1 align="center">YiDuan · 易断</h1>
<p align="center">An I Ching journal for stick casting, side-by-side chapter reading, and AI handoff.</p>
<p align="center"><a href="README.zh-CN.md">简体中文</a> · <strong>English</strong> · <a href="#quick-start">Quick start</a> · <a href="#how-it-works">Casting method</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
<p align="center"><a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-65725b"></a> <img alt="No AI API key required" src="https://img.shields.io/badge/AI_API_key-not_required-924d40"> <img alt="Local processing" src="https://img.shields.io/badge/processing-local-65725b"></p>

**YiDuan keeps your question, casting numbers, chapter text, and interpretation context together.**

YiDuan guides a specific three-round, 49-stick method used with *Takashima Ekidan* (高岛易断). Enter the numbers you physically count; the app derives the original hexagram, highlights one moving line, and calculates the resulting hexagram. Read both chapters as selectable text and export one AI interpretation package.

## What makes it different

| Feature | What you get |
| --- | --- |
| Physical casting or on-screen sticks | Record three physical counts, or pause and reveal three randomly drawn counts on screen. Saved records identify on-screen casts. |
| All 384 single-line changes | The library lists six outcomes for every hexagram, with theoretical probabilities for on-screen casts. |
| Every calculation visible | Hand order, remainders, upper/lower trigrams, King Wen numbers, and six-line comparison. |
| Read both hexagrams together | Selectable text in a responsive layout. |
| Built-in chapter text | All 64 chapters include OCR transcription with printed page numbers. |
| A complete AI handoff | One TXT file with the question, counts, moving-line explanation, and both chapters. |
| Your own interpretation history | Draft recovery, searchable records, notes, validated JSON import/export, and corrupt-data recovery. |
| Local processing | No account, telemetry, cloud storage, model integration, or AI API key required. |
| Small, inspectable stack | Plain HTML/CSS/JavaScript with a Python PDF server; no frontend build step. |

The exported prompt tells the AI how the single line changes, which trigram changes, and how to compare the two hexagrams. It asks for source-based reasoning and keeps cited passages separate from inference. YiDuan does **not** send anything to an AI service automatically.

## Preview

<p align="center"><img src="docs/images/journal.png" alt="YiDuan guided manual casting screen" width="520"></p>

## Quick start

- **Use online** · [Open YiDuan](https://yangrkai.github.io/YiDuan/)
- **Use offline** · [Download the ZIP](https://github.com/YangRkai/YiDuan/archive/refs/heads/main.zip), extract it, and open `dist/index.html`. Alternatively run `python3 -m http.server --bind 127.0.0.1 --directory dist 8765` and browse to `http://127.0.0.1:8765`.

### Export for an AI

Finish a cast, select **导出 AI 解读资料包**, then download the TXT file or copy the package. It includes the question, counts, moving line, notes, and the text of both chapters.

### Source text

The 64 chapters were transcribed with OCR from the 2010 Central Compilation & Translation Press edition of *Takashima Ekidan*, translated by Wang Zhiben and edited by Zeng Ziheng. Each chapter groups its overview, six lines, topic readings, and examples. Footnotes and image captions appear separately. The TXT export uses the same sections and preserves printed page references. The transcription may still contain recognition and punctuation errors. Kan and Jie also have editorial sample notes.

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

Casting and TXT export run in the browser. Questions, notes, and drafts are stored in that browser's localStorage; browser profiles and ports have separate data. Clearing site data removes them, so export a JSON backup periodically.

Local storage, JSON backups, and TXT packages are currently **unencrypted**. Local processing does not imply password protection. Sharing an exported text package with an external AI is your own explicit action. Private files, generated packages, the book, virtual environments, and caches are excluded from Git.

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

The program and original project documentation are licensed under [MIT](LICENSE). The MIT license covers the software and original documentation. The source book text is third-party material. YiDuan is a tool for cultural study and personal reflection; its outputs are not guarantees about future events.
