# 来源、改动与许可

本项目是非官方、非商业的 DSH 适配，不是鹰角网络、Yostar 或上游项目的官方发布。仅供学习、研究及个人非商业娱乐。请勿销售含游戏数据或素材的版本、收费开服、投放广告或以此接受打赏。

## 代码

- **Stronghold Protocol**：Copyright © 2026 Stronghold-Protocol contributors。[sganggs/Stronghold-Protocol](https://github.com/sganggs/Stronghold-Protocol) · [源码基线 8c3c6696](https://github.com/sganggs/Stronghold-Protocol/tree/8c3c6696019b86a3c2340ff0382a557762913ea2) · [0.4.2 发行版](https://github.com/sganggs/Stronghold-Protocol/releases/tag/v0.4.2)。保留上游 [GPL 正文](game/LICENSE)、[版权与使用声明](game/NOTICE.md) 和 [第三方声明](game/THIRD-PARTY-NOTICES.md)，包括翻译贡献及附加许可。
- **修改说明（2026-12-23）**：`game/` 是运行所需的上游子集，不是原样镜像。适配修改了前端模块与资源地址、同源连接、回环服务授权、外部决策接口、依赖加载和对局运行方式；新增合成音效与出怪记录。外层提供 DSH 会话视图、模型席位、日志、配置备份及本地资源管理。不包含上游完整素材包、独立部署环境或开发者个人配置。
- **许可范围**：仓库原有 [MIT 许可](LICENSE) 仅适用于作者有权独立授权的原创适配代码，不覆盖上游或第三方作品。含上游的整套程序按 [GPL-3.0-or-later](COPYING) 分发，保留上游 [第 7 条附加许可](game/NOTICE.md)。分发者须保留相应源码、许可、版权与修改说明。源代码随插件提供，无需另取私有模块。

## 数据与依赖

《明日方舟》相关名称、角色、文字、游戏数据及媒体由上海鹰角网络科技有限公司及相应权利人所有，不在 MIT 或 GPL 的授权范围内。非商业使用要求针对这些内容，不限制 GPL 本身授予的代码权利。可选媒体由使用者另行取得，本项目并未获得官方授权、认可或背书。

游戏运行依赖取自上游 0.4.2 发行包，分别适用各自许可。浏览器库位于 `game/public/vendor/`，服务端 WebSocket 库及依赖声明位于 `game/lib/`。另附 [SES 相关声明](third-party/ses/) 和 [Spine Runtimes 许可](third-party/pixi-spine/SPINE-LICENSE)。根据上游附加许可，随包提供 [pixi-spine 4.0.6 相应源码](third-party/pixi-spine/source-4.0.6.zip)（[pixijs/spine · 1c2ee012](https://github.com/pixijs/spine/tree/1c2ee012f0595301d232c0ad560a25346aae07ed)，含构建文件，不含示例）。这份源码归档不是游戏素材包。
