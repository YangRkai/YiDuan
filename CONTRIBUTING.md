# Contributing / 参与贡献

Thanks for helping make physical casting easier to record and review. Small, focused pull requests are welcome.

欢迎帮助大家更方便地记录和回看实体求签。请提交目标明确、范围集中的 PR。

## Get started / 开发准备

Follow the README installation steps. Run both suites before submitting:

按 README 安装环境，提交前运行：

```sh
node --test tests/*.test.cjs
python -m unittest discover -s tests -p 'test_*.py'
```

Node tests require no npm dependencies. Python tests use generated PDFs; a commercial book is not needed. Keep calculation/storage/prompt logic independent of UI where possible.

Node 测试无需 npm 依赖；Python 测试采用生成的 PDF，不需要商业原书。尽量保持计算、存储和提示词逻辑独立于界面。

## Useful contributions / 欢迎的方向

- English UI and prompts / 英文界面和提示词
- Verified edition metadata / 核对过的原书版本索引
- Cross-platform clipboard support / 跨平台剪贴板
- Keyboard and screen-reader improvements / 键盘及读屏体验
- Better source-based AI prompts / 更准确、依据明确的 AI 解读提示词
- Clear bug reports with reproducible steps / 可复现的问题报告

## Keep a PR reviewable / 方便审阅

Describe the problem, resulting behavior, and how you checked it. Use invented questions in examples. Never commit questions from a real person's journal, backup files, exported PDFs, book scans, credentials, or machine-specific paths. Check `git diff --cached` before publishing.

说明具体问题、修改后的行为和验证方式；示例使用虚构问题。不要提交真人手记、备份、导出 PDF、原书扫描、密钥或个人机器路径；发布前检查暂存的差异。

Trigram order and King Wen hexagram order are separate systems. Moving lines are counted from the bottom. Any algorithm change must include a regression test. Edition changes must follow [BOOK.md](docs/BOOK.md).

八卦取数序与六十四卦通行序不同，动爻从下往上数。算法修改必须附回归验证，原书版本变更按 [BOOK.md](docs/BOOK.md) 核对。
