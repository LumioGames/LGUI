# 大厅示例

用 LGUI 制作的竖屏（1080×2400）游戏大厅 Demo，也是 GitHub Pages 在线试玩版（[lumiogames.github.io/LGUI](https://lumiogames.github.io/LGUI/)）。包含游戏大厅、切换关卡、7 日签到、任务、自动战斗与结算、宝箱预览与领奖、世界/公会聊天、玩家信息、体力/金币购买、设置与通用活动等 14 个完整画面，涵盖 12 个 FairyGUI 包、128 项原创 AI 拆图资产、中英双语实时切换和 63 项自动化测试。

## 跑起来

在仓库根目录先把框架同步进示例（框架副本不进 git）：

```bash
node scripts/sync-examples.mjs
```

然后在 `examples/lobby/` 里启动预览：

```bash
node ../../plugin/tools/lgui.mjs dev
```

浏览器打开 `http://127.0.0.1:4173/`（建议在开发者工具里切换手机竖屏，如 `390×844` 或 `540×1200`）。

常用命令：

- `node ../../plugin/tools/lgui.mjs check`：TypeScript 类型、UI、MVC 与多语言规范检查
- `node ../../plugin/tools/lgui.mjs test`：Node headless 自动化测试（63 项）
- `node ../../plugin/tools/lgui.mjs test tests/common.test.ts --name G-05 --browser`：真浏览器安全区布局测试
- `node ../../plugin/tools/lgui.mjs verify`：按手机、设计尺寸、平板竖屏截图
- `node ../../plugin/tools/lgui.mjs build`：打正式网页静态包

仓库的 `npm test` 会通过 `tests/e2e/lobby.test.mjs` 自动运行本示例的 `lgui check` 和 `lgui test`。

## 功能在哪

| 功能 | 在哪 |
|---|---|
| 界面分层 | `page`（`LobbyView`、`BattleView`）、`popup`（`ChapterView`、`SignInView`、`QuestView`、`ChatView`、`ChestView`、`BuyView`、`ProfileView`、`SettingsView`、`ActivityView`）、`modal`（`ResultView`、`RewardView`：多份奖励自动排队连弹）、`toast` |
| 部件与列表 View | 顶栏 `TopBarView`（含 `GemBarView`、`GoldBarView`、`StaminaBarView`）、通用弹窗框 `PopupFrameView`、道具格 `ItemSlotView`、两侧活动列表 `ActivityEntryView`、底栏页签 `TabItemView`、章节卡片 `ChapterCardView`、任务项 `QuestItemView`、签到格 `SignCellView` |
| 动效与遮挡恢复 | `LobbyView`：开始按钮呼吸（`startPulse`）、可领宝箱闪光（`chestReady`）、模式轮播（`carousel`）、聊天条滚动（`chatTicker`）、任务「前往」引导高亮（`focusStart` / `focusSignIn`）；全屏战斗页盖住大厅时自动暂停，返回大厅按最新状态恢复 |
| 红点系统 | `RedDotModel` + `LobbyController`：签到、宝箱、任务、页签与活动入口的真实红点及「查看即消」假红点，状态持久化到本地存储 |
| 定时器与倒计时 | 体力回复倒计时（`countdown`）、世界频道消息轮换与推送（`every`）、模式轮播（`every`）、自动战斗波次推进与自动结算（`every` / `after`） |
| 多语言与带字图片 | `i18n/zh-CN.json`、`i18n/en.json`；设置弹窗 `SettingsView` 运行中切换中英文，带字图片 `Battle/titleVictory@en.png`、`Battle/titleDefeat@en.png`、`Reward/titleReward@en.png` 随语言自动切换 |
| 声音 | 大厅背景音乐 `ui://Common/bgm`，全局按钮音 `ui://Common/click`，领奖音效 `ui://Common/reward`；设置弹窗独立调节音乐/音效音量与静音 |
| 广播站与通信 | `chatMessage`、`chatPushed`、`rewardCollected`、`stageFocus` 驱动大厅聊天条、金币/资源反馈与任务「前往」聚焦 |
| 表单与交互控件 | 滑动条与开关（`SettingsView`）、下拉框选语言（`SettingsView`）、聊天输入框与字数上限/空消息禁用（`ChatView`）、复制 UID 到剪贴板（`ProfileView`） |
| 存档与配表 | 数值配表全部集中在 `config/*.json`（由 `GameDataModel.ts` 统一导出）；`LocalGameService` 通过 `lgui.platform.storage` 读写存档，测试用 `FakeGameService` 模拟延迟、跨天和失败 |
| 安全区与返回键 | `LobbyPanel` 的 `safe` 避让刘海与底部指示条；各弹窗支持 `Escape` / 返回键关闭，大厅屏蔽返回键误关 |

## 美术与音频来源

- `ui/assets/` 里的 128 张图片均为本示例原创 AI 出图并由 `lgui art cut` 拆图与九宫格处理而成，按仓库的 [LICENSE](../../LICENSE) 提供；完整出图提示词记录在 `ui/art-src/prompts.json`。
- `ui/assets/Common/bgm.mp3`、`click.mp3`、`reward.mp3` 为程序合成音频，不含第三方素材。
