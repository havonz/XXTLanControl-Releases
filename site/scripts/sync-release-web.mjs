#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { access, cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const output = path.join(siteDir, process.argv.includes('--dev') ? 'public' : 'dist');
const targetDocsDir = path.join(output, 'docs');
const docsOnly = process.argv.includes('--docs-only');
const targetSiteUrl = (process.env.SITE_URL || 'https://xxtlc-releases.xxtouch.app').replace(/\/+$/, '');

async function hasIndex(dirPath) {
  try {
    await access(path.join(dirPath, 'index.html'));
    return true;
  } catch {
    return false;
  }
}

async function rewriteLegacyDocsOrigin(dirPath) {
  const legacyPrefix = 'https://xxtouch.app/docs/';
  const replacementPrefix = `${targetSiteUrl}/docs/`;
  if (legacyPrefix === replacementPrefix) return;

  async function walk(currentDir) {
    const entries = await readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.name.endsWith('.html') || entry.name.endsWith('.xml')) {
        const content = await readFile(fullPath, 'utf8');
        if (content.includes(legacyPrefix)) {
          await writeFile(fullPath, content.replaceAll(legacyPrefix, replacementPrefix), 'utf8');
        }
      }
    }
  }

  await walk(dirPath);
}

async function copyLocalDocs(sourceDir) {
  await rm(targetDocsDir, { recursive: true, force: true });
  await cp(sourceDir, targetDocsDir, { recursive: true });
  await rewriteLegacyDocsOrigin(targetDocsDir);
  console.log(`Synced integrated docs from local directory: ${sourceDir}`);
}

async function findExtractedWebDir(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(rootDir, entry.name, 'dist', 'web');
    if (await hasIndex(candidate)) {
      return candidate;
    }
  }
  const direct = path.join(rootDir, 'dist', 'web');
  if (await hasIndex(direct)) {
    return direct;
  }
  return '';
}

function resolveCandidateArchiveUrls(latest) {
  const assets = Array.isArray(latest.assets) ? latest.assets : [];
  // Linux 归档较小，与桌面安装包共用 dist/web。
  const ordered = [
    ...assets.filter((a) => /linux-arm64/i.test(`${a.platform} ${a.name}`)),
    ...assets.filter((a) => /linux-amd64/i.test(`${a.platform} ${a.name}`)),
    ...assets.filter((a) => !/linux-(arm64|amd64)/i.test(`${a.platform} ${a.name}`))
  ];

  const urls = [];
  for (const asset of ordered) {
    if (asset.downloadUrl && !urls.includes(asset.downloadUrl)) {
      urls.push(asset.downloadUrl);
    }
    if (asset.githubDownloadUrl && !urls.includes(asset.githubDownloadUrl)) {
      urls.push(asset.githubDownloadUrl);
    } else if (latest.releaseUrl?.includes('/releases/tag/') && asset.name) {
      const mirror = `${latest.releaseUrl.replace('/releases/tag/', '/releases/download/')}/${encodeURIComponent(asset.name)}`;
      if (!urls.includes(mirror)) {
        urls.push(mirror);
      }
    }
  }
  return urls;
}

async function downloadReleaseWeb({ needDocs, needConsole }) {
  const latestPath = path.join(siteDir, 'src', 'generated', 'latest-release.json');
  const latest = JSON.parse(await readFile(latestPath, 'utf8'));
  const urls = resolveCandidateArchiveUrls(latest);

  if (urls.length === 0) {
    throw new Error('No release archive URLs available for web assets.');
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'xxtlc-web-sync-'));
  try {
    const zipPath = path.join(tempDir, 'release.zip');
    const extractDir = path.join(tempDir, 'extracted');
    let downloadedFrom = '';

    for (const url of urls) {
      try {
        console.log(`Fetching release web bundle from ${url} ...`);
        const res = await fetch(url, {
          headers: { 'User-Agent': 'xxtlancontrol-release-pages-builder' }
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const buffer = Buffer.from(await res.arrayBuffer());
        await writeFile(zipPath, buffer);
        downloadedFrom = url;
        break;
      } catch (err) {
        console.warn(`Failed to fetch ${url}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    if (!downloadedFrom) {
      throw new Error('Failed to download any release archive for web assets.');
    }

    // 发布归档可能在 dist/web 外再包一层平台目录。
    const selection = ['*dist/web/index.html'];
    if (needDocs) selection.push('*dist/web/docs/*');
    if (needConsole) selection.push('*dist/web/assets/*', '*dist/web/favicon-*.png');
    const unzipResult = spawnSync('unzip', ['-q', '-o', zipPath, ...selection, '-d', extractDir], {
      stdio: 'pipe',
      encoding: 'utf8'
    });
    if (unzipResult.error) {
      throw unzipResult.error;
    }

    const webDir = await findExtractedWebDir(extractDir);
    if (!webDir) throw new Error('Missing dist/web/index.html in ' + downloadedFrom + ' (unzip ' + unzipResult.status + ')');
    if (needDocs) await copyLocalDocs(path.join(webDir, 'docs'));
    if (needConsole) await copyConsole(webDir);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function copyConsole(source) {
  const html = await readFile(path.join(source, 'index.html'), 'utf8');
  const entry = html.match(/<script\b[^>]*type="module"[^>]*src="([^"]+)"/i)?.[1];
  const styles = Array.from(html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/gi), match => match[1]);
  if (!entry || !styles.length) throw new Error('Missing console entry or styles in ' + source);

  const destination = path.join(output, 'console-ui');
  const assets = path.join(destination, 'assets');
  const base = (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '');
  const prefix = '/' + (base ? base + '/' : '') + 'console-ui/';
  await rm(destination, { recursive: true, force: true });
  await mkdir(assets, { recursive: true });

  const files = await readdir(path.join(source, 'assets'));
  const names = new Set(files);
  for (const file of files) {
    const from = path.join(source, 'assets', file);
    const to = path.join(assets, file);
    if (file.endsWith('.map')) continue;
    if (!/\.(?:js|css)$/.test(file)) {
      await cp(from, to);
      continue;
    }
    // 发行包以站点根目录为入口，预加载清单和编辑器 worker 同样需要指向演示目录。
    const content = (await readFile(from, 'utf8'))
      .replace(/(["'(])(\/?)assets\/([\w.-]+)(?=["')])/g, (original, quote, slash, name) =>
        names.has(name) ? quote + (slash ? prefix : prefix.slice(1)) + 'assets/' + name : original)
      .replace(/\/favicon-(\d+)\.png/g, prefix + 'favicon-$1.png')
      .replace(/(["'])\/docs\//g, '$1' + (base ? '/' + base : '') + '/docs/');
    await writeFile(to, content);
  }
  for (const icon of (await readdir(source)).filter(name => /^favicon-\d+\.png$/.test(name))) {
    await cp(path.join(source, icon), path.join(destination, icon));
  }
  const css = styles.map(href => 'assets/' + path.basename(href));
  const js = './assets/' + path.basename(entry);
  await writeFile(path.join(destination, 'entry.js'), [
    'await Promise.all(' + JSON.stringify(css) + '.map(path => new Promise((resolve, reject) => {',
    '  const link = document.createElement("link");',
    '  link.rel = "stylesheet"; link.href = new URL(path, import.meta.url).href;',
    '  link.onload = resolve; link.onerror = reject; document.head.append(link);',
    '})));',
    'await import(' + JSON.stringify(js) + ');',
    ''
  ].join('\n'));
  console.log('Synced interactive console from ' + source);
}

async function main() {
  const webDirs = [process.env.CONSOLE_WEB_DIST_DIR, path.resolve(siteDir, '../../XXTLanControl/dist/web')].filter(Boolean);
  const docsDirs = [process.env.DOCS_DIST_DIR, ...webDirs.map(dir => path.join(dir, 'docs')),
    path.resolve(siteDir, '../../XXTLanControl/docs-site/build/docs')].filter(Boolean);
  let needDocs = true;
  let needConsole = !docsOnly;
  for (const dir of docsDirs) {
    if (await hasIndex(dir)) {
      await copyLocalDocs(dir);
      needDocs = false;
      break;
    }
  }
  for (const dir of webDirs) {
    if (needConsole && await hasIndex(dir)) {
      await copyConsole(dir);
      needConsole = false;
      break;
    }
  }
  if (needDocs || needConsole) await downloadReleaseWeb({ needDocs, needConsole });
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
