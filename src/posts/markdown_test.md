---
title: Markdown 排版测试
date: 2026-12-02
tags: test, markdown
lang: zh-CN
summary: 一篇用来检查文章页排版的测试文章：正文宽度、标题锚点、目录，以及 Markdown 的各种元素。
---
这是一篇测试文章，用来检查文章页的排版：正文宽度、标题锚点、目录，以及 Markdown 常见元素的样式。中文段落一行大约三十五个字，读起来不会太累；如果这一段在宽屏上一行就能读完半个屏幕，那说明宽度限制没有生效。

This paragraph is in English, to check the line length for Latin text. A comfortable reading measure is somewhere between sixty and seventy-five characters per line; much longer than that, and the eye has trouble finding the start of the next line.

## 正文宽度

正文限制在 40rem 左右，标题和日期也用同样的宽度，和 header 左边对齐。宽屏上，右边剩下的空间放目录；窄屏上，目录在正文上方。

### 中英文混排

在中文里夹一些 English words、数字 2026 和 `inline code`，看看行高和字体切换是否自然。链接长这样：[marked 的文档](https://marked.js.org/)。

### 长单词与长链接

超长的单词或链接不应该把页面撑宽：https://example.com/a/very/long/path/that/keeps/going/and/going/without/any/spaces/at/all

## 标题锚点

把鼠标移到任意一个二级或三级标题上，标题后面会出现 `#`。点它，地址栏就会变成指向这一节的链接，可以直接复制分享。手机上没有悬停，`#` 会一直显示。

### 重复的标题

### 重复的标题

上面两个标题文字相同，它们的锚点应该分别是 `#重复的标题` 和 `#重复的标题-2`，互不冲突。

## 代码

行内代码：`npm run dev`。代码块：

```js
// Rebuild when a post changes
fs.watch("src", { recursive: true }, () => {
    console.log("rebuilding…");
});
```

很长的一行代码应该在代码块内部横向滚动，而不是撑宽页面：

```bash
node build.js && echo "done" && echo "this line is intentionally very long so that it overflows the code block on narrow screens"
```

## 引用、列表和表格

> 写作是思考的延伸。
>
> 引用可以有多段。

无序列表：

- 第一项
- 第二项
  - 嵌套的一项
  - 嵌套的另一项
- 第三项

有序列表：

1. 写文章
2. 运行 `npm run dev` 预览
3. `git push` 发布

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 本地预览，自动重新构建 |
| `npm run build` | 构建到 `dist/` |
| `git push` | 发布到 GitHub Pages |

---

## 结尾

分隔线上面是最后一个普通小节。往下滚到底，上一篇 / 下一篇的卡片应该紧贴在 footer 上方，而不是挂在正文下面。
