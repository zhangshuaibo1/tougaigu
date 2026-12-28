import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { verifyDynamicAssets } from './dynamic-assets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

const PRECOMPRESS_EXTS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.svg',
  '.webmanifest',
  '.txt',
  '.xml',
]);

// 旧绘本封面与站台原稿仅供历史美术回归。现役站台在两个渲染器共用 r70 景片。
const SOURCE_ART = new Set(['assets/dream-cover.svg', 'assets/dream-cover-still.svg', 'assets/station-painted-v16.webp']);

/** 从本仓锁文件核验构建工具，不借用其他项目可能随时升级的二进制。 */
function resolveEsbuildBinary() {
  const bin = process.env.ESBUILD_BIN || path.join(ROOT, 'node_modules/.bin/esbuild');
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
  const expected = lock.packages['node_modules/esbuild'].version;
  if (!fs.existsSync(bin)) throw new Error('请先在项目根目录执行 npm ci，安装锁定的 esbuild。');
  const version = execFileSync(bin, ['--version'], { encoding: 'utf8' }).trim();
  if (version !== expected) throw new Error(`esbuild 版本与锁文件不符。需要 ${expected}，实际为 ${version}。`);
  return bin;
}

/** 同一张依赖图使用一次 esbuild 调用。元数据只用于构建核对。 */
function runEsbuild(esbuildBin, args, metafile = null) {
  const nodeBinDir = path.dirname(process.execPath);
  const envPath = process.env.PATH ? `${nodeBinDir}${path.delimiter}${process.env.PATH}` : nodeBinDir;
  try {
    execFileSync(esbuildBin, [
      '--legal-comments=none',
      ...args,
      ...(metafile ? [`--metafile=${metafile}`] : []),
    ], {
      cwd: ROOT,
      stdio: ['ignore', 'ignore', 'inherit'],
      env: { ...process.env, PATH: envPath },
    });
    return metafile ? JSON.parse(fs.readFileSync(metafile, 'utf8')) : null;
  } finally {
    if (metafile) fs.rmSync(metafile, { force: true });
  }
}

/** 剥离 HTML 注释与标签间多余换行空白，生成紧凑零注释生产 HTML。 */
function compactHtml(source) {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s*\n\s*</g, '><')
    .trim();
}

/** 递归枚举指定源码目录下所有待发布的有效文件，跳过隐藏项、测试目录与系统元数据文件。 */
function collectSourceFiles(rootDir) {
  const results = [];
  /** 深度遍历子目录并收集相对路径。 */
  function visit(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name.startsWith('._') || entry.name.startsWith('_')) continue;
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'test' || entry.name === 'tests') continue;
        visit(path.join(currentDir, entry.name));
      } else if (entry.isFile()) {
        const abs = path.join(currentDir, entry.name);
        results.push({ abs, rel: path.relative(rootDir, abs) });
      }
    }
  }
  visit(rootDir);
  return results;
}

/** 为大于等于 256 字节的静态文本资源同步生成 Brotli-11 (.br) 与 Gzip-9 (.gz) 预压缩伴生文件。 */
function writePrecompressedCompanions(targetFile) {
  const ext = path.extname(targetFile).toLowerCase();
  if (!PRECOMPRESS_EXTS.has(ext)) return;
  const raw = fs.readFileSync(targetFile);
  if (raw.byteLength < 256) return;

  const br = zlib.brotliCompressSync(raw, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
    },
  });
  const gz = zlib.gzipSync(raw, { level: 9 });
  fs.writeFileSync(`${targetFile}.br`, br);
  fs.writeFileSync(`${targetFile}.gz`, gz);
}

const SCRIPT_TAG = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const LINK_TAG = /<link\b([^>]*)>/gi;
const JS_SOURCE_EXTS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx']);

function htmlAttribute(attributes, name) {
  return attributes.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2] ?? '';
}

function frontendAsset(pageFile, reference, srcDir) {
  const normalized = new URL(reference, pathToFileURL(pageFile));
  if (normalized.protocol !== 'file:') return null;
  const resolved = fileURLToPath(normalized);
  if (!resolved.startsWith(srcDir + path.sep)) throw new Error(`前端引用超出源码目录：${reference}`);
  return resolved;
}

/** 源码 importmap 只添加发布版本查询参数。路径映射需显式进入构建器，避免改变模块身份。 */
function readFrontendPage(page, srcDir) {
  const html = compactHtml(fs.readFileSync(page.abs, 'utf8'));
  const entries = new Map();
  let sourceImports = {};
  for (const [, attributes, value] of html.matchAll(SCRIPT_TAG)) {
    const type = htmlAttribute(attributes, 'type').toLowerCase();
    if (type === 'importmap') {
      const { imports = {}, scopes = {} } = JSON.parse(value);
      if (Object.keys(scopes).length > 0) throw new Error(`构建尚未处理 ${page.rel} 的 importmap scopes`);
      for (const [key, target] of Object.entries(imports)) {
        if (!key.startsWith('./') || frontendAsset(page.abs, key, srcDir) !== frontendAsset(page.abs, target, srcDir)) {
          throw new Error(`构建尚未处理 ${page.rel} 的 importmap 重定向：${key}`);
        }
      }
      sourceImports = imports;
    } else if (type === 'module') {
      const source = htmlAttribute(attributes, 'src');
      if (!source) throw new Error(`模块入口须为独立文件：${page.rel}`);
      const module = frontendAsset(page.abs, source, srcDir);
      if (module) entries.set(source, module);
    }
  }
  return { ...page, html, entries, sourceImports };
}

/** 按静态依赖生成预加载。动态入口由运行时 import() 加载，共用块只以一个 URL 请求。 */
function writeFrontendPage(page, outputs, entryPaths, srcDir, dstDir) {
  const destination = path.join(dstDir, page.rel);
  const preloads = new Set();
  const collect = (outputPath, href) => {
    if (preloads.has(href)) return;
    const output = outputs.get(outputPath);
    if (!output) throw new Error(`前端构建缺少 ${outputPath}`);
    preloads.add(href);
    for (const dependency of output.imports) {
      if (dependency.external || dependency.kind !== 'import-statement') continue;
      const chunk = path.resolve(ROOT, dependency.path);
      const relative = path.relative(path.dirname(destination), chunk).split(path.sep).join('/');
      collect(chunk, relative.startsWith('.') ? relative : `./${relative}`);
    }
  };
  const publishedImports = Object.fromEntries(Object.entries(page.sourceImports).filter(([key]) =>
    entryPaths.has(frontendAsset(page.abs, key, srcDir))
  ));
  for (const [url, sourcePath] of page.entries) {
    const outputPath = entryPaths.get(sourcePath);
    if (!outputPath) throw new Error(`未生成前端入口：${sourcePath}`);
    collect(outputPath, url);
  }
  const html = page.html.replace(SCRIPT_TAG, (script, attributes) => {
    if (htmlAttribute(attributes, 'type').toLowerCase() !== 'importmap') return script;
    return `<script type="importmap" id="release-modules">${JSON.stringify({ imports: publishedImports })}</script>`;
  }).replace(LINK_TAG, (link, attributes) => {
    if (htmlAttribute(attributes, 'rel').toLowerCase() !== 'modulepreload') return link;
    return frontendAsset(page.abs, htmlAttribute(attributes, 'href'), srcDir) ? '' : link;
  }).replace(/<\/head>/i, close =>
    `${Array.from(preloads, href => `<link rel="modulepreload" href="${href}">`).join('')}${close}`
  );
  fs.writeFileSync(destination, html, 'utf8');
}

/** 构建《快乐biubiubiu》静态前端零明文生产制品目录（含同源支付配置与预压缩伴生文件）。 */
function buildStaticFrontend(esbuildBin, outRoot) {
  const srcDir = path.join(ROOT, 'dist');
  const dstDir = path.join(outRoot, 'tougaigu');
  fs.mkdirSync(dstDir, { recursive: true });

  const files = collectSourceFiles(srcDir);
  const pages = files.filter(file => file.rel.endsWith('.html')).map(page => readFrontendPage(page, srcDir));
  // 商城入口供既有发布验收访问，同一文件也供两个页面按需 import()。
  const entries = new Set([path.join(srcDir, 'commerce-ui.js'), ...pages.flatMap(page => [...page.entries.values()])]);
  const jsBuild = runEsbuild(esbuildBin, [
    ...entries,
    '--bundle', '--splitting', '--tree-shaking=true', '--minify',
    '--format=esm', '--target=es2022', '--platform=browser',
    // 画面模块的 new URL('./assets/...', import.meta.url) 在站点根目录解析。
    '--chunk-names=[name]-[hash]',
    `--outbase=${srcDir}`, `--outdir=${dstDir}`,
  ], path.join(outRoot, 'frontend.metafile.json'));
  const outputs = new Map(Object.entries(jsBuild.outputs).map(([file, output]) => [path.resolve(ROOT, file), output]));
  const entryPaths = new Map([...outputs].filter(([, output]) => output.entryPoint && entries.has(path.resolve(ROOT, output.entryPoint)))
    .map(([file, output]) => [path.resolve(ROOT, output.entryPoint), file]));
  const css = files.filter(file => file.rel.endsWith('.css')).map(file => file.abs);
  if (css.length) runEsbuild(esbuildBin, [...css, '--minify', `--outbase=${srcDir}`, `--outdir=${dstDir}`]);

  for (const { abs, rel } of files) {
    const ext = path.extname(rel).toLowerCase();
    if (JS_SOURCE_EXTS.has(ext) || ['.html', '.css', '.map'].includes(ext) || SOURCE_ART.has(rel)) continue;
    const dst = path.join(dstDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(abs, dst);
  }
  for (const page of pages) writeFrontendPage(page, outputs, entryPaths, srcDir, dstDir);
  verifyDynamicAssets(dstDir);

  // 核实拆包后仍可解析的静态与动态引用，包含脚本按 import.meta.url 解析的景片。
  for (const [file, output] of outputs) {
    for (const item of output.imports) {
      if (item.external || !outputs.has(path.resolve(ROOT, item.path))) {
        throw new Error(`产物引用未随包交付 ${item.path}`);
      }
    }
    const code = fs.readFileSync(file, 'utf8');
    for (const [, asset] of code.matchAll(/new URL\(["'](\.\/assets\/[^"']+)["'],import\.meta\.url\)/g)) {
      if (!fs.existsSync(path.resolve(path.dirname(file), asset))) throw new Error(`景片未随包交付 ${asset}`);
    }
  }

  fs.writeFileSync(
    path.join(dstDir, 'payment-config.json'),
    '{"apiOrigin":"https://biu.tougaigu.cn"}\n',
    'utf8'
  );

  for (const { abs } of collectSourceFiles(dstDir)) {
    writePrecompressedCompanions(abs);
  }
  return dstDir;
}

function bundledSidecarPackages(meta, projectDir) {
  const lock = JSON.parse(fs.readFileSync(path.join(projectDir, 'package-lock.json'), 'utf8'));
  const packages = new Map();
  for (const output of Object.values(meta.outputs)) {
    for (const [input, detail] of Object.entries(output.inputs)) {
      if (detail.bytesInOutput <= 0) continue;
      const relative = path.relative(projectDir, path.resolve(ROOT, input)).split(path.sep);
      const dependency = relative.lastIndexOf('node_modules');
      if (dependency < 0) continue;
      const scoped = relative[dependency + 1]?.startsWith('@');
      const packagePath = relative.slice(0, dependency + (scoped ? 3 : 2)).join('/');
      if (packages.has(packagePath)) continue;
      const expected = lock.packages[packagePath];
      if (!expected) throw new Error(`侧车依赖未锁定：${packagePath}`);
      const dir = path.join(projectDir, packagePath);
      const { name, version, license } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
      if (version !== expected.version || (expected.license && license !== expected.license)) {
        throw new Error(`侧车依赖与锁文件不符：${name}@${version}`);
      }
      packages.set(packagePath, { name, version, license, dir });
    }
  }
  return [...packages.values()].sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));
}

function readPackageLegalFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).filter(file => file.isFile() &&
    /^(?:licen[cs]e|notice|copying|copyright)(?:[._-].+)?$/i.test(file.name)
  ).map(file => ({ name: file.name, text: fs.readFileSync(path.join(dir, file.name), 'utf8') }));
}

function readmeLicense(dir) {
  const file = fs.readdirSync(dir).find(name => /^readme\.md$/i.test(name));
  if (!file) return '';
  const lines = fs.readFileSync(path.join(dir, file), 'utf8').split(/\r?\n/);
  const start = lines.findIndex(line => /^#{1,6}[ \t]+licen[cs]e[ \t]*$/i.test(line));
  if (start === -1) return '';
  const end = lines.findIndex((line, index) => index > start && /^#{1,6}[ \t]+/.test(line));
  return lines.slice(start + 1, end === -1 ? undefined : end).join('\n').trim();
}

/** 依 esbuild 实际内联的依赖生成许可证与署名清单，许可正文缺失则中止制品。 */
function writeSidecarLicenses(meta, projectDir, dstDir) {
  const bundled = bundledSidecarPackages(meta, projectDir);
  const licenses = path.join(dstDir, 'licenses');
  const inventory = [];
  const unknown = [];
  const verifiedTexts = path.join(projectDir, 'licenses');
  const sharedApache = fs.readFileSync(path.join(verifiedTexts, 'denque-Apache-2.0.txt'), 'utf8')
    .match(/^[\s\S]+?END OF TERMS AND CONDITIONS/);
  const completeMit = /Permission is hereby granted, free of charge[\s\S]+THE SOFTWARE IS PROVIDED/i;
  const completeIsc = /Permission to use, copy, modify, and\/or distribute[\s\S]+THE SOFTWARE IS PROVIDED/i;
  const completeApache = /TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION[\s\S]+END OF TERMS AND CONDITIONS/;

  for (const { name, version, license, dir } of bundled) {
    const legalFiles = readPackageLegalFiles(dir);
    if (license === 'MIT' && !legalFiles.some(file => completeMit.test(file.text))) {
      const text = name === 'qrcode-generator' && version === '2.0.4'
        ? fs.readFileSync(path.join(verifiedTexts, 'qrcode-generator-MIT.txt'), 'utf8')
        : readmeLicense(dir);
      if (completeMit.test(text)) legalFiles.push({ name: 'LICENSE.txt', text });
    }
    if (license === 'Apache-2.0' && !legalFiles.some(file => completeApache.test(file.text)) && sharedApache) {
      legalFiles.push({ name: 'Apache-2.0.txt', text: sharedApache[0] + '\n' });
    }
    const completeness = { MIT: completeMit, ISC: completeIsc, 'Apache-2.0': completeApache }[license];
    if (!(completeness instanceof RegExp) || !legalFiles.some(file => completeness.test(file.text))) {
      unknown.push(`${name}@${version} (${license || '未知许可'})`);
      continue;
    }
    const packageDirName = `${name}@${version}`;
    const packageDir = path.join(licenses, packageDirName);
    fs.mkdirSync(packageDir, { recursive: true });
    for (const { name: fileName, text } of legalFiles) fs.writeFileSync(path.join(packageDir, fileName), text, 'utf8');
    inventory.push({ name, version, license, files: legalFiles.map(file => `${packageDirName}/${file.name}`) });
  }
  if (unknown.length > 0) throw new Error(`侧车许可正文缺失或待核实：\n${unknown.join('\n')}`);
  fs.writeFileSync(path.join(licenses, 'inventory.json'), JSON.stringify(inventory, null, 2) + '\n', 'utf8');
}

/** 构建支付与星海云账号 Node 22 单文件内联压缩侧车制品并随附第三方开源许可证。 */
function buildPaymentSidecar(esbuildBin, outRoot) {
  const projectDir = path.join(ROOT, 'payments');
  const dstDir = path.join(outRoot, 'sidecar');
  fs.mkdirSync(dstDir, { recursive: true });
  const meta = runEsbuild(esbuildBin, [
    path.join(projectDir, 'http.mjs'),
    `--outfile=${path.join(dstDir, 'index.mjs')}`,
    '--bundle',
    '--tree-shaking=true',
    '--minify',
    '--format=esm',
    '--target=node22',
    '--platform=node',
    '--banner:js=import{createRequire as __olmiRequire}from"node:module";const require=__olmiRequire(import.meta.url);',
  ], path.join(outRoot, 'sidecar.metafile.json'));
  writeSidecarLicenses(meta, projectDir, dstDir);
  return dstDir;
}

/** 校验构建产物目录：强制执行零空文件、零 .map、零明文块注释门禁并写出 SHA-256 清单。 */
function verifyAndWriteManifest(targetDir, manifestPath) {
  const hashes = {};
  const problems = [];
  let totalBytes = 0;

  for (const { abs, rel } of collectSourceFiles(targetDir)) {
    const buf = fs.readFileSync(abs);
    totalBytes += buf.byteLength;
    const digest = crypto.createHash('sha256').update(buf).digest('hex');
    hashes[rel] = digest;
    if (digest === EMPTY_SHA256) problems.push(`EMPTY ${rel}`);
    if (rel.endsWith('.map')) problems.push(`SOURCEMAP ${rel}`);
    if (rel.endsWith('.js') || rel.endsWith('.mjs') || rel.endsWith('.html') || rel.endsWith('.css')) {
      const txt = buf.toString('utf8');
      if (/(?:\/\/|\/\*)[#@]\s*sourceMappingURL\s*=/.test(txt)) problems.push(`SOURCEMAP_REFERENCE ${rel}`);
      if (txt.includes('/**') || txt.includes('<!--')) {
        problems.push(`PLAINTEXT_COMMENT ${rel}`);
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(`零明文产物门禁未通过：\n${problems.join('\n')}`);
  }
  const ordered = Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(manifestPath, JSON.stringify(ordered, null, 2) + '\n', 'utf8');
  return { files: Object.keys(ordered).length, bytes: totalBytes };
}

/** 执行 prod-42 零明文生产构建主流程并输出前端与侧车产物摘要。 */
function main() {
  // 对已有非空目录拒绝写入，避免多个构建互删产物，或环境变量误指源码目录。
  const outBase = process.env.PROD42_OUT_DIR
    ? path.resolve(process.env.PROD42_OUT_DIR)
    : fs.mkdtempSync(path.join(os.tmpdir(), 'tougaigu-prod42-'));
  if (fs.existsSync(outBase) && (fs.lstatSync(outBase).isSymbolicLink() || fs.readdirSync(outBase).length)) {
    throw new Error('构建目标须为新的空目录，未修改已有文件。');
  }
  const artifactsDir = path.join(outBase, 'artifacts');
  fs.mkdirSync(artifactsDir, { recursive: true });

  const esbuildBin = resolveEsbuildBinary();
  const webDir = buildStaticFrontend(esbuildBin, artifactsDir);
  const sidecarDir = buildPaymentSidecar(esbuildBin, artifactsDir);

  const webSummary = verifyAndWriteManifest(webDir, path.join(outBase, 'tougaigu.hashes.json'));
  const sidecarSummary = verifyAndWriteManifest(sidecarDir, path.join(outBase, 'sidecar.hashes.json'));

  console.log(
    JSON.stringify({
      status: 'PROD42_BUILD_OK',
      outDir: outBase,
      tougaigu: webSummary,
      sidecar: sidecarSummary,
    })
  );
}

main();
