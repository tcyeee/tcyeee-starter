import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

function temporary(t) {
  const path = mkdtempSync(join(tmpdir(), 'starter-'))
  t.after(() => rmSync(path, { recursive: true, force: true }))
  return path
}

function run(cwd, ...args) {
  const script = args.includes('--in-place') ? cwd : import.meta.dirname
  return spawnSync(process.execPath, [join(script, 'create.mjs'), ...args], { cwd, encoding: 'utf8' })
}

for (const type of ['fullstack', 'frontend', 'backend']) {
  test(type, t => {
    const cwd = temporary(t)
    const result = run(cwd, 'my-tool', ...(type === 'fullstack' ? [] : [type]))
    assert.equal(result.status, 0, result.stderr)
    const root = join(cwd, 'my-tool')
    const read = file => readFileSync(join(root, file), 'utf8')
    const has = file => existsSync(join(root, file))
    assert.match(read('README.md'), /^# my-tool/)
    assert.equal(has('frontend'), type !== 'backend')
    assert.equal(has('backend'), type !== 'frontend')
    assert.equal(has('frontend/src/ApiCheck.jsx'), type === 'fullstack')
    for (const file of ['.git', '.github', '.env', 'frontend/node_modules', 'backend/build', 'create.mjs']) {
      assert.equal(has(file), false, file)
    }
    if (type !== 'backend') {
      assert.equal(JSON.parse(read('frontend/package.json')).name, 'my-tool')
      assert.match(read('frontend/index.html'), /<title>my-tool<\/title>/)
      assert.equal(read('frontend/src/App.jsx').includes('ApiCheck'), type === 'fullstack')
      assert.equal(read('frontend/vite.config.js').includes('/api'), type === 'fullstack')
    }
    if (type !== 'frontend') {
      assert.match(read('backend/settings.gradle.kts'), /rootProject.name = "my-tool"/)
      assert.match(read('backend/src/main/resources/application.properties'), /spring.application.name=my-tool/)
    }
  })
}

test('拒绝无效输入与覆盖', t => {
  const cwd = temporary(t)
  for (const args of [[], ['../bad'], ['a/b'], ['bad name'], ['a--b'], ['app', 'other'], ['app', 'backend', 'extra']]) {
    assert.notEqual(run(cwd, ...args).status, 0)
  }
  writeFileSync(join(cwd, 'app'), 'keep')
  assert.notEqual(run(cwd, 'app').status, 0)
  assert.equal(readFileSync(join(cwd, 'app'), 'utf8'), 'keep')
})

test('原地初始化保留 Git，拒绝覆盖未提交的改动', t => {
  const parent = temporary(t)
  assert.equal(run(parent, 'starter').status, 0)
  const cwd = join(parent, 'starter')
  for (const file of ['create.mjs', 'create.test.mjs']) {
    copyFileSync(join(import.meta.dirname, file), join(cwd, file))
  }
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })
  git('init', '-q')
  git('add', '.')
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'Template', '--no-gpg-sign')
  const head = git('rev-parse', 'HEAD')
  for (const file of ['.env', 'backend/.env', 'notes.txt', 'README.md']) {
    const path = join(cwd, file)
    const original = existsSync(path) && readFileSync(path)
    writeFileSync(path, 'local')
    assert.notEqual(run(cwd, 'site', 'frontend', '--in-place').status, 0)
    assert.equal(readFileSync(path, 'utf8'), 'local')
    if (original) writeFileSync(path, original)
    else rmSync(path)
  }
  const deps = join(cwd, 'frontend/node_modules')
  mkdirSync(deps)
  writeFileSync(join(deps, 'local.js'), 'local')
  assert.notEqual(run(cwd, 'site', 'frontend', '--in-place').status, 0)
  rmSync(deps, { recursive: true })
  const result = run(cwd, 'site', 'frontend', '--in-place')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(git('rev-parse', 'HEAD'), head)
  for (const file of ['backend', 'create.mjs', 'create.test.mjs']) assert(!existsSync(join(cwd, file)))
  assert.match(readFileSync(join(cwd, 'frontend/index.html'), 'utf8'), /<title>site<\/title>/)
})
