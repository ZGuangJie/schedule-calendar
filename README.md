# Duty Scheduler 排班管理系统

<div align="center">

![Calendar Icon](https://img.shields.io/badge/Calendar-Duty%20Scheduler-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.0.1-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.14-06B6D4?style=flat-square&logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-6.2.3-646CFF?style=flat-square&logo=vite)

**简约、高效、美观的值班排班日历管理系统**

[English](README.md) · [中文](README_zh-CN.md)

</div>

---

## 📋 项目简介

Duty Scheduler 是一款基于 React + TypeScript + TailwindCSS 构建的值班排班管理系统。它提供直观的日历视图，支持灵活的排班规则配置，并能够自动计算和展示轮值顺序。

### 核心特性

- 📅 **日历视图** — 月份导航、今日高亮、已过日期自动灰显
- 👥 **人员管理** — 快捷添加/删除/修改值班人员
- ⚙️ **灵活配置** — 支持设置起始日期、排班间隔、单人连值天数
- 💾 **持久化存储** — 配置自动保存到 localStorage，刷新不丢失
- 📤 **图片导出** — 一键导出日历网格为 PNG 图片
- 🎨 **自然色调主题** — 温暖柔和的色彩设计，舒适的视觉体验

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### 安装依赖

```bash
npm install
```

### 配置环境变量

创建 `.env.local` 文件（可参考 `.env.example`）：

```bash
# Gemini API 密钥（用于 AI 功能，可选）
GEMINI_API_KEY="your-gemini-api-key"

# 应用部署 URL（可选）
APP_URL="http://localhost:3000"
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动。

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

---

## 📖 使用指南

### 基本概念

| 参数 | 说明 | 默认值 |
|------|------|--------|
| 值班起始日期 | 排班计划开始执行的日期 | 今日 |
| 排班间隔 (天) | 每次值班之间的间隔天数 | 2 天 |
| 单人连值 (天) | 每人连续值班的天数 | 1 天 |

### 排班逻辑

系统按照以下规则自动计算值班安排：

1. 从**起始日期**开始计算
2. 每隔 **间隔天数** 安排一次值班
3. 每人连续值班 **连值天数** 天后切换下一人
4. 人员列表按顺序**循环轮换**

**示例**：间隔 2 天，连值 1 天，人员 [杨、朱]
- 第 0 天：杨 值班
- 第 2 天：朱 值班
- 第 4 天：杨 值班
- 第 6 天：朱 值班
- ...以此类推

### 界面说明

```
┌─────────────────────────────────────────────────────────────┐
│  🗓️ Duty Scheduler 排班管理系统                              │
├─────────────────────────────────────────────────────────────┤
│  [使用规则指南]                           Natural Tones Theme │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │  ⏰ 14:32:05  │  📅 2026年6月11日  │  📆 星期四   │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌──────────────────┐  ┌────────────────────────────────┐  │
│  │  规则与参数设置   │  │      一月 2026                  │  │
│  │                  │  │  [导出图片] [回今天] [<] [>]    │  │
│  │  值班起始日期     │  │  ┌──┬──┬──┬──┬──┬──┬──┐       │  │
│  │  ┌────────────┐  │  │  │周一│周二│...│周末│       │  │
│  │  │ 2026-06-11 │  │  │  ├──┴──┴──┴──┴──┴──┴──┤       │  │
│  │  └────────────┘  │  │  │ 1  │ 2  │...│     │       │  │
│  │                  │  │  │[杨]│休息│...│     │       │  │
│  │  排班间隔: [2] 天  │  │  │    │    │   │     │       │  │
│  │  单人连值: [1] 天  │  │  └──┴──┴──┴──┴──┴──┴──┘       │  │
│  │                  │  └────────────────────────────────┘  │
│  │  轮值人员列表 (2人)│                                      │
│  │  ┌────────────┐  │                                      │
│  │  │ 1. 杨 [🗑️] │  │                                      │
│  │  │ 2. 朱 [🗑️] │  │                                      │
│  │  └────────────┘  │                                      │
│  │  [+ 添加人员]     │                                      │
│  │                  │                                      │
│  │  当前排班逻辑摘要  │                                      │
│  │  1. 自2026-06-11 │                                      │
│  │  2. 共2位伙伴循环 │                                      │
│  │  3. 每隔2天       │                                      │
│  │  4. 每人连值1天   │                                      │
│  │                  │                                      │
│  │  [重置默认]       │                                      │
│  └──────────────────┘                                      │
│                                                             │
│  © 2026 Schedule Calendar                                  │
└─────────────────────────────────────────────────────────────┘
```

### 日历图例

| 样式 | 含义 |
|------|------|
| 白色单元格 | 待安排/循环未来天 |
| TODAY 标记 | 公历今天 |
| 灰显单元格 | 当月已过去时间 |
| 彩色标签 | 值班人员（不同颜色区分不同人员） |
| "休息" 文字 | 非值班日 |

---

## 🛠️ 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.0.1 | UI 框架 |
| TypeScript | 5.8.2 | 类型安全 |
| Vite | 6.2.3 | 构建工具 |
| Tailwind CSS | 4.1.14 | 样式框架 |
| Motion | 12.23.24 | 动画库 |
| Lucide React | 0.546.0 | 图标库 |
| html-to-image | 1.11.13 | 导出图片 |

---

## 📁 项目结构

```
schedule-calendar/
├── public/                     # 静态资源
├── src/
│   ├── components/
│   │   ├── CalendarGrid.tsx   # 日历网格组件
│   │   ├── Clock.tsx           # 实时时钟组件
│   │   └── ScheduleSettings.tsx # 排班设置组件
│   ├── utils/
│   │   └── scheduleHelpers.ts  # 排班计算工具函数
│   ├── types.ts                 # TypeScript 类型定义
│   ├── App.tsx                  # 主应用组件
│   ├── main.tsx                 # 入口文件
│   └── index.css                # 全局样式
├── index.html                   # HTML 模板
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example                 # 环境变量示例
└── README.md
```

---

## 🔧 扩展开发

### 添加新的排班规则

在 `src/utils/scheduleHelpers.ts` 中修改 `getDutyPersonForDate` 函数：

```typescript
export function getDutyPersonForDate(
  date: Date,
  config: ScheduleConfig
): PresetPerson | null {
  // 自定义排班逻辑
  // ...
}
```

### 添加新的主题颜色

在 `src/utils/scheduleHelpers.ts` 的 `PRESET_COLORS` 数组中添加：

```typescript
{
  text: "text-yourColor-800",
  bg: "bg-yourColor-100",
  border: "border-yourColor-300",
  accent: "bg-yourColor-600"
}
```

---

## 📄 开源协议

本项目基于 Apache-2.0 协议开源。

---

## 🙏 致谢

- [Google Fonts](https://fonts.google.com/) - Playfair Display、Inter、Outfit 字体
- [Lucide Icons](https://lucide.dev/) - 开源图标库
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS 框架
