# oasislivingroom

Oasis 沉浸式客厅 · 1994–2025

[在线参观和留言](https://oasis-room-d2gls5eole320644e-1588735743.tcloudbaseapp.com/) · [直接打开留言簿](https://oasis-room-d2gls5eole320644e-1588735743.tcloudbaseapp.com/?guestbook=1)

双击 `index.html` 可以离线参观。拖动视角，滚轮或双指缩放。切换年份、时间与天气，点击房间里的物件探索乐队往事。离线版的留言按钮会打开在线客厅。

## 本地构建

使用 Node.js 运行 `npm ci` 和 `npm run build`。项目的图像和样式都内嵌在生成的 HTML 中。

- `src` 包含前端源码。
- `assets` 保存展馆图片。
- `cloudbase` 包含留言云函数源码和 PostgreSQL 初始建表脚本。云函数依赖云端配置的环境变量，部署凭据与管理入口单独保存。
- 展馆内的乐队照片、专辑封面等素材归各自权利人所有。
