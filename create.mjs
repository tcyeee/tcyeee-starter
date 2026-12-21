import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const usage = '用法：node create.mjs <项目名> [fullstack|frontend|backend] [--in-place]'
const args = process.argv.slice(2)
const inPlace = args.at(-1) === '--in-place'
if (inPlace) args.pop()
const [name, type = 'fullstack', ...extra] = args
if (name === '--help' || name === '-h') {
  console.log(usage)
  process.exit(0)
}
if (!name || name.length > 64 || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(name) ||
    !['fullstack', 'frontend', 'backend'].includes(type) || extra.length) {
  console.error(usage, '\n项目名以小写字母开头，可用小写字母、数字和单个连字符，最长 64 位。')
  process.exit(1)
}

const target = inPlace ? process.cwd() : resolve(name)
const frontend = type !== 'backend'
const backend = type !== 'frontend'

// 仅复制明确列出的模板文件。即使模板已运行过，也不会带入本地配置、构建目录或数据库。
const frontendFiles = [
  '.gitignore', '.oxlintrc.json', 'components.json', 'jsconfig.json',
  'index.html', 'package.json', 'pnpm-lock.yaml', 'vite.config.js',
  'src/main.jsx', 'src/index.css', 'src/App.jsx', 'src/lib/utils.js',
  ...['badge', 'button', 'checkbox', 'input', 'label', 'pagination', 'select', 'table']
    .map(component => `src/components/ui/${component}.jsx`),
].map(file => `frontend/${file}`)
const backendFiles = [
  '.gitattributes', '.gitignore', 'build.gradle.kts', 'settings.gradle.kts',
  'gradlew', 'gradlew.bat', 'gradle/wrapper/gradle-wrapper.jar',
  'gradle/wrapper/gradle-wrapper.properties', 'src/main/resources/application.properties',
  'src/main/kotlin/com/example/app/BackendApplication.kt',
  'src/main/kotlin/com/example/app/PingController.kt',
  'src/test/kotlin/com/example/app/PingControllerTests.kt',
].map(file => `backend/${file}`)
const apiCheck = 'frontend/src/ApiCheck.jsx'
const files = ['.gitignore']
if (frontend) files.push(...frontendFiles)
if (backend) files.push(...backendFiles)
if (frontend && backend) files.push(apiCheck)

function edit(file, transform) {
  const path = join(target, file)
  const content = readFileSync(path, 'utf8')
  writeFileSync(path, transform(content))
}

function requireCleanTemplate() {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
  if (target !== import.meta.dirname || git('rev-parse', '--show-prefix') ||
      git('status', '--porcelain', '--ignored')) {
    throw new Error('请在刚克隆的模板仓库根目录运行，请先检查未提交、未跟踪及被忽略的文件（git status --ignored）。')
  }
  git('ls-files', '--error-unmatch', '--', 'README.md', 'create.mjs', 'create.test.mjs',
    ...frontendFiles, ...backendFiles, apiCheck)
}

let created = false
try {
  if (inPlace) {
    requireCleanTemplate()
  } else {
    mkdirSync(target)
    created = true
    for (const file of files) {
      const dest = join(target, file)
      mkdirSync(dirname(dest), { recursive: true })
      copyFileSync(new URL(file, import.meta.url), dest)
    }
  }

  const instructions = [`# ${name}`]
  if (frontend) {
    edit('frontend/package.json', text => text.replace('"name": "starter"', `"name": "${name}"`))
    edit('frontend/index.html', text => text.replace('<title>starter</title>', `<title>${name}</title>`))
    if (!backend) {
      edit('frontend/src/App.jsx', text => text.replace(/^.*ApiCheck.*\r?\n/gm, ''))
      edit('frontend/vite.config.js', text => text
        .replace(/^const backendPort.*\s+/m, '')
        .replace(/  server: \{[\s\S]*?\n  \},\r?\n/, ''))
    }
    instructions.push('## 前端（Node.js 22.12+ 和 pnpm）',
      '在 frontend 目录执行 `pnpm install --frozen-lockfile` 和 `pnpm dev`。打开终端显示的地址。',
      '检查和构建使用 `pnpm lint`、`pnpm build`。')
  }
  if (backend) {
    edit('backend/settings.gradle.kts', text => text.replace('"starter"', `"${name}"`))
    edit('backend/src/main/resources/application.properties', text => text.replace('=starter', `=${name}`))
    instructions.push('## 后端（JDK 21）',
      '在 backend 目录执行 `./gradlew bootRun`，访问 http://localhost:3001/api/ping 。',
      '测试和打包使用 `./gradlew test bootJar`。Windows 使用 `gradlew.bat`。')
  }
  if (frontend && backend) {
    instructions.push('两个服务分别在独立终端运行。自定义端口时，在两个终端设置相同的 `BACKEND_PORT`。生产环境需自行转发 `/api`。')
  }
  writeFileSync(join(target, 'README.md'), instructions.join('\n\n') + '\n')
  if (inPlace) {
    // 只移除已核对过的模板文件，不改动 .git 和其他项目文件。
    for (const file of [...frontendFiles, ...backendFiles, apiCheck, 'create.test.mjs', 'create.mjs']) {
      if (files.includes(file)) continue
      unlinkSync(file)
      let dir = dirname(file)
      while (dir !== '.' && !readdirSync(dir).length) {
        rmdirSync(dir)
        dir = dirname(dir)
      }
    }
  }
  console.log(`已生成 ${type} 项目：${target}\n\n${instructions.slice(1).join('\n')}`)
} catch (error) {
  if (created) rmSync(target, { recursive: true, force: true })
  console.error(error.code === 'EEXIST' ? `目标已存在，未覆盖：${target}` : error.message)
  process.exit(1)
}
