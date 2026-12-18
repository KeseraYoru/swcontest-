# 安装与复现说明

## 1. 环境与交付内容

- Windows / macOS / Linux，安装 Node.js 与 npm。Next.js 16.5.2 的最低 Node 要求为 >=20.9.0；本地已验证 Node v26.15.0、npm 11.21.3，未声明验证所有兼容版本。
- 框架版本见 package.json，精确依赖解析见 package-lock.json。使用 npm ci，不删除锁文件后再安装。
- 交付物是 frontend 源码目录或脚本生成的源码 ZIP，不是 .exe 安装程序。
- 当前运行无需 Python、Django、PostgreSQL、Redis、模型账户或 API 密钥。它们均未接入。
- 首次安装需联网；next/font/google 使用 Inter，首次启动/构建可能访问 fonts.googleapis.com / fonts.gstatic.com。离线环境尚未打包字体。

## 2. 获取代码

当前源码在 feat/frontend 分支的 frontend/ 下，不在主分支根目录。已克隆仓库的用户切换到对应分支，再进入 frontend。全新目录可执行：

```powershell
git clone --branch feat/frontend https://github.com/KeseraYoru/swcontest-.git
cd swcontest-/frontend
```

如果下载源码 ZIP，解压后进入 frontend，确认能看到 package.json、package-lock.json、app/ 和 components/。压缩包不包含 .git；无需 Git 也能安装运行。

## 3. 安装、启动顺序

```powershell
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run dev
```

等待终端出现 Ready，再打开 http://localhost:3000 。安装耗时取决于网络；已有依赖时开发服务器一般数秒启动，首次页面编译可能额外等待。这里的时间是经验范围，不是性能基准。

PowerShell 若提示无法运行 npm.ps1，使用上述 npm.cmd / npx.cmd；其他系统使用 npm / npx。不需要创建 .env，也不要把个人密钥放入源码包。

## 4. 按步骤验收

| 入口 | 操作 | 应看到什么 |
| --- | --- | --- |
| / | 开始今天的学习 | 跳转 /tasks/web-structure 等当前未完成任务概览，不在首页直接切换卡片 |
| /tasks/web-structure | 翻页、缩放、全屏 | 预览变化；默认宽度比例 80%，点击比例按钮恢复默认 |
| 当天任务概览 | 开始练习 | 进入 /tasks/对应ID/practice，练习区无顶部导航/返回按钮 |
| 练习第一张卡 | 开始作答 → 输入错误答案 → 提交 | 显示解析并高亮对应知识点；可重试，不应计完成 |
| 练习卡片 | 答对所有必要题 → 完成 | 返回概览；回首页后对应任务完成数更新 |
| /plans | 展开计划并点击小任务 | 独立任务概览；科目旁进度条无百分比 |
| /plans | 选择日历日期 | 月日标题、安排数量、当天任务标题 |
| /plans/new | 选择非空 PPTX 或单个 ZIP，填写名称/科目/不早于今天的截止日期/每日分钟数 | 进入三张样卡试读；难度反馈可循环至适合 |
| /mistakes | 筛选、搜索、展开错题、提交答案 | 筛选结果与本地掌握状态变化 |

部分日期固定在 2026 年 12 月，是 fixture，不跟随真实考试安排。上传可用任意自备有效 PPTX 或 ZIP；前端检查类型、数量及大小，但不会读取文件生成课程。不要把固定离散数学样卡当作你的文件解析结果。课件阅读器当前无真实 imageUrl 时展示本地文字排版，不是原始 PPT 截图。

## 5. 验证命令

在 frontend 目录依次执行：

```powershell
node --test tests/learning-cards.test.cjs
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
```

测试使用 Node 内置测试器和已安装 TypeScript，无需额外测试服务。当前应通过 7 项测试，覆盖首页任务路由与内容映射、卡片结构、初始答案隐藏、错题关联 ID 和提交适配错误等。它不等于完整浏览器端到端测试。

build 应完成页面预渲染并列出首页、计划、错题、任务概览和练习路由。build 成功后，可 Ctrl+C 停掉 dev，再执行：

```powershell
npm.cmd start
```

端口冲突时可使用 npm.cmd run dev -- --port 3001，并访问 http://localhost:3001 。不要为验证而强制结束他人或其他项目进程。

## 6. 结果与数据边界

以上复现的是前端交互，不是 AI 质量或实际后端流程。当前不包含服务端登录鉴权、文件存储/解析、AI 样卡生成、自适应校准、语义判分、计划存储或真实错题自动归档。

演示判分包含固定答案匹配，不应当作简答题语义评测。独立任务完成状态以本浏览器 sessionStorage 为准；其余页面的部分状态仍在内存。使用新的浏览器会话可重新开始，不要把本地数据当服务端凭证。

## 7. 常见问题

- 找不到 package.json：当前在仓库根目录，需先 cd frontend。
- GitHub 主分支看不到前端：切到 feat/frontend 分支。
- next/font 无法下载 Inter：检查字体域名网络访问；不能据此断言业务代码构建失败。离线交付还需另行引入本地字体，本包未提供。
- 提示已有 next dev：使用原服务器地址，或先在原终端正常停止；不要重复启动同目录的开发服务。
- PPTX/ZIP 上传后显示固定内容：当前尚未接入真实解析与 AI，这是已知实现边界。
- 页面能打开但后端接口 404：当前未部署后端，docs/ 中是对接契约。

## 8. 打包

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\package-source.ps1
```

ZIP 内统一使用 frontend/ 前缀；包含源码、锁文件、说明和测试，不含 node_modules、.next、.git、.env、密钥或构建缓存。脚本采用固定源码目录/文件白名单，后续新增代码目录时需维护脚本。releases/ 已加入 Git 忽略，压缩包可单独分享，或后续手动放 GitHub Release，不必提交大文件到源代码历史。
