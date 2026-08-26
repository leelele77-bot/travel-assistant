# LOVE TRAVEL

随身旅行助手：行程记录、备忘录、目的地指南、天气速查、花费记账、行程分享。
莫兰迪低饱和配色 · 无描边高级感设计。数据全部保存在你自己的设备里，无需注册账号，无需服务器。

## 怎么运行

双击项目文件夹里的 **启动服务器.bat**，然后浏览器打开 **http://localhost:8000** 即可使用。

（也可以用自己的方式：VS Code 安装 Live Server 插件后右键 index.html → Open with Live Server，效果相同。）

> 注意：不要直接双击 index.html 打开（file:// 方式下很多功能不可用），必须通过上面的服务器方式。

### 让手机也能用

- **正式使用（推荐）**：线上版本 https://leelele77-bot.github.io/travel-assistant/ ，手机可安装到桌面、可离线使用。
- **临时试用（同一 WiFi）**：双击 **手机访问.bat**，把窗口里显示的地址（如 http://192.168.x.x:8080）输入手机浏览器即可。注意：这种方式不能安装到桌面、不能离线。

## 怎么安装到手机 / 电脑

软件是 PWA（网页应用），可以像 App 一样安装：

- **安卓**：手机 Chrome 打开网址 → 右上角菜单 → 「安装应用 / 添加到主屏幕」
- **iPhone**：Safari 打开网址 → 分享按钮 → 「添加到主屏幕」
- **Windows**：Edge / Chrome 打开网址 → 地址栏右侧「安装」图标

安装后：图标是「雾蓝底 + 小男孩小女孩插画 + TRAVEL」，应用名显示 **LOVE TRAVEL**，可以离线使用（天气需要联网，断网时会显示离线数据）。

## 功能一览

| 功能 | 说明 |
|---|---|
| 行程 | 多个行程，按天分组；每条安排可填时间、地点、出行方式、备注、照片 |
| 天气 | 行程详情页自动显示目的地天气（Open-Meteo 免费服务，设置里可填和风天气密钥提升国内准确度） |
| 备忘录 | 文字 + 照片，支持搜索 |
| 指南 | 行前清单（新建行程自动生成，可勾选增删）+ 10 个目的地资料库（亚洲热门+港澳台，可编辑） |
| 记账 | 按天记花费（交通/住宿/餐饮/门票/购物/其他），自动汇总总花费和分类占比 |
| 分享 | 把行程生成一个网页文件发给家人朋友，对方浏览器打开即可查看（只读，可打印） |
| 备份 | 设置里一键导出全部数据（JSON 文件）/ 从备份恢复 |

## 数据安全（重要）

数据只存在本机浏览器的本地数据库里。请注意：

- **iPhone 长期不用可能被系统清理数据**，旅行前后请在「设置 → 数据备份」导出备份文件
- 换设备 / 换浏览器请先导出备份，再在新设备导入
- 清除浏览器数据（清除缓存/站点数据）会删除软件里的全部数据！

## 目录结构

```
index.html          页面外壳（唯一入口）
css/style.css       全部样式（莫兰迪配色 + 动效）
js/app.js           入口：开库、播种资料库、插画注入、路由、离线缓存
js/db.js            IndexedDB 本地数据库封装
js/router.js        哈希路由（#/trips 等）
js/utils.js         通用工具（日期、图片压缩、弹窗、提示、动效重播）
js/doodles.js       插画库（原创扁平插画精灵）
js/weather.js       天气（Open-Meteo 免费 / 和风天气可选）
js/share.js         行程分享网页生成
js/pages/           各页面（行程/详情/记账/备忘录/指南/设置）
js/data/seed-data.js 内置资料库内容 + 行前清单模板
fonts/              标题字体：站酷快乐体（OFL 免费可商用）
sw.js               离线缓存（修改代码发布前记得把 VERSION +1）
manifest.json       PWA 清单（应用名 LOVE TRAVEL）
tools/serve.ps1     内置迷你服务器
tools/serve-lan.cjs 手机局域网访问服务器
tools/make-icons.ps1 图标自动生成（雾蓝底+男孩女孩+TRAVEL）
ui-preview.html     UI 视觉预览页（评审用）
启动服务器.bat      双击运行软件
手机访问.bat        局域网手机访问
```

## 部署到 GitHub Pages

1. 注册 GitHub 账号，新建一个仓库（名字用英文，例如 travel-assistant）
2. 在本文件夹打开命令行，执行：
   ```
   git init
   git add .
   git commit -m "first version"
   git remote add origin https://github.com/你的用户名/travel-assistant.git
   git branch -M main
   git push -u origin main
   ```
3. 在 GitHub 仓库页面：Settings → Pages → Source 选 main 分支根目录 → Save
4. 约 1-2 分钟后，软件上线：`https://你的用户名.github.io/travel-assistant/`

以后每次改完代码发布：
1. 把 sw.js 里的 `VERSION` 加 1（如 v4 → v5）
2. 提交推送：
   ```
   git add .
   git commit -m "更新内容说明"
   git push
   ```
3. 手机上打开一次软件（会自动更新），关掉再开一次即完成更新

## 常见问题

- **改了代码没生效？** 浏览器按 Ctrl+Shift+R 强制刷新；还不行就在开发者工具 Application 里 Clear site data（注意：会清掉数据！先备份）
- **天气显示不出来？** 检查网络；目的地城市名要填对（如「大阪」「曼谷」）；不行就在设置里填和风天气密钥
- **图标想换？** 改 `tools/make-icons.ps1` 里的颜色值后重跑脚本，再部署（记得 sw.js VERSION +1）
- **资料库想加新国家？** 编辑 `js/data/seed-data.js`，按格式加 DESTINATIONS 和 GUIDE_ARTICLES 条目
