# Local book integration / 本机原书接入

The program is MIT-licensed. The commercial source book is not included, not licensed by this project, and must not be added to pull requests, screenshots, CI fixtures, or releases.

程序采用 MIT 许可证；商业原书不随项目分发，也不属于本项目的许可证。请勿在 PR、公开截图、测试数据或 Release 中加入扫描书页。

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

The installer refuses a mismatched scan and refuses to overwrite a different existing PDF. Existing matching copies are reused. Your book remains in `dist/pdf/book.pdf`, which is ignored by Git. The app can start without this file; original-page reading and complete PDF exports need it.

安装器拒绝版本不符的扫描本，也不会覆盖已有的其他 PDF；相同原书会复用。文件保存在 Git 忽略的 `dist/pdf/book.pdf`。程序无需原书也能启动；原页阅读和完整资料导出需要此文件。

## Additional editions / 新增版本

A new edition needs its own fingerprint, page count, bibliography, and complete checked chapter boundaries. Verify all 64 starts and ends against the actual contents and chapter headers. Update `scripts/build-book.py`, regenerate the browser/index files, and adjust the current fixed page-count validation in `server.py`. Include only page metadata and generated test fixtures in a PR. Source-book files and excerpts remain local.

新增版本需要文件指纹、页数、书目信息和完整核对的 64 卦范围；不能直接套用现有页码。按原目录和章标题逐项核对起止页，修改 `scripts/build-book.py`，重新生成索引，并更新 `server.py` 的页数限制。PR 只包含页码元数据和自行生成的测试文件，原书及摘录留在本机。

## Cache / 缓存

Page images are cached in `tmp/page-cache/`. If you intentionally switch editions after updating the index, stop the server and remove only this generated cache before restarting. Existing exported files do not change automatically.

原页图像缓存在 `tmp/page-cache/`。完成新版本索引后切换原书时，请停止服务，只清除这份生成缓存，再重启。已有资料包不会自动改变。
