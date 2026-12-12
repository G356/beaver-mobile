/**
 * 执行（在 beaver-uniapp 根目录）:
 *   node upload.js dev
 *   node upload.js test
 *   node upload.js prod
 *
 * 或 npm:
 *   npm run build_dev
 *   npm run build_test
 *   npm run build_prod
 *
 * 作用：打包前写入 src/env.json（与 beaver-flutter lib/common/config/env.dart 预设一致）
 */
const fs = require('fs')
const path = require('path')

const ENV_JSON = path.join(__dirname, 'src/env.json')

/** @type {Record<string, { baseUrl: string, ws: string }>} */
const PRESETS = {
  dev: {
    baseUrl: 'http://127.0.0.1:20800',
    ws: 'ws://127.0.0.1:20800/beaver/api/ws/socket/v1/ws',
  },
  test: {
    baseUrl: 'https://server.wsrh8888.com',
    ws: 'wss://server.wsrh8888.com/beaver/api/ws/socket/v1/ws',
  },
  prod: {
    baseUrl: 'https://server.wsrh8888.com',
    ws: 'wss://server.wsrh8888.com/beaver/api/ws/socket/v1/ws',
  },
}

const mode = process.argv[2]
const preset = PRESETS[mode]

if (!preset) {
  console.error('用法: node upload.js <dev|test|prod>')
  process.exit(1)
}

fs.writeFileSync(ENV_JSON, `${JSON.stringify(preset, null, 4)}\n`, 'utf8')
console.log(`[upload.js] 已写入 ${mode} 环境 -> ${ENV_JSON}`)
console.log(`  baseUrl: ${preset.baseUrl}`)
console.log(`  ws:      ${preset.ws}`)
