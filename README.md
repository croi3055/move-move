# Just Move · 现在开始运动

Just Move 是一个用 ChatGPT 打包的 Skill，帮你减少开始运动前的阻力。

你可以把收藏在 B 站、小红书等平台的跟练视频，通过分享链接汇集到一个网页里。想运动时，先在自己的跟练页选好视频，再点开原平台直接看。这样就能绕过首页推荐，少一点被其他内容吸走注意力的机会。

**[下载 Just Move 安装包](https://raw.githubusercontent.com/croi3055/move-move/master/just-move.zip)** · [Skill 完整说明](skills/just-move/README.md) · [直接使用网页版](https://d1d-public.vercel.app/) · [网页版使用与部署](docs/web.md)

## 安装 Just Move

把下面两行发给支持安装 Skill、运行 Node.js 22+ 的 AI 助手：

```text
https://github.com/croi3055/move-move/tree/master/skills/just-move
安装这个 Skill 并运行，建立我的视频跟练页面。
```

如果 Coding Agent 无法读取 GitHub 链接，下载 [just-move.zip](https://raw.githubusercontent.com/croi3055/move-move/master/just-move.zip)，直接把压缩包拖进对话框，连同下面这句话一起发送。

```text
安装这个 Just Move Skill，并生成我的视频跟练网页。
```

选好风格、分类方式、页面名称和是否导入 B 站公开收藏夹后，AI 会生成一个独立的 HTML 文件。用浏览器打开就能添加跟练内容，不需要部署。点击封面或标题会跳转到原平台。

## 三款主题

![动森小岛、千禧甜心和暗黑荧光](skills/just-move/assets/styles.png)

## 怎么选？

- **[Just Move Skill](skills/just-move/README.md)**：自己定制页面，离线浏览清单，也可以把整页导出发给朋友。修改只保存在当前浏览器，换设备前记得导出。
- **[动一动网页版](https://d1d-public.vercel.app/)**：打开网址就能用，支持部分平台的页内播放。默认保存在本地，需要跨设备自动同步时可[自行部署并接入 Supabase](docs/web.md)。

本项目全部代码均由 AI 编写，感谢 Codex。代码采用 [MIT 许可证](LICENSE)。
