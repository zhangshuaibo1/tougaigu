import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { verifyDynamicAssets } from './dynamic-assets.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
let failed = false;
let scripts = 0;
let references = 0;
for (const path of walk(dist)) {
  if (extname(path) === '.js') {
    scripts++;
    const result = spawnSync(process.execPath, ['--check', path], { stdio: 'inherit' });
    if (result.status !== 0) failed = true;
  }
  if (!['.html', '.js', '.css', '.webmanifest'].includes(extname(path))) continue;
  const content = readFileSync(path, 'utf8');
  const pattern = extname(path) === '.html' ? /\b(?:src|href)=["']([^"']+)["']/g : /\bfrom\s+["'](\.[^"']+)["']/g;
  const matches=[...content.matchAll(pattern)];
  if(extname(path)==='.js')matches.push(...content.matchAll(/\bnew\s+URL\(\s*["'](\.[^"']+)["']/g));
  if (extname(path) === '.js') matches.push(...content.matchAll(/\bimport\s*\(\s*["'](\.[^"']+)["']/g));
  if (extname(path) === '.css') {
    // 内嵌 SVG 自身也可能含 url(%23id)，完整消费引号内的 data URL。
    for (const [, double, single, bare] of content.matchAll(/\burl\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)/gi)) {
      matches.push([null, (double ?? single ?? bare).trim()]);
    }
  }
  if (extname(path) === '.html') matches.push(...content.matchAll(/<meta\s+property="og:image"\s+content="([^"]+)"/g));
  if (extname(path) === '.webmanifest') {
    const manifest = JSON.parse(content);
    for (const item of [manifest.start_url, ...manifest.icons.map(icon => icon.src)]) matches.push([null, item]);
  }
  for (const [, value] of matches) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(value)) continue;
    const local = value.split(/[?#]/)[0];
    if (!local) continue;
    references++;
    if (local.startsWith('/') || !existsSync(resolve(dirname(path), local))) {
      console.error(`Invalid static reference: ${path} → ${value}`);
      failed = true;
    }
  }
}
const dynamic = verifyDynamicAssets(dist);
console.log(`Checked ${dynamic.size} dynamic portrait, outfit and item paths.`);
if (failed) process.exitCode = 1;
else console.log(`Checked ${scripts} JavaScript modules and ${references} local references.`);
