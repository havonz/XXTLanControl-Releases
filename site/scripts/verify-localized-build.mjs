import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const rawBase = process.env.BASE_PATH?.trim() || '/';
const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`;

const locales = [
  { locale: 'zh-CN', slug: '', docsSub: '' },
  { locale: 'zh-TW', slug: 'zh-tw', docsSub: 'zh-TW/' },
  { locale: 'en-US', slug: 'en', docsSub: 'en/' },
  { locale: 'ja-JP', slug: 'ja', docsSub: 'ja-JP/' },
  { locale: 'ko-KR', slug: 'ko', docsSub: 'ko-KR/' },
  { locale: 'vi-VN', slug: 'vi', docsSub: 'vi-VN/' },
  { locale: 'es-ES', slug: 'es', docsSub: 'es-ES/' },
  { locale: 'pt-BR', slug: 'pt-br', docsSub: 'pt-BR/' },
  { locale: 'ru-RU', slug: 'ru', docsSub: 'ru-RU/' },
  { locale: 'fr-FR', slug: 'fr', docsSub: 'fr-FR/' },
  { locale: 'de-DE', slug: 'de', docsSub: 'de-DE/' }
];

const dist = new URL('../dist/', import.meta.url);
const publicDir = new URL('../public/', import.meta.url);
const latestRelease = JSON.parse(
  await readFile(new URL('../src/generated/latest-release.json', import.meta.url), 'utf8')
);
const languagePreferenceKey = 'xxtouch.release.locale.v1';
const errors = [];

const verifyCommon = (pagePath, html, entry, subPath) => {
  const docsHref = `${base}docs/${entry.docsSub}`;
  const expectations = [
    `<html lang="${entry.locale}"`,
    `href="${docsHref}"`,
    `${base}logo.svg`,
    'data-theme-toggle',
    '<meta name="description"',
    '<title>'
  ];
  for (const expected of expectations) {
    if (!html.includes(expected)) {
      errors.push(`${pagePath}: missing ${expected}`);
    }
  }

  // 不应再出现跳转回 xxtouch.app 的外部文档链接
  if (html.includes('https://xxtouch.app/')) {
    errors.push(`${pagePath}: unexpected external link to https://xxtouch.app/`);
  }

  for (const alternate of locales) {
    if (!html.includes(`hreflang="${alternate.locale}"`)) {
      errors.push(`${pagePath}: missing hreflang ${alternate.locale}`);
    }
    if (!html.includes(`data-language-locale="${alternate.locale}"`)) {
      errors.push(`${pagePath}: missing persisted language choice ${alternate.locale}`);
    }
  }
  if (!html.includes('hreflang="x-default"')) {
    errors.push(`${pagePath}: missing hreflang x-default`);
  }

  const changelogNavLink = `<a href="${latestRelease.historyUrl}" target="_blank" rel="noopener noreferrer" class="site-nav-link">`;
  if (!latestRelease.historyUrl || !html.includes(changelogNavLink)) {
    errors.push(`${pagePath}: missing changelog nav link ${latestRelease.historyUrl}`);
  }

  const currentHref = [entry.slug, subPath].filter(Boolean).join('/');
  const expectedCurrentHref = currentHref ? `${base}${currentHref}/` : base;
  const currentLanguageLink = `<a href="${expectedCurrentHref}" class="language-menu-active" lang="${entry.locale}" hreflang="${entry.locale}" aria-current="page" data-language-locale="${entry.locale}">`;
  if (!html.includes('<nav class="language-menu"') || !html.includes('<summary class="language-menu-trigger">')) {
    errors.push(`${pagePath}: missing compact language menu`);
  }
  if (!html.includes(`data-language-preference-key="${languagePreferenceKey}"`)) {
    errors.push(`${pagePath}: missing language preference storage key`);
  }
  if (!html.includes(currentLanguageLink)) {
    errors.push(`${pagePath}: missing active language link ${expectedCurrentHref}`);
  }
};

for (const entry of locales) {
  // 1. 校验首页
  const homePath = entry.slug ? join(entry.slug, 'index.html') : 'index.html';
  try {
    const html = await readFile(new URL(homePath, dist), 'utf8');
    verifyCommon(homePath, html, entry, '');
    const downloadHref = entry.slug ? `${base}${entry.slug}/download/` : `${base}download/`;
    const previewPath = `preview/${entry.locale}/`;
    if (!html.includes('data-console-demo') || !html.includes(`src="${base}${previewPath}"`)) {
      errors.push(`${homePath}: missing localized console preview`);
    }
    await access(new URL(previewPath + 'index.html', dist));
    if (!html.includes(`href="${downloadHref}"`)) {
      errors.push(`${homePath}: missing link to download page ${downloadHref}`);
    }

    const hasLanguageRedirect = html.includes('data-language-redirect');
    if (entry.locale === 'zh-CN') {
      for (const expected of ['navigator.languages', 'window.location.replace', 'en-US']) {
        if (!hasLanguageRedirect || !html.includes(expected)) {
          errors.push(`${homePath}: missing root language negotiation ${expected}`);
        }
      }
    } else if (hasLanguageRedirect) {
      errors.push(`${homePath}: explicit locale route must not auto-redirect`);
    }
  } catch (error) {
    errors.push(`${homePath}: ${error.message}`);
  }

  // 2. 校验独立下载页
  const dlPath = entry.slug ? join(entry.slug, 'download', 'index.html') : join('download', 'index.html');
  try {
    const html = await readFile(new URL(dlPath, dist), 'utf8');
    verifyCommon(dlPath, html, entry, 'download');
    // 两个平台共享架构名，检查每个菜单的链接，避免用户取到另一个系统的 ZIP。
    for (const os of ['darwin', 'linux']) {
      const row = os === 'darwin' ? 'macos' : 'linux';
      const menu = html.split(`data-os-row="${row}"`)[1]?.split('</details>')[0] || '';
      for (const asset of latestRelease.assets.filter((item) => item.os === os)) {
        if (asset.arch !== 'universal' && !menu.includes(`href="${asset.downloadUrl}"`)) {
          errors.push(`${dlPath}: missing ${os}/${asset.arch} download`);
        }
      }
    }
    if (!html.includes('data-download-page') || !html.includes('data-docker-card')) {
      errors.push(`${dlPath}: missing download page sections`);
    }
  } catch (error) {
    errors.push(`${dlPath}: ${error.message}`);
  }

  // 3. 校验集成的站内文档目录
  const docsIndexPath = join('docs', entry.docsSub, 'index.html');
  try {
    await access(new URL(docsIndexPath, dist));
  } catch {
    errors.push(`${docsIndexPath}: missing integrated docs index`);
  }
}

await access(new URL('console-ui/entry.js', dist));
for (const asset of ['logo.svg', 'screenshot-002.png', 'screenshot-002-dark.png']) {
  try {
    await access(new URL(asset, publicDir));
  } catch {
    errors.push(`public/${asset}: missing static asset`);
  }
}

if (errors.length > 0) {
  throw new Error(`Localized site verification failed:\n${errors.join('\n')}`);
}

console.log(`Verified ${locales.length} locales × (home + download + integrated /docs/) with zero external xxtouch.app links.`);
