#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { access, cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const targetDocsDir = path.join(siteDir, 'dist', 'docs');
const targetSiteUrl = (process.env.SITE_URL || 'https://xxtlc-releases.xxtouch.app').replace(/\/+$/, '');

async function hasDocsIndex(dirPath) {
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

async function findExtractedDocsDir(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(rootDir, entry.name, 'dist', 'web', 'docs');
    if (await hasDocsIndex(candidate)) {
      return candidate;
    }
  }
  const direct = path.join(rootDir, 'dist', 'web', 'docs');
  if (await hasDocsIndex(direct)) {
    return direct;
  }
  return '';
}

function resolveCandidateArchiveUrls(latest) {
  const assets = Array.isArray(latest.assets) ? latest.assets : [];
  // 优先选择体积最小的 Linux 归档，内部已完整包含 dist/web/docs/。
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

async function downloadAndExtractDocsFromRelease() {
  const latestPath = path.join(siteDir, 'src', 'generated', 'latest-release.json');
  const latest = JSON.parse(await readFile(latestPath, 'utf8'));
  const urls = resolveCandidateArchiveUrls(latest);

  if (urls.length === 0) {
    throw new Error('No release archive URLs available to extract docs from.');
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'xxtlc-docs-sync-'));
  try {
    const zipPath = path.join(tempDir, 'release.zip');
    const extractDir = path.join(tempDir, 'extracted');
    let downloadedFrom = '';

    for (const url of urls) {
      try {
        console.log(`Fetching docs bundle from ${url} ...`);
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
      throw new Error('Failed to download any release archive for docs extraction.');
    }

    // 单一通配同时匹配 <dir>/dist/web/docs/* 与顶层 dist/web/docs/*，避免 unzip 因空匹配返回 11。
    const unzipResult = spawnSync('unzip', ['-q', '-o', zipPath, '*dist/web/docs/*', '-d', extractDir], {
      stdio: 'pipe',
      encoding: 'utf8'
    });
    if (unzipResult.error) {
      throw unzipResult.error;
    }

    const extractedDocsDir = await findExtractedDocsDir(extractDir);
    if (!extractedDocsDir) {
      throw new Error(
        `Downloaded archive from ${downloadedFrom} did not contain dist/web/docs/index.html (unzip status=${unzipResult.status}).`
      );
    }

    await rm(targetDocsDir, { recursive: true, force: true });
    await cp(extractedDocsDir, targetDocsDir, { recursive: true });
    await rewriteLegacyDocsOrigin(targetDocsDir);
    console.log(`Synced integrated docs from release archive: ${downloadedFrom}`);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function main() {
  const localCandidates = [
    process.env.DOCS_DIST_DIR ? path.resolve(process.env.DOCS_DIST_DIR) : '',
    path.resolve(siteDir, '../../XXTLanControl/dist/web/docs'),
    path.resolve(siteDir, '../../XXTLanControl/docs-site/build/docs')
  ].filter(Boolean);

  for (const candidate of localCandidates) {
    if (await hasDocsIndex(candidate)) {
      await copyLocalDocs(candidate);
      return;
    }
  }

  await downloadAndExtractDocsFromRelease();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
