import latest from '../generated/latest-release.json';

type Asset = (typeof latest.assets)[number] & { os?: string; arch?: string };

const assets: Asset[] = latest.assets;

// 旧版站点快照只有 platform。相同架构的 Linux 和 macOS 不能靠文件名片段区分。
function findAsset(os: string, arch: string, legacyPlatform?: string) {
  return assets.find((asset) =>
    asset.os ? asset.os === os && asset.arch === arch : legacyPlatform && asset.platform === legacyPlatform
  );
}

export const windows = findAsset('windows', 'amd64', 'Windows');
export const linuxAmd64 = findAsset('linux', 'amd64', 'Linux AMD64');
export const linuxArm64 = findAsset('linux', 'arm64', 'Linux ARM64');
export const macArm64 = findAsset('darwin', 'arm64');
export const macAmd64 = findAsset('darwin', 'amd64');
export const macDownloads = [
  { label: 'Apple Silicon (arm64)', asset: macArm64 },
  { label: 'Intel (x64)', asset: macAmd64 }
];
