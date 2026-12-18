# 学习应用前端

基于 Next.js、React、TypeScript、BoardUI 和 Tailwind CSS 的学习应用前端原型。

## 安装与启动

需要 Node.js 和 npm；项目安装的 Next.js 要求 Node.js >= 20.9.0。已验证环境为 Node.js v26.15.0、npm 11.21.3、Windows。其他版本尚未独立验证。

从当前前端分支获取项目：

```powershell
git clone --branch feat/frontend https://github.com/KeseraYoru/swcontest-.git
cd swcontest-/frontend
npm.cmd ci
npm.cmd run dev
```

打开 http://localhost:3000 。使用源码压缩包时，解压后进入包含 package.json 的 frontend 目录，从 npm.cmd ci 开始即可。

Windows PowerShell 使用 npm.cmd 可避开 npm.ps1 执行策略限制。macOS/Linux 将 npm.cmd 替换成 npm。首次安装需要访问 npm；首次启动/构建还可能需要下载 Google Fonts 的 Inter 字体。当前原型不需要数据库、API 密钥或 .env 文件。

## 可体验的流程

- 首页：开始今天的学习 → 当天任务概览 → 开始练习。
- 我的计划：展开大任务 → 点击小任务 → 查看课件和卡片概览。
- 课件阅读器：翻页、缩放、全屏。
- 知识卡：读要点与例子 → 开始作答 → 提交 → 显示解析；答错定位相关知识点。
- 新建计划：选择 PPTX/ZIP → 设置计划 → 三张样卡试读 → 难度反馈循环。
- 错题本：筛选、搜索、重新作答、查看解析。

## 当前实现范围

当前只有前端，没有 Django 服务、实际 AI、数据库、PPTX/ZIP 解析或真实课件转图。上传只在浏览器选文件，试读内容和任务来自本地样例；删除演示提示文案不代表真实服务已接入。

首页/独立任务页的完成记录使用 sessionStorage，关闭会话后不保证保留；错题、样卡校准等其他状态主要在组件内存中，刷新会重置。不同页面的部分样例数据尚未统一。真实后端接口约定在 docs/，请求适配函数存在不等于已经连接服务。

## 检查与生产运行

```powershell
node --test tests/learning-cards.test.cjs
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
npm.cmd start
```

start 需要先成功 build；dev 与 start 默认都用 3000 端口，请先停止 dev 再启动 start。完整操作、验收点及故障处理见 [安装与复现说明](docs/reproduction.md)。

## 源码交付包

package.json + package-lock.json 用于按锁定版本安装依赖，不提交 node_modules。可生成不含依赖、构建缓存及环境变量文件的源码 ZIP：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\package-source.ps1
```

输出在 releases/；这是源码包，不是可直接双击运行的安装程序，也不包含第三方运行时。该命令仅对本次脚本进程设置执行策略，不修改系统全局策略。
