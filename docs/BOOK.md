# Local book integration / 本机原书接入

The program is MIT-licensed. The original PDF and scanned images are kept out of Git and releases. The browser shows an OCR transcription of the indexed chapters and retains the printed page numbers. The transcription can contain recognition and reading-order errors. The MIT license does not cover the source book text.

程序采用 MIT 许可证。PDF 和扫描图片留在本机。网页显示对应 64 卦章节的 OCR 转录，保留书内页码；识别和排版顺序可能有误，书文不属于项目的 MIT 授权范围。

## Supported source / 已支持来源

- 《高岛易断》占断破解 · 中央编译出版社 · 2010
- 高岛嘉右卫门著 · 王治本译 · 曾子恒校
- 441 PDF pages; printed page +2 = PDF page.
- SHA-256: `ffd1c6832c784be26441e8352fbeee7555b07aef1c74ded2fea54d2c98134aff`
- Chapter index: `docs/book-pages.json`; browser metadata: `dist/book.js`.
- Contents pages 5–10 were visually checked. The title leaf between the two books is excluded from chapter 30. Chapter 64 excludes the afterword.

```sh
python scripts/install-book.py "/path/to/your/legally-obtained/book.pdf"
```

The installer and Python PDF endpoint are retained for local use with an existing scan. The browser interface uses the bundled transcription and exports a TXT package. Your original PDF remains in the ignored path `dist/pdf/book.pdf`.

本机仍保留原书安装器和 Python PDF 接口。浏览器界面使用内置转录文字，资料可导出为 TXT，无需安装扫描件。原 PDF 保存在 Git 忽略的 `dist/pdf/book.pdf`。

## Additional editions / 新增版本

A new edition needs its own fingerprint, page count, bibliography, and complete checked chapter boundaries. Verify all 64 starts and ends against the actual contents and chapter headers. Update `scripts/build-book.py`, regenerate the browser/index files, and adjust the current fixed page-count validation in `server.py`. Include only page metadata and generated test fixtures in a PR. Source-book files and excerpts remain local.

新增版本需要文件指纹、页数、书目信息和完整核对的 64 卦范围；不能直接套用现有页码。按原目录和章标题逐项核对起止页，修改 `scripts/build-book.py`，重新生成索引，并更新 `server.py` 的页数限制。PR 只包含页码元数据和自行生成的测试文件，原书及摘录留在本机。

## Cache / 缓存

Page images are cached in `tmp/page-cache/`. If you intentionally switch editions after updating the index, stop the server and remove only this generated cache before restarting. Existing exported files do not change automatically.

原页图像缓存在 `tmp/page-cache/`。完成新版本索引后切换原书时，请停止服务，只清除这份生成缓存，再重启。已有资料包不会自动改变。
