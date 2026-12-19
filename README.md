# 史绪 · 中国通史伴读志（Shixu）

> **把散落的朝代、人物、典故与热播历史剧，串成一条小白也能一次读懂的因果长卷。**

读历史最容易卡壳的不是记不住年份，而是**前后接不上**：看《两京十五日》前不知道靖难之役与永乐迁都，看《三国》分不清正史《三国志》和《三国演义》，读完一个朝代却不知道同期世界在发生什么。

**史绪** 是一个基于 Next.js + DeepSeek 构建的中国通史伴读 Web 应用：以精装纸书般的克制阅读体验，将 **71 篇通史因果长卷**、**247 位可拖拽人物关系图谱**、**14 套防剧透剧书伴读包**、**7 张 SVG 历史战略态势图** 以及 **AI 共享知识库** 织成一张随时可点击跳转的历史之网。

---

## 核心功能

| 模块 | 已内置精编内容 | 解决的核心痛点 |
| :--- | :--- | :--- |
| **通史长卷 · 四视角总纲** | **71 篇**跨度 4000 年（夏商周 → 1919 五四前夜）<br>• 八卷时间轴<br>• **4 条主题精读打卡路线**（带实时点亮进度）<br>• **制度演进四脉**（官制 / 选官 / 税制 / 兵制）<br>• **150+ 条典故成语速查词典** | 不再碎片化东点西点；按因果链（承上 / 启下）、正史 / 演义 / 野史三层对照、**同期世界坐标**与 **7 张 SVG 战略态势图** 立体读懂历史。 |
| **人物图谱 · 247 位名人** | **11 张朝代关系图**（商周战国至晚清变局），涵盖政治家、名将、思想家、科学家及《两京十五日》《1566》《长安的荔枝》《甄嬛传》热门剧书角色 | 节点可悬停预览、点击锁定、拖拽排布、按阵营聚焦；**任意人物一键点击「读深度长文」**即可秒开或生成完整人物传记，并支持搜索任意历史名人由 DeepSeek 自动连线入图。 |
| **剧书伴读 · 防剧透补课** | **14 套精编伴读包**（《两京十五日》《三国》《大明王朝 1566》《长安的荔枝》《长安十二时辰》《大秦帝国》《琅琊榜》《清平乐》《康熙王朝》《雍正王朝》《觉醒年代》等） | 严格区分「必看前置课」与「防剧透后续」，附带核心人物关系卡与专有名词白话词典；支持输入任意剧名/书名由 DeepSeek 定制新伴读包。 |
| **AI 伴读助手 & 共享缓存** | 右下角上下文感知史学 Agent + 30 秒正史/演义快问快答 + 全文实体自动超链 | 任何人通过 DeepSeek 新生成的事件、人物传记或伴读包都会**永久原子写入服务端共享库**，下一个人搜索直接 0ms 秒开、零模型消耗。 |

---

## 系统架构

```mermaid
flowchart LR
    U[读者浏览器<br/>URL 深度状态同步] --> UI[Next.js App Router UI<br/>通史长卷 / 人物图谱 / 剧书伴读 / Agent]
    UI --> S[(内置精编史料<br/>71 事件 · 247 人物 · 14 伴读包)]
    UI --> API[API Routes<br/>IP 限流 15 req/min]
    API --> CACHE[(服务端共享知识库<br/>data/generated-library.json<br/>串行写锁 + 原子替换)]
    API -->|缓存未命中| DS[DeepSeek Chat API<br/>结构化 JSON 输出]
    DS -->|落盘复用| CACHE
```

---

## 快速启动

### 1. 环境要求
- Node.js `>= 20`
- pnpm `>= 9`
- 一个 DeepSeek API Key（仅用于 AI 动态扩写、任意名人入图与 Agent 对话；未配置时内置 71 篇通史与 247 位人物图谱仍可离线完整浏览）

### 2. 安装与配置

```bash
pnpm install
```

在项目根目录创建 `.env.local`：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key_here
# 可选：自定义兼容 OpenAI 协议的 Base URL 或模型名
# DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
# DEEPSEEK_MODEL=deepseek-chat
```

### 3. 本地运行

```bash
# 开发模式
pnpm dev

# 生产构建并启动（示例端口 3088）
pnpm build
pnpm start -p 3088
```

打开 `http://localhost:3088` 即可使用。所有阅读状态均支持 URL 深链分享，例如：
- `/?tab=history&event=fifteen-days`（直达《两京十五日》前置章节 + 京杭大运河战略图）
- `/?tab=graph&graph=graph-ming&faction=永乐/两京`（直达明代永乐/两京阵营关系图）
- `/?tab=companion&pack=pack-1566`（直达《大明王朝 1566》防剧透伴读包）

---

## 目录结构

```text
shixu/
├── data/
│   └── generated-library.json      # 服务端持久化共享库（AI 生成内容自动沉淀复用）
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── context/route.ts    # DeepSeek 通史事件 / 人物深度长文生成与缓存
│   │   │   ├── person/route.ts     # 任意历史名人检索与精准跨朝代连线入图
│   │   │   ├── companion/route.ts  # 任意影视剧/书名防剧透伴读包生成
│   │   │   ├── agent/route.ts      # 右下角上下文感知史学 Agent
│   │   │   ├── followup/route.ts   # 章节内随时追问拆解
│   │   │   └── library/route.ts    # 客户端启动拉取全站共享扩编库
│   │   └── page.tsx
│   ├── components/
│   │   ├── ShixuWorkspace.tsx      # 顶层工作台、URL 状态同步与全局悬浮进度条
│   │   ├── GeneralHistoryOverview.tsx # 四视角总纲（时间轴 / 精读路线 / 制度四脉 / 典故词典）
│   │   ├── CausalReader.tsx        # 精装书排版精读器（含同期世界坐标、三层对照、战略图）
│   │   ├── CharacterGraph.tsx      # 交互式 SVG 人物关系画布与本朝人物志
│   │   ├── CompanionBriefing.tsx   # 防剧透剧书伴读专页
│   │   ├── StrategyMap.tsx         # 7 张博物馆风 SVG 历史战略态势图
│   │   ├── HistoryQuizModal.tsx    # 30 秒正史 vs 演义快问快答
│   │   └── HistoryAgentWidget.tsx  # 右下角悬浮史学伴读 Agent
│   ├── data/
│   │   ├── dynasties.ts            # 八大时代总纲与通史核心书单
│   │   ├── events-*.ts             # 71 篇按时间序无缝串联的精编通史事件
│   │   ├── world-sync.ts           # 同期世界史坐标对照表
│   │   ├── companions.ts           # 14 套热门剧书伴读包
│   │   └── graphs/*.ts             # 11 张朝代图谱（247 位人物与关系边）
│   └── lib/
│       ├── llm.ts                  # DeepSeek 客户端封装
│       ├── store.ts                # 串行写锁 + 原子替换持久化存储
│       └── rate-limit.ts           # 按 IP 滑动窗口限流器
└── package.json
```

---

## 技术栈

- **框架**：Next.js 16（App Router + Turbopack） · React 19 · TypeScript
- **样式**：Tailwind CSS v4 · 明暗双主题（宣纸日间 / 墨韵夜间，零 FOUC 切换）
- **图标与可视化**：Lucide React · 原生响应式 SVG 人物关系画布与历史战略态势图
- **模型接入**：DeepSeek Chat API（兼容 OpenAI Chat Completions 协议）
