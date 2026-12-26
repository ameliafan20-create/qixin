// 轻量静态检查：动作是否有处理分支、CSS 花括号是否平衡、Service Worker 资源是否存在。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

const actions = new Set();
for (const m of app.matchAll(/data-action="([a-z0-9-]+)"/g)) actions.add(m[1]);
const cases = new Set([...app.matchAll(/case '([a-z0-9-]+)'/g)].map((m) => m[1]));
const missing = [...actions].filter((action) => !cases.has(action));
let balance = 0;
for (const ch of css) {
  if (ch === '{') balance += 1;
  if (ch === '}') balance -= 1;
}
const assets = [...sw.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1] || 'index.html');
const absent = assets.filter((asset) => !fs.existsSync(path.join(root, asset)));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

console.log(JSON.stringify({
  actionCount: actions.size,
  missingHandlers: missing,
  cssBraceBalance: balance,
  swAssets: assets.length,
  missingSwAssets: absent,
  duplicateHtmlIds: duplicateIds,
}, null, 2));

if (missing.length || balance !== 0 || absent.length || duplicateIds.length) process.exitCode = 1;
