# BlueDream 维护说明

博客使用 Astro 和开源主题 Fuwari，部署在自定义域名 `https://bluedream.pro/`（GitHub Pages，`bluepillowman.github.io` 会 301 跳转到这里）。模板原有的 Markdown 示例存放在 `docs/fuwari-examples/`。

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
- `platformAccounts` 保存侧栏「其他平台」卡片的账号名称、账号标识和链接。
- `blogLinks` 保存博客名称、链接、GitHub 用户名、可选本地 `avatar`、可选大学头衔 `university` 与简介。建议将常用头像缓存到 `public/friends/`，避免外部图床在部分网络下加载超时。

## 字体、标志与动效

- **字体体系**：西文标题用 Space Grotesk，正文用 Plus Jakarta Sans。中文使用随站发布的 Noto Sans SC。
- **品牌标志**：导航栏 Logo 与站内 Favicon 由 `src/components/BrandLogo.astro` 与 `public/favicon/icon.svg` 统一维护。
- **粒子背景与桌宠**：全屏粒子由 `src/scripts/particles.ts` 绘制。`32×32` 黑色耳机 Q 版 Navi 与重绘黑曜棱镜飞碟位于 `src/components/OraclePet.astro`，素材保存在 `public/pets/`（含 9 套夸张符号化像素表情及听歌联动状态）。
- **音乐播放器**：在 `src/blog-settings.ts` 中可通过 `neteasePlaylists` 直接填入网易云歌单 ID 或歌单链接（保留迷你胶片与灵动岛版式，也支持 URL 参数 `?netease=歌单ID` 临时预览），或通过 `musicTracks` 配置本地音乐。播放时底栏 Navi 与飞碟会同步进入闭眼律动听歌与 EQ 模式。

## 留言系统（Giscus）

评论存储于公开仓库 `bluepillowman/pillow-dream-comments` 的 Discussions（General 分类），输入框和讨论卡片使用 `public/giscus/glass-light.css` 与 `public/giscus/glass-dark.css` 液态玻璃定制主题。`src/blog-settings.ts` 默认启用 Giscus；如需临时关闭，可在环境变量中设置 `PUBLIC_GISCUS_ENABLED=0`。部署时将 `SITE_URL` 设为 `https://bluedream.pro/`。

## GitHub Pages 自动部署

推送到源码仓库 `bluepillowman/bluepillowman.github.io` 的 `main` 分支后，`.github/workflows/deploy.yml` 会自动安装依赖、构建含 Pagefind 搜索索引的 `./dist` 产物，并发布到 `https://bluedream.pro/`。
