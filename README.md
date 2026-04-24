# Survivor Game

<div align="center">

一个偏向 Vampire Survivors 风格的俯视角生存射击原型项目。  
当前以浏览器版本为主，开箱即玩，无需前端构建工具。

<p>
  <img src="https://img.shields.io/badge/Vanilla-JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=111111" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-Canvas-e34f26?style=for-the-badge&logo=html5&logoColor=ffffff" alt="HTML5 Canvas">
  <img src="https://img.shields.io/badge/CSS3-UI-1572b6?style=for-the-badge&logo=css3&logoColor=ffffff" alt="CSS3">
  <img src="https://img.shields.io/badge/Python-Server-3776ab?style=for-the-badge&logo=python&logoColor=ffffff" alt="Python">
  <img src="https://img.shields.io/badge/Pygame-Prototype-2e7d32?style=for-the-badge&logo=python&logoColor=ffffff" alt="Pygame">
</p>

</div>

## Overview

`Survivor Game` 是一个以“在不断刷新的敌潮中尽可能活久一点”为核心循环的练手项目，目标是快速验证一套轻量、直接、反馈明确的生存战斗体验。

目前仓库包含两部分：

- `web/`：主线版本，原生 `HTML + CSS + JavaScript` 实现，可直接在浏览器游玩
- `main.py`：`pygame` 桌面窗口原型，用于快速验证基础运行链路

## Highlights

- 实时生存战斗：支持移动、自动射击、瞄准方向控制与 5 分钟生存目标
- 多种敌人类型：包含杂兵、疾行者、重甲体、射手、精英与阶段 Boss
- 成长系统：内置升级三选一、经验掉落、等级推进与能力强化
- 战场事件：支持补给掉落、治疗包、磁铁、清屏炸弹等即时反馈
- 战斗节奏控制：包含主菜单、难度切换、暂停、结算和 Boss 预警提示
- 零构建试玩：不依赖 Node.js，不需要打包，直接启动 Python 静态服务即可

## Gameplay

### Core Loop

1. 进入游戏后操控角色走位生存
2. 自动朝鼠标方向开火，击败敌人获取经验
3. 升级时从 3 个强化选项中选择 1 个
4. 顶住精英与阶段 Boss 的压力，尽可能撑满 5 分钟

### Controls

| Action | Key |
| --- | --- |
| 移动 | `WASD` / 方向键 |
| 控制攻击方向 | 鼠标 |
| 暂停 / 继续 | `Esc` |
| 菜单确认 | `Enter` |

## Quick Start

### Run The Web Version

项目主推荐入口是网页版本：

```bash
python3 server.py
```

启动后在浏览器打开：

```text
http://127.0.0.1:9000
```

如果 `9000` 端口已被占用，服务会自动尝试后续可用端口，并在终端输出实际地址。

### Run The Pygame Prototype

如果你想启动桌面原型：

```bash
python3 main.py
```

安装依赖：

```bash
pip install -r requirements.txt
```

## Project Structure

```text
survivor_game/
├── game/              # Python 版本的角色、敌人、子弹、升级逻辑草稿
├── web/               # 浏览器主版本
│   ├── index.html
│   ├── style.css
│   └── game.js
├── assets/            # 图片与音效资源目录
├── main.py            # pygame 原型入口
├── server.py          # 本地静态服务器
├── settings.py        # Python 原型配置
└── requirements.txt
```

## Tech Stack

### Web Build

- `HTML5 Canvas`：游戏画面渲染
- 原生 `JavaScript`：输入、敌人生成、战斗循环、UI 状态管理
- 原生 `CSS`：外层 HUD 与页面容器样式

### Local Tooling

- `Python 3`：启动本地静态服务器
- `pygame`：桌面窗口原型

## Why This Repo Exists

这个项目更像一个“玩法验证场”而不是重量级工程模板。它优先追求的是：

- 快速迭代战斗手感
- 低门槛本地试玩
- 尽量少的运行依赖
- 从桌面原型过渡到网页版本的实现探索

## Roadmap

- [ ] 增加更多可成长武器与进化分支
- [ ] 引入角色选择与局外成长
- [ ] 完善敌人波次设计与关卡主题
- [ ] 补充音效、屏幕震动和命中特效层次
- [ ] 增加移动端适配与触屏控制方案
- [ ] 为 README 补充实机截图或 GIF 演示

## Development Notes

- 浏览器版本当前是仓库里的主要体验入口
- `requirements.txt` 主要服务于 `pygame` 原型，不是网页版本的必需条件
- 如果你准备部署到远程机器，只需要保证目标环境能运行 `python3 server.py`

## Contributing

欢迎继续往下扩展玩法、补充美术资源或重构代码结构。  
如果你准备把它发布到 GitHub，建议优先补上：

- 项目截图或 GIF
- License
- 更新日志
- 更完整的玩法设计说明
