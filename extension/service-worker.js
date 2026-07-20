const MAX_HISTORY_ITEMS = 20000;
const MAX_VISIBLE_RESULTS = 6;
const ALLOWED_URL = /^(https?:\/\/|file:\/\/|chrome:\/\/)/i;

let indexCache = null;
let indexPromise = null;
let requestSerial = 0;
let currentDefault = null;

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

const CHROME_PAGE_DEFINITIONS = [
  {
    title: "扩展程序",
    url: "chrome://extensions/",
    aliases: "extensions extension ext plugins addons 扩展 插件 扩展管理 开发者模式",
    description: "管理、启用、停用和重新加载扩展程序",
    priority: 1000
  },
  {
    title: "Chrome 设置",
    url: "chrome://settings/",
    aliases: "settings setting preferences prefs config options 设置 偏好 配置",
    description: "打开 Chrome 主设置页面",
    priority: 970
  },
  {
    title: "下载内容",
    url: "chrome://downloads/",
    aliases: "downloads download files dl 下载 下载记录 文件",
    description: "查看和管理下载记录",
    priority: 950
  },
  {
    title: "历史记录",
    url: "chrome://history/",
    aliases: "history visited visits browsing history 历史 浏览记录 访问记录",
    description: "查看 Chrome 浏览历史",
    priority: 940
  },
  {
    title: "书签管理器",
    url: "chrome://bookmarks/",
    aliases: "bookmarks bookmark favorites fav 书签 收藏 收藏夹",
    description: "查看、搜索和整理书签",
    priority: 930
  },
  {
    title: "密码管理器",
    url: "chrome://password-manager/passwords",
    aliases: "password passwords passkey credentials login 密码 口令 登录 凭据 通行密钥",
    description: "管理已保存的密码和通行密钥",
    priority: 920
  },
  {
    title: "清除浏览数据",
    url: "chrome://settings/clearBrowserData",
    aliases: "clear browsing data cache cookies cleanup 清除 浏览数据 缓存 cookie",
    description: "清除缓存、Cookie 和历史记录",
    priority: 910
  },
  {
    title: "网站设置",
    url: "chrome://settings/content/all",
    aliases: "site settings permissions content cookies javascript camera microphone 网站设置 权限 内容设置",
    description: "管理各网站的权限和存储数据",
    priority: 900
  },
  {
    title: "隐私和安全",
    url: "chrome://settings/privacy",
    aliases: "privacy security safe browsing tracking protection 隐私 安全 安全浏览",
    description: "打开隐私和安全设置",
    priority: 890
  },
  {
    title: "搜索引擎",
    url: "chrome://settings/searchEngines",
    aliases: "search engines site search keyword 搜索引擎 站内搜索 关键词",
    description: "管理默认搜索引擎和站内搜索快捷方式",
    priority: 880
  },
  {
    title: "性能设置",
    url: "chrome://settings/performance",
    aliases: "performance memory saver energy saver speed memory 性能 内存 节能 内存节省",
    description: "管理内存节省和节能模式",
    priority: 870
  },
  {
    title: "语言设置",
    url: "chrome://settings/languages",
    aliases: "languages language translate spell check 语言 翻译 拼写检查",
    description: "管理语言、翻译和拼写检查",
    priority: 860
  },
  {
    title: "自动填充和密码",
    url: "chrome://settings/autofill",
    aliases: "autofill address payment card passwords 自动填充 地址 付款 信用卡",
    description: "管理地址、付款方式和自动填充",
    priority: 850
  },
  {
    title: "外观设置",
    url: "chrome://settings/appearance",
    aliases: "appearance theme font toolbar home 外观 主题 字体 工具栏 主页",
    description: "管理主题、字体和工具栏外观",
    priority: 840
  },
  {
    title: "关于 Chrome",
    url: "chrome://settings/help",
    aliases: "about chrome update help version upgrade 关于 更新 帮助 升级",
    description: "查看版本并检查 Chrome 更新",
    priority: 830
  },
  {
    title: "实验性功能",
    url: "chrome://flags/",
    aliases: "flags experiments experimental features labs 实验 功能 开关",
    description: "查看 Chrome 实验性功能开关",
    priority: 820
  },
  {
    title: "版本信息",
    url: "chrome://version/",
    aliases: "version build revision command line profile path user agent 版本 构建 命令行 配置目录",
    description: "查看版本、命令行参数和配置目录",
    priority: 810
  },
  {
    title: "系统信息",
    url: "chrome://system/",
    aliases: "system diagnostics info logs 系统 诊断 信息 日志",
    description: "查看 Chrome 和操作系统诊断信息",
    priority: 800
  },
  {
    title: "GPU 信息",
    url: "chrome://gpu/",
    aliases: "gpu graphics hardware acceleration rendering webgl 显卡 图形 硬件加速 渲染",
    description: "查看图形功能和硬件加速状态",
    priority: 790
  },
  {
    title: "组件",
    url: "chrome://components/",
    aliases: "components component updater modules 组件 更新模块",
    description: "查看并更新 Chrome 内置组件",
    priority: 780
  },
  {
    title: "策略",
    url: "chrome://policy/",
    aliases: "policy policies enterprise managed organization 策略 企业 管理 组织",
    description: "查看浏览器当前应用的管理策略",
    priority: 770
  },
  {
    title: "标签页丢弃",
    url: "chrome://discards/",
    aliases: "discards tabs memory unload freeze lifecycle 标签页 内存 丢弃 冻结",
    description: "查看标签页内存状态并手动丢弃标签页",
    priority: 760
  },
  {
    title: "检查设备",
    url: "chrome://inspect/",
    aliases: "inspect devices devtools debug remote debugging usb 检查设备 开发者工具 调试 远程调试",
    description: "检查页面、扩展和远程设备",
    priority: 750
  },
  {
    title: "网络日志导出",
    url: "chrome://net-export/",
    aliases: "net export network log netlog capture 网络 日志 导出 抓取",
    description: "捕获并导出 Chrome 网络事件日志",
    priority: 740
  },
  {
    title: "同步内部状态",
    url: "chrome://sync-internals/",
    aliases: "sync internals account synchronization 同步 内部状态 账号",
    description: "查看 Chrome 同步引擎状态",
    priority: 730
  },
  {
    title: "Service Worker",
    url: "chrome://serviceworker-internals/",
    aliases: "service worker workers offline pwa background 服务工作线程 后台 离线",
    description: "查看已注册的 Service Worker",
    priority: 720
  },
  {
    title: "Omnibox 调试",
    url: "chrome://omnibox/",
    aliases: "omnibox address bar autocomplete url bar 地址栏 自动完成 联想",
    description: "调试 Chrome 地址栏自动完成结果",
    priority: 710
  },
  {
    title: "所有 Chrome 内置地址",
    url: "chrome://chrome-urls/",
    aliases: "chrome urls internal pages all list 内置地址 特殊路径 全部 页面列表",
    description: "显示当前 Chrome 版本支持的全部内置页面",
    priority: 100
  }
];

const CHROME_PAGES = CHROME_PAGE_DEFINITIONS.map((page) => ({
  ...page,
  normalizedTitle: normalizeText(page.title),
  normalizedUrl: normalizeText(page.url),
  normalizedAliases: normalizeText(page.aliases),
  normalizedDescription: normalizeText(page.description)
}));

const ALL_CHROME_URLS_PAGE = CHROME_PAGES.find(
  (page) => page.url === "chrome://chrome-urls/"
);

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function displayHost(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname || parsed.protocol.replace(":", "");
  } catch {
    return url;
  }
}

function flattenBookmarks(nodes, path = [], output = []) {
  for (const node of nodes) {
    const nextPath = node.children ? [...path, node.title].filter(Boolean) : path;

    if (node.url && ALLOWED_URL.test(node.url)) {
      output.push({
        url: node.url,
        title: node.title || displayHost(node.url),
        folder: path.filter(Boolean).join(" / "),
        isBookmark: true,
        visitCount: 0,
        typedCount: 0,
        lastVisitTime: node.dateLastUsed || node.dateAdded || 0
      });
    }

    if (node.children) {
      flattenBookmarks(node.children, nextPath, output);
    }
  }

  return output;
}

function mergeItems(bookmarks, historyItems) {
  const byUrl = new Map();

  for (const item of historyItems) {
    if (!item.url || !ALLOWED_URL.test(item.url)) continue;

    byUrl.set(item.url, {
      url: item.url,
      title: item.title || displayHost(item.url),
      folder: "",
      isBookmark: false,
      visitCount: item.visitCount || 0,
      typedCount: item.typedCount || 0,
      lastVisitTime: item.lastVisitTime || 0
    });
  }

  for (const bookmark of bookmarks) {
    const existing = byUrl.get(bookmark.url);
    if (existing) {
      existing.title = bookmark.title || existing.title;
      existing.folder = bookmark.folder;
      existing.isBookmark = true;
      existing.lastVisitTime = Math.max(existing.lastVisitTime, bookmark.lastVisitTime);
    } else {
      byUrl.set(bookmark.url, bookmark);
    }
  }

  return [...byUrl.values()].map((item) => ({
    ...item,
    normalizedTitle: normalizeText(item.title),
    normalizedUrl: normalizeText(item.url),
    normalizedFolder: normalizeText(item.folder)
  }));
}

async function buildIndex() {
  const [bookmarkTree, historyItems] = await Promise.all([
    chrome.bookmarks.getTree(),
    chrome.history.search({
      text: "",
      startTime: 0,
      maxResults: MAX_HISTORY_ITEMS
    })
  ]);

  return mergeItems(flattenBookmarks(bookmarkTree), historyItems);
}

async function ensureIndex() {
  if (indexCache) return indexCache;
  if (!indexPromise) {
    indexPromise = buildIndex()
      .then((items) => {
        indexCache = items;
        return items;
      })
      .finally(() => {
        indexPromise = null;
      });
  }
  return indexPromise;
}

function invalidateIndex() {
  indexCache = null;
}

const BOUNDARY = /[\s\-_/.:?&=#%]/;

function scoreSubsequence(needle, haystack) {
  if (!needle) return 0;
  if (!haystack || needle.length > haystack.length) return Number.NEGATIVE_INFINITY;

  const exactAt = haystack.indexOf(needle);
  let best = Number.NEGATIVE_INFINITY;

  if (exactAt >= 0) {
    const boundaryBonus = exactAt === 0 || BOUNDARY.test(haystack[exactAt - 1]) ? 100 : 0;
    best = 950 + needle.length * 45 + boundaryBonus - exactAt * 0.6;
  }

  let start = haystack.indexOf(needle[0]);
  let startsChecked = 0;

  while (start >= 0 && startsChecked < 24) {
    let score = 24;
    let previous = start;
    let matched = true;

    if (start === 0 || BOUNDARY.test(haystack[start - 1])) score += 55;
    score -= start * 0.45;

    for (let i = 1; i < needle.length; i += 1) {
      const next = haystack.indexOf(needle[i], previous + 1);
      if (next < 0) {
        matched = false;
        break;
      }

      const gap = next - previous - 1;
      score += gap === 0 ? 34 : 13 - Math.min(gap * 1.7, 28);
      if (next === 0 || BOUNDARY.test(haystack[next - 1])) score += 28;
      previous = next;
    }

    if (matched) {
      score -= (previous - start - needle.length + 1) * 0.25;
      best = Math.max(best, score);
    }

    start = haystack.indexOf(needle[0], start + 1);
    startsChecked += 1;
  }

  return best;
}

function recencyScore(timestamp) {
  if (!timestamp) return 0;
  const ageDays = Math.max(0, (Date.now() - timestamp) / 86400000);
  return 180 / (1 + ageDays / 30);
}

function baseRankingScore(item) {
  return (
    (item.isBookmark ? 180 : 0) +
    Math.log1p(item.visitCount) * 25 +
    Math.log1p(item.typedCount) * 38 +
    recencyScore(item.lastVisitTime)
  );
}

function fuzzyScore(query, item) {
  const normalizedQuery = normalizeText(query).trim();
  if (!normalizedQuery) return baseRankingScore(item);

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  let total = 0;

  for (const token of tokens) {
    const titleScore = scoreSubsequence(token, item.normalizedTitle);
    const urlScore = scoreSubsequence(token, item.normalizedUrl);
    const folderScore = scoreSubsequence(token, item.normalizedFolder);
    const bestFieldScore = Math.max(
      titleScore * 2.15,
      urlScore * 1.28,
      folderScore * 0.82
    );

    if (!Number.isFinite(bestFieldScore)) return Number.NEGATIVE_INFINITY;
    total += bestFieldScore;
  }

  if (item.normalizedTitle.includes(normalizedQuery)) total += 520;
  if (item.normalizedUrl.includes(normalizedQuery)) total += 300;

  return total + baseRankingScore(item);
}

function chromePageScore(query, page) {
  const normalizedQuery = normalizeText(query).trim();
  if (!normalizedQuery) return page.priority;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  let total = 0;

  for (const token of tokens) {
    const titleScore = scoreSubsequence(token, page.normalizedTitle);
    const aliasScore = scoreSubsequence(token, page.normalizedAliases);
    const urlScore = scoreSubsequence(token, page.normalizedUrl);
    const descriptionScore = scoreSubsequence(token, page.normalizedDescription);
    const bestFieldScore = Math.max(
      titleScore * 2.35,
      aliasScore * 1.95,
      urlScore * 1.45,
      descriptionScore * 0.9
    );

    if (!Number.isFinite(bestFieldScore)) return Number.NEGATIVE_INFINITY;
    total += bestFieldScore;
  }

  if (page.normalizedTitle.includes(normalizedQuery)) total += 600;
  if (page.normalizedAliases.includes(normalizedQuery)) total += 430;
  if (page.normalizedUrl.includes(normalizedQuery)) total += 350;

  return total + page.priority * 0.25;
}

function rankChromePages(query) {
  return CHROME_PAGES
    .map((page) => ({ page, score: chromePageScore(query, page) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort((left, right) => right.score - left.score)
    .slice(0, MAX_VISIBLE_RESULTS)
    .map(({ page }) => page);
}

function parseInput(text) {
  const trimmed = text.trim();
  const lowered = trimmed.toLowerCase();

  if (trimmed.startsWith(":")) {
    return { mode: "chrome", query: trimmed.slice(1).trim() };
  }

  if (lowered.startsWith("b:")) {
    return { mode: "bookmarks", query: trimmed.slice(2).trim() };
  }
  if (lowered.startsWith("h:")) {
    return { mode: "history", query: trimmed.slice(2).trim() };
  }
  return { mode: "all", query: trimmed };
}

function rankItems(items, input) {
  const { mode, query } = parseInput(input);

  return items
    .filter((item) => {
      if (mode === "bookmarks") return item.isBookmark;
      if (mode === "history") return item.visitCount > 0 || item.typedCount > 0;
      return true;
    })
    .map((item) => ({ item, score: fuzzyScore(query, item) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_VISIBLE_RESULTS)
    .map(({ item }) => item);
}

function resultDescription(item) {
  const title = escapeXml(item.title || displayHost(item.url));
  const host = escapeXml(displayHost(item.url));
  const source = item.isBookmark ? "★ bookmark" : "◷ history";
  const folder = item.folder ? ` · ${escapeXml(item.folder)}` : "";

  return `<match>${title}</match> <dim>— ${host} · ${source}${folder}</dim>`;
}

function chromePageDescription(page) {
  return `<match>${escapeXml(page.title)}</match> <dim>— ${escapeXml(page.url)} · ${escapeXml(page.description)}</dim>`;
}

async function updateSuggestions(text, suggest) {
  const serial = ++requestSerial;

  try {
    const parsedInput = parseInput(text);

    if (parsedInput.mode === "chrome") {
      const results = rankChromePages(parsedInput.query);
      if (serial !== requestSerial) return;

      if (!results.length) {
        currentDefault = { input: text, url: ALL_CHROME_URLS_PAGE.url };
        await chrome.omnibox.setDefaultSuggestion({
          description: `<match>没有匹配的内置页面</match> <dim>— 回车打开 ${escapeXml(ALL_CHROME_URLS_PAGE.url)}</dim>`
        });
        suggest([]);
        return;
      }

      currentDefault = { input: text, url: results[0].url };
      await chrome.omnibox.setDefaultSuggestion({
        description: chromePageDescription(results[0])
      });

      suggest(
        results.slice(1).map((page) => ({
          content: page.url,
          description: chromePageDescription(page)
        }))
      );
      return;
    }

    const items = await ensureIndex();
    if (serial !== requestSerial) return;

    const results = rankItems(items, text);
    if (!results.length) {
      const searchQuery = parseInput(text).query.trim();
      currentDefault = searchQuery
        ? { input: text, searchQuery }
        : null;

      await chrome.omnibox.setDefaultSuggestion({
        description: searchQuery
          ? `<match>Search</match> <dim>${escapeXml(searchQuery)} with Chrome's default search engine</dim>`
          : "<dim>Type to fuzzy-search bookmarks and history</dim>"
      });
      suggest([]);
      return;
    }

    currentDefault = { input: text, url: results[0].url };
    await chrome.omnibox.setDefaultSuggestion({
      description: resultDescription(results[0])
    });

    suggest(
      results.slice(1).map((item) => ({
        content: item.url,
        description: resultDescription(item)
      }))
    );
  } catch (error) {
    console.error("OmniFZF search failed", error);
    currentDefault = null;
    await chrome.omnibox.setDefaultSuggestion({
      description: "<dim>OmniFZF could not read the local index</dim>"
    });
    suggest([]);
  }
}

function reportActionFailure(label, error) {
  console.error(`OmniFZF ${label} failed`, error);
}

function navigate(url, disposition) {
  if (!ALLOWED_URL.test(url)) return;

  let action;
  if (disposition === "newForegroundTab") {
    action = chrome.tabs.create({ url, active: true });
  } else if (disposition === "newBackgroundTab") {
    action = chrome.tabs.create({ url, active: false });
  } else {
    action = chrome.tabs.update({ url });
  }

  // Start the Chrome API call synchronously inside onInputEntered. This matters
  // for Manifest V3 service workers and for the special first/default row.
  void action.catch((error) => reportActionFailure("navigation", error));
}

function searchWithDefaultProvider(query, disposition) {
  const text = String(query ?? "").trim();
  if (!text) return;

  const action = chrome.search.query({
    text,
    disposition: disposition === "currentTab" ? "CURRENT_TAB" : "NEW_TAB"
  });
  void action.catch((error) => reportActionFailure("default search", error));
}

function sameSubmittedInput(left, right) {
  return normalizeText(left).trim() === normalizeText(right).trim();
}

function handleInputEntered(text, disposition) {
  const submittedText = String(text ?? "");

  // Non-default suggestions place their URL in SuggestResult.content.
  if (ALLOWED_URL.test(submittedText)) {
    navigate(submittedText, disposition);
    return;
  }

  const parsedInput = parseInput(submittedText);

  // Colon mode uses a static local catalog of Chrome's built-in pages. The
  // first/default row has no SuggestResult.content, so resolve it directly
  // from the submitted query just like bookmark/history default results.
  if (parsedInput.mode === "chrome") {
    const [bestPage] = rankChromePages(parsedInput.query);
    navigate((bestPage || ALL_CHROME_URLS_PAGE).url, disposition);
    return;
  }

  // The first row is a Chrome DefaultSuggestResult and cannot carry a content
  // value. Resolve it synchronously from the in-memory index instead of relying
  // on asynchronous state left by onInputChanged.
  if (indexCache) {
    const [bestMatch] = rankItems(indexCache, submittedText);
    if (bestMatch) {
      navigate(bestMatch.url, disposition);
      return;
    }
  }

  // Fallback for the narrow interval after a suggestion was rendered but before
  // an invalidated index has rebuilt. Capture only the matching input snapshot.
  const defaultSnapshot = currentDefault;
  if (defaultSnapshot && sameSubmittedInput(defaultSnapshot.input, submittedText)) {
    if (defaultSnapshot.url) {
      navigate(defaultSnapshot.url, disposition);
      return;
    }
    if (defaultSnapshot.searchQuery) {
      searchWithDefaultProvider(defaultSnapshot.searchQuery, disposition);
      return;
    }
  }

  // No local result is available: use Chrome's configured default provider.
  searchWithDefaultProvider(parsedInput.query, disposition);
}

chrome.omnibox.setDefaultSuggestion({
  description: "<dim>模糊搜索书签和历史 · 输入 : 搜索 Chrome 内置页面 · b:/h: 过滤</dim>"
});

chrome.omnibox.onInputStarted.addListener(() => {
  void ensureIndex();
});

chrome.omnibox.onInputChanged.addListener((text, suggest) => {
  void updateSuggestions(text, suggest);
});

chrome.omnibox.onInputEntered.addListener((text, disposition) => {
  handleInputEntered(text, disposition);
});

chrome.omnibox.onInputCancelled.addListener(() => {
  requestSerial += 1;
  currentDefault = null;
});

chrome.bookmarks.onCreated.addListener(invalidateIndex);
chrome.bookmarks.onRemoved.addListener(invalidateIndex);
chrome.bookmarks.onChanged.addListener(invalidateIndex);
chrome.bookmarks.onMoved.addListener(invalidateIndex);
chrome.history.onVisited.addListener(invalidateIndex);
chrome.history.onVisitRemoved.addListener(invalidateIndex);
