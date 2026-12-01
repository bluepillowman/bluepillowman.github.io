---
title: BlueDream 开站记录
published: 2026-12-02
description: 记录基于 Astro 与 Fuwari 搭建个人博客、定制液态玻璃与 Oracle 像素桌宠的过程。
image: ../../assets/images/blue-hour.webp
tags: [Astro, 博客]
category: 项目笔记
draft: false
lang: zh_CN
---

把写过的代码、课程推导和折腾过程收拢到一个静态站点里，这就是 **BlueDream** 的起点。

## 站点构成

站点基于 [Astro](https://astro.build/) 与开源主题 [Fuwari](https://github.com/saicaca/fuwari) 定制，全部页面构建为静态产物并通过 GitHub Pages 托管：

- **字体、音乐与灵动岛**：西文标题与正文分别采用免费开源的 `Space Grotesk` 与 `Plus Jakarta Sans`，中文引入随站构建的 `Noto Sans SC`；首屏集成迷你胶片播放器（支持本地曲目与网易云歌单），滚动页面时顶部导航栏会自动衔接播放胶囊。
- **RGB 色散液态玻璃与粒子轨道**：卡片边缘使用 Canvas 法线贴图配合 SVG 三通道色散位移滤镜实现折射质感，背景由自定义 `<blog-particle-scene>` 绘制全屏连线粒子、连接标题与播放器的流光轨道及水波纹交互。
- **页面底部 32×32 Q 版像素搭档**：视口底部驻留着戴黑色耳机的 32×32 Q 版 Navi 与重绘黑曜浮游机，支持拖拽抛投、上下叠叠乐、复制文本触发全息终端以及 9 套夸张符号化像素表情；播放音乐时 Navi 会同步戴着亮灯耳机闭眼律动、浮游机也会切出像素均衡器，左下角胶囊可随时切换休息状态。
- **搜索与留言**：站内检索由 `Pagefind` 在构建期生成离线索引；首页与每篇文章底部的留言区通过 `Giscus` 绑定到公开仓库的 GitHub Discussions，并配套了明暗液态玻璃主题样式。

接下来会陆续整理数据结构、数字逻辑实验以及手头小工具的笔记。如果发现排版或功能问题，欢迎直接在下方留言。
