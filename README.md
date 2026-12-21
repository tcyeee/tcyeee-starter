# tcyeee-starter

用一条 Node.js 命令生成全栈应用、前端站点或后端服务。保留 React 19、Vite、Tailwind CSS、常用 UI 组件，以及 Kotlin、Spring Boot 4 和 Gradle Wrapper。启动无需数据库、密钥或外部服务。

## 快速开始

准备 Git 和 Node.js 22.12+（推荐 22 LTS 或 24 LTS）。生成器仅使用 Node.js 内置模块，无需先安装依赖。两种方式任选一种。

### 方式一 · 在 GitHub 上创建新仓库

1. 打开 [Use this template → Create a new repository](https://github.com/tcyeee/tcyeee-starter/generate)，填写新仓库名，例如 `my-app`。
2. **只复制默认分支 `main`，不要勾选 Include all branches**。旧 `prod` 分支含有历史业务代码和生产部署流程。
3. 克隆自己的新仓库，将下面的 `YOUR_ACCOUNT` 换成实际账号。**首次安装依赖、构建或创建本地配置之前**，在干净的仓库根目录执行一次初始化。

```bash
git clone https://github.com/YOUR_ACCOUNT/my-app.git
cd my-app
node create.mjs my-app fullstack --in-place
git status --short
```

将 `fullstack` 换为 `frontend` 或 `backend` 即可选择单端。原地初始化会改写 README 和项目名，移除未选模块、生成器和生成器测试，保留新仓库的 Git 历史和远端。检查后自行提交。若检测到已修改、已暂存、未跟踪或被忽略的文件，脚本会拒绝执行。用 `git status --ignored` 检查，或改用方式二。

### 方式二 · 在本地反复生成项目

在同一父目录下运行下面的命令。只需下载一次模板，之后可任选一条生成命令。

```bash
git clone --depth 1 --single-branch --branch main https://github.com/tcyeee/tcyeee-starter.git
node tcyeee-starter/create.mjs my-app fullstack
node tcyeee-starter/create.mjs landing-page frontend
node tcyeee-starter/create.mjs order-api backend
```

默认生成到当前目录下同名的新文件夹，拒绝覆盖已有文件或目录。只复制所选工程文件，生成独立的中文 README，不复制 Git 历史、依赖、本地配置或部署流程。

| 类型 | 生成内容 | 运行环境 |
| --- | --- | --- |
| `fullstack`（默认） | `frontend/` 和 `backend/`，含连接检查和 Vite 开发代理 | Node.js、pnpm、JDK 21 |
| `frontend` | 仅前端，无 API 请求或代理 | Node.js、pnpm |
| `backend` | 仅后端，含 HTTP 接口和集成测试 | JDK 21 |

项目名最长 64 个字符，以小写英文字母开头，可用小写字母、数字和分隔词的单个连字符。它会写入前端包名、页面标题、Gradle 项目名与 Spring 应用名。Kotlin 包名默认 `com.example.app`。

## 启动与验证

以下命令从**生成的项目根目录**执行。全栈项目分别开两个终端，单端项目只需对应的步骤。首次安装和 Gradle 构建需要联网。

### 后端

```bash
cd backend
./gradlew test bootJar
./gradlew bootRun
```

Windows 使用 `gradlew.bat`。访问 [GET /api/ping](http://localhost:3001/api/ping)，示例返回 `{"message":"pong","project":"my-app"}`。打包产物位于 `backend/build/libs/`。

### 前端

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm lint
pnpm build
pnpm dev
```

打开终端显示的地址（默认 http://localhost:5173 ）。全栈页面点击“检查连接”应显示后端的 `pong` 和项目名。编辑 `frontend/src/App.jsx` 开始开发，生产构建输出到 `frontend/dist/`。

后端默认端口为 `3001`。如需修改，在启动两个服务前为两个终端设置相同的 `BACKEND_PORT`，例如 `export BACKEND_PORT=3101`。Vite 开发服务器负责将 `/api` 转发到后端，生产环境需自行配置同源转发。模板不自动部署。

## 维护模板

在模板根目录运行 `node --test create.test.mjs` 验证三种类型、输入校验和原地初始化保护。也可以直接在模板内按上面的步骤运行前后端，默认应用名为 `starter`。新增模板文件时同步更新 `create.mjs` 中的文件清单。
