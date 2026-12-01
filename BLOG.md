# BlueDream 维护说明

博客使用 Astro 和开源主题 Fuwari，部署地址为 `https://bluepillowman.github.io/`。模板原有的 Markdown 示例存放在 `docs/fuwari-examples/`。

## 本地预览

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm build
corepack pnpm preview
```

日常修改可用 `corepack pnpm dev`。使用 `corepack pnpm build && corepack pnpm preview` 检查真实 Pagefind 站内搜索、RSS 与 Sitemap。

## 发布笔记

将 Markdown 文件放在 `src/content/posts/`，也可以执行 `corepack pnpm new-post my-post`。填写标题、日期、摘要和分类即可。将 `draft` 设为 `true` 后，草稿只出现在开发环境。文章评论使用文章路径标识，改名可能改变关联的讨论串。

## 更新作者区与友链

在 `src/blog-settings.ts` 填写对外公开的资料：

- `author` 保存昵称、GitHub 用户名、本地头像路径 `avatar`、签名、大学和专业。
- `blogLinks` 保存博客名称、链接、GitHub 用户名、可选本地 `avatar`、可选大学头衔 `university` 与简介。建议将常用头像缓存到 `public/friends/`，避免外部图床在部分网络下加载超时。

## 字体、标志与动效

- **字体体系**：西文使用本地自托管的 `@fontsource-variable/space-grotesk` 与 `@fontsource-variable/plus-jakarta-sans`，中文按需加载 `LXGW WenKai Screen`（均为免费商用 SIL OFL 1.1 协议）；首页标题采用纯 CSS Wireframe 描边动画（`.fx-contour`）。
- **品牌标志**：导航栏 Logo 与站内 Favicon 由 `src/components/BrandLogo.astro` 与 `public/favicon/icon.svg` 统一维护。
- **粒子背景与桌宠**：全屏粒子由 `src/scripts/particles.ts` 绘制；底部 `64×64` 高像素 Q 版 Oracle 像素桌宠由 `src/components/OraclePet.astro`、`src/scripts/oracle-pet.ts` 与 `public/pets/` 精灵表实现，支持拖拽抛投、叠叠乐、复制代码反应、四连击极光彩蛋以及左下角休息开关。

## 留言系统（Giscus）

评论存储于公开仓库 `bluepillowman/pillow-dream-comments` 的 Discussions（General 分类），输入框和讨论卡片使用 `public/giscus/glass-light.css` 与 `public/giscus/glass-dark.css` 液态玻璃定制主题。`src/blog-settings.ts` 默认启用 Giscus；如需临时关闭，可在环境变量中设置 `PUBLIC_GISCUS_ENABLED=0`。部署时将 `SITE_URL` 设为 `https://bluepillowman.github.io/`。

## GitHub Pages 自动部署

推送到源码仓库 `bluepillowman/bluepillowman.github.io` 的 `main` 分支后，`.github/workflows/deploy.yml` 会自动安装依赖、构建含 Pagefind 搜索索引的 `./dist` 产物，并发布到 `https://bluepillowman.github.io/`。
