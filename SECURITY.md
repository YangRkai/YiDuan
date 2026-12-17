# Privacy and security / 隐私与安全

YiDuan runs a loopback-only local server. Keep it bound to `127.0.0.1`; it is not designed for public hosting. Do not expose it through a public tunnel. No questions, notes, or books are automatically uploaded.

YiDuan 仅提供本机服务，保持监听 `127.0.0.1`；当前版本不面向公网部署。不要通过公共隧道公开。程序不自动上传问题、心得或原书。

Records and drafts use browser localStorage without encryption. JSON backups and PDF exports are also unencrypted. Browser profile access or file access can reveal these contents. Do not mistake local processing for password protection.

记录和草稿使用未加密的浏览器 localStorage；JSON 备份及 PDF 资料包同样未加密。能访问浏览器配置或文件的人可能读取这些内容，本地处理不等于密码保护。

The public repository must contain only program code, original documentation, and invented examples. The book, question history, exports, cache, credentials, and local runtime paths are excluded. The Mac copy endpoint changes the system clipboard only after a user presses Copy in the local app.

公开仓库仅包含代码、原创文档和虚构示例，排除原书、私人手记、导出文件、缓存、凭据与个人运行路径。Mac 的复制接口在本机页面点击复制后写入系统剪贴板。

For a vulnerability, use the repository's private vulnerability reporting feature if available. Otherwise open an issue with a minimal, non-sensitive description and ask for a private follow-up. Never paste tokens, personal questions, or private PDFs into an issue.

发现漏洞请优先使用仓库的私密漏洞报告功能（若已开启）；否则提交不含敏感内容的简要问题描述，申请私下沟通。不要在 Issue 中粘贴令牌、私人问题或原书 PDF。
