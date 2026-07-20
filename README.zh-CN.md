# OmniFZF

[English](README.md)

一个直接集成在 Chrome 地址栏中的、本地运行的键盘优先模糊查找器。

输入 `fz`，按下 `Tab`，即可在不离开地址栏的情况下模糊搜索书签、浏览历史以及常用的 `chrome://` 内置页面。

> OmniFZF 借鉴了 [fzf](https://github.com/junegunn/fzf) 的交互方式，但匹配器是独立编写的 JavaScript 实现，没有嵌入或复用 fzf 的二进制文件及源码。

## 功能

- 对书签标题、URL、目录和历史记录进行非连续字符模糊匹配
- 综合书签状态、访问次数、主动输入次数和最近访问时间排序
- `b:` 仅搜索书签
- `h:` 仅搜索历史记录
- `:` 模糊搜索常用 Chrome 内置页面
- 正确处理 Chrome 地址栏特殊的第一条默认候选
- 没有本地结果时调用当前默认搜索引擎
- 全部处理在本地完成，无遥测、无广告、无网络请求
- Manifest V3，零运行时依赖

## 使用

```text
fz → Tab
```

示例：

```text
gthb actflow    同时搜索书签和历史记录
b: paper        仅搜索书签
h: nature       仅搜索历史记录
: ext           打开 chrome://extensions/
: dwn           打开 chrome://downloads/
: pass          打开密码管理器
: gpu           打开 chrome://gpu/
```

字符不要求连续，例如 `gthb` 可以匹配 `github`。

## 从源码安装

1. 克隆或下载本仓库。
2. 打开 `chrome://extensions/`。
3. 开启“开发者模式”。
4. 点击“加载已解压的扩展程序”。
5. 选择 `extension/` 目录。

## 构建发布包

```bash
npm run check
npm run package
```

输出：

```text
dist/omnifzf-v0.2.0.zip
```

发布包会将 `manifest.json` 放在 ZIP 根目录，适合直接上传 Chrome Web Store。

## 隐私

OmniFZF 读取书签和浏览历史，仅用于本地模糊搜索。数据不会发送到任何服务器。详见 [PRIVACY.md](PRIVACY.md)。

## 当前限制

- Chrome 要求扩展先通过 Omnibox 关键词激活，因此必须输入 `fz` 并按 `Tab`，无法完全替换原生地址栏匹配器。
- 不同 Chrome 版本和操作系统支持的 `chrome://` 页面可能不同，目前目录采用人工维护。
- 当前索引缓存只保存在 Service Worker 内存中，Worker 被 Chrome 挂起后可能需要重建。

## 后续计划

参见 [ROADMAP.md](ROADMAP.md)。

## 许可证

MIT，详见 [LICENSE](LICENSE)。
