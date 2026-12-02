export const siteLocaleOrder = [
  'zh-CN',
  'zh-TW',
  'en-US',
  'ja-JP',
  'ko-KR',
  'vi-VN',
  'es-ES',
  'pt-BR',
  'ru-RU',
  'fr-FR',
  'de-DE'
] as const;

export type SiteLocale = (typeof siteLocaleOrder)[number];
export type PlatformKey = 'macos' | 'windows' | 'linux-amd64' | 'linux-arm64';

export const siteLocaleMeta: Record<SiteLocale, { nativeLabel: string; slug: string }> = {
  'zh-CN': { nativeLabel: '简体中文', slug: '' },
  'zh-TW': { nativeLabel: '繁體中文', slug: 'zh-tw' },
  'en-US': { nativeLabel: 'English', slug: 'en' },
  'ja-JP': { nativeLabel: '日本語', slug: 'ja' },
  'ko-KR': { nativeLabel: '한국어', slug: 'ko' },
  'vi-VN': { nativeLabel: 'Tiếng Việt', slug: 'vi' },
  'es-ES': { nativeLabel: 'Español', slug: 'es' },
  'pt-BR': { nativeLabel: 'Português (Brasil)', slug: 'pt-br' },
  'ru-RU': { nativeLabel: 'Русский', slug: 'ru' },
  'fr-FR': { nativeLabel: 'Français', slug: 'fr' },
  'de-DE': { nativeLabel: 'Deutsch', slug: 'de' }
};

export const siteLocaleBySlug = Object.fromEntries(
  siteLocaleOrder
    .filter((locale) => siteLocaleMeta[locale].slug)
    .map((locale) => [siteLocaleMeta[locale].slug, locale])
) as Record<string, SiteLocale>;

export interface FeatureBentoItem {
  eyebrow: string;
  title: string;
  desc: string;
  docPath: string;
  docLabel: string;
}

export interface QuickDeployItem {
  platform: string;
  summary: string;
}

export interface SiteCopy {
  homeTitle: string;
  homeDescription: string;
  downloadPageTitle: string;
  downloadPageDescription: string;
  navOverview: string;
  navFeatures: string;
  navDocs: string;
  navChangelog: string;
  navDownloadBtn: string;
  themeToggleLabel: string;
  languageNavLabel: string;

  // Hero
  heroHeadingLine1: string;
  heroHeadingLine2: string;
  heroSubtitle: string;
  heroDownloadNow: string;
  heroDownloadDetected: string;
  heroAllDownloads: string;
  tryHintPrefix: string;
  tryHints: string[];

  // Home features Bento
  featuresEyebrow: string;
  featuresTitle: string;
  featuresSubtitle: string;
  features: FeatureBentoItem[];

  // Home bottom CTA
  bottomCtaTitle: string;
  bottomCtaSubtitle: string;

  // Download page (/download)
  dlHeroTitle: string;
  dlHeroSubtitle: string;
  dlSectionDesktop: string;
  dlCardTitle: string;
  dlCardDesc: string;
  dlLearnMore: string;
  dlReleaseNotes: string;
  dlCurrentSystemBadge: string;
  dlMacLabel: string;
  dlMacSub: string;
  dlWinLabel: string;
  dlWinSub: string;
  dlLinuxLabel: string;
  dlLinuxSub: string;
  dlLinuxAmd64: string;
  dlLinuxArm64: string;
  dlSectionDocker: string;
  dlDockerDesc: string;
  dlDockerComposeTab: string;
  dlDockerGhcrTab: string;
  dlDockerHubTab: string;
  copyBtn: string;
  copiedBtn: string;
  copyManuallyPrompt: string;
  dlSectionQuickStart: string;
  quickDeployItems: QuickDeployItem[];
  dlHistoryLink: string;
  dlChecksumsLink: string;
  dlGithubMirrorNote: string;
  noAssets: string;

  // Footer
  footerTagline: string;
  footerDocs: string;
  footerDownload: string;
  footerReleases: string;
  footerIssues: string;
}

export const siteCopy: Record<SiteLocale, SiteCopy> = {
  'zh-CN': {
    homeTitle: 'XXTLanControl — XXTouch 局域网集中控制器',
    homeDescription: 'XXTLanControl 是 XXTouch 局域网集中控制器，跨平台支持 macOS、Windows、Linux 与 Docker，一站式管理设备、脚本、分组、计划任务与批量远控。',
    downloadPageTitle: '下载 XXTLanControl',
    downloadPageDescription: '获取适用于 macOS、Windows、Linux 与 Docker 的最新版 XXTLanControl。',
    navOverview: '控制台预览',
    navFeatures: '核心能力',
    navDocs: '文档',
    navChangelog: '更新日志',
    navDownloadBtn: '下载',
    themeToggleLabel: '切换浅色或深色主题',
    languageNavLabel: '选择语言',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: '局域网集中控制器',
    heroSubtitle: '在一个清爽高效的控制台里，完成设备发现、分组脚本编排、批量实时控制、计划任务与共享数据协作。',
    heroDownloadNow: '立即下载',
    heroDownloadDetected: '下载 {platform} 版',
    heroAllDownloads: '所有下载',
    tryHintPrefix: '真实交互体验：',
    tryHints: ['勾选分组联动选设备', 'Shift 连续多选', '启动 / 停止脚本看消息列', '打开批量实时控制', '右键设备行'],

    featuresEyebrow: '为多设备协作而设计',
    featuresTitle: '从设备编排到脚本协同，一气呵成',
    featuresSubtitle: '贴合实际批量作业工作流，把高频操作留在触手可及的位置。',
    features: [
      {
        eyebrow: '分组与设备编排',
        title: '多选分组，分组配置自动生效',
        desc: '按业务或批次整理设备，支持分组多选、拖拽排序与分组级脚本绑定；勾选分组运行脚本时，自动应用分组专属配置。',
        docPath: '/usage/group-management',
        docLabel: '了解分组规则'
      },
      {
        eyebrow: '实时控制与取色',
        title: '批量同屏操控与精准取色工作台',
        desc: '随时开启单台或批量实时画面，支持同步点击滑动、分辨率/画质调节，配合内置取色工作台与点阵字库工具快速调试脚本。',
        docPath: '/usage/remote-control',
        docLabel: '查看远控与取色'
      },
      {
        eyebrow: '自动化与共享数据',
        title: '计划任务、KVDB 与 TableDB',
        desc: '通过可视化工作流与定时调度驱动设备作业，搭配内置 KVDB 队列词典和 TableDB 结构化数据表实现多机原子领任务。',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: '查看自动化文档'
      },
      {
        eyebrow: '跨平台运行',
        title: '原生托盘与 Docker 无缝部署',
        desc: '提供 macOS、Windows 桌面托盘应用，以及 Linux 与多架构 Docker 镜像，开箱即用，随时通过局域网浏览器访问。',
        docPath: '/quick-start/',
        docLabel: '查看部署指南'
      }
    ],

    bottomCtaTitle: '准备好开始了吗？',
    bottomCtaSubtitle: '选择你的操作系统，几分钟内即可启动局域网控制中心。',

    dlHeroTitle: '下载 XXTLanControl',
    dlHeroSubtitle: '选择适合你操作系统的版本，自动与最新官方 Release 同步。',
    dlSectionDesktop: '桌面与服务器应用',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: '内置 Web 控制台与系统托盘，支持自动检查更新与局域网设备一键发现。',
    dlLearnMore: '完整文档',
    dlReleaseNotes: '最近更新',
    dlCurrentSystemBadge: '当前系统',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker 容器部署',
    dlDockerDesc: '同时发布至 GHCR 与 Docker Hub，支持 linux/amd64 与 linux/arm64 多架构。',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: '复制',
    copiedBtn: '已复制',
    copyManuallyPrompt: '请手动复制：',
    dlSectionQuickStart: '启动说明',
    quickDeployItems: [
      { platform: 'macOS', summary: '解压后将 XXTLanControl.app 拖入「应用程序」，使用 Sentinel 放行未签名应用后即可从菜单栏打开控制台。' },
      { platform: 'Windows', summary: '解压后双击托盘程序或运行 start-backend.cmd，启动后访问 http://127.0.0.1:46990。' },
      { platform: 'Linux', summary: '解压后执行 chmod +x start-backend.sh && ./start-backend.sh，脚本会自动匹配当前架构。' },
      { platform: 'Docker', summary: '映射 46990/tcp 与 31500/udp，并持久化挂载 /app/data 数据目录即可运行。' }
    ],
    dlHistoryLink: '全部历史版本',
    dlChecksumsLink: '校验文件 checksums.txt',
    dlGithubMirrorNote: '如需 GitHub 备用源，可前往',
    noAssets: '暂未获取到可下载资产，请稍后重试。',

    footerTagline: 'XXTouch 局域网集中控制器',
    footerDocs: '在线文档',
    footerDownload: '下载',
    footerReleases: 'GitHub Releases',
    footerIssues: '问题反馈'
  },
  'zh-TW': {
    homeTitle: 'XXTLanControl — XXTouch 區域網路集中控制器',
    homeDescription: 'XXTLanControl 是 XXTouch 區域網路集中控制器，跨平台支援 macOS、Windows、Linux 與 Docker。',
    downloadPageTitle: '下載 XXTLanControl',
    downloadPageDescription: '取得適用於 macOS、Windows、Linux 與 Docker 的最新版 XXTLanControl。',
    navOverview: '控制台預覽',
    navFeatures: '核心能力',
    navDocs: '說明文件',
    navChangelog: '更新日誌',
    navDownloadBtn: '下載',
    themeToggleLabel: '切換淺色或深色主題',
    languageNavLabel: '選擇語言',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: '區域網路集中控制器',
    heroSubtitle: '在俐落高效的控制台中，一站完成裝置探測、群組腳本編排、批次即時控制、排程任務與共用資料協作。',
    heroDownloadNow: '立即下載',
    heroDownloadDetected: '下載 {platform} 版',
    heroAllDownloads: '所有下載',
    tryHintPrefix: '真實互動體驗：',
    tryHints: ['勾選群組連動選取裝置', 'Shift 連續多選', '啟動 / 停止腳本觀察訊息欄', '開啟批次即時控制', '右鍵裝置列'],

    featuresEyebrow: '為多裝置協作而生',
    featuresTitle: '從裝置編排到腳本協同，一氣呵成',
    featuresSubtitle: '貼合真實批次作業流程，將常用操作放在最順手的位置。',
    features: [
      {
        eyebrow: '群組與裝置編排',
        title: '多選群組，群組設定自動生效',
        desc: '依業務或批次整理裝置，支援群組多選、拖曳排序與群組綁定腳本；勾選群組啟動時自動套用群組專屬設定。',
        docPath: '/usage/group-management',
        docLabel: '了解群組規則'
      },
      {
        eyebrow: '即時控制與取色',
        title: '批次同屏操控與精準取色工作台',
        desc: '隨時開啟單台或批次即時畫面，支援同步操作與畫質調整，搭配內建取色工作台與字庫工具快速除錯。',
        docPath: '/usage/remote-control',
        docLabel: '檢視遠控與取色'
      },
      {
        eyebrow: '自動化與共用資料',
        title: '排程任務、KVDB 與 TableDB',
        desc: '以視覺化工作流程與定時排程驅動裝置，搭配 KVDB 佇列詞典與 TableDB 資料表完成多機原子領取任務。',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: '檢視自動化文件'
      },
      {
        eyebrow: '跨平台執行',
        title: '原生系統匣與 Docker 快速部署',
        desc: '提供 macOS、Windows 系統匣應用與 Linux、Docker 多架構映像，開箱即用並支援區域網路瀏覽器連線。',
        docPath: '/quick-start/',
        docLabel: '檢視部署指南'
      }
    ],

    bottomCtaTitle: '準備好開始了嗎？',
    bottomCtaSubtitle: '選擇您的作業系統，數分鐘內即可啟動區域網路控制中心。',

    dlHeroTitle: '下載 XXTLanControl',
    dlHeroSubtitle: '選擇適合您作業系統的版本，自動與最新官方 Release 同步。',
    dlSectionDesktop: '桌面與伺服器應用',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: '內建 Web 控制台與系統匣，支援自動檢查更新與區域網路裝置一鍵探測。',
    dlLearnMore: '完整文件',
    dlReleaseNotes: '最近更新',
    dlCurrentSystemBadge: '目前系統',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker 容器部署',
    dlDockerDesc: '同步發布至 GHCR 與 Docker Hub，支援 linux/amd64 與 linux/arm64 多架構。',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: '複製',
    copiedBtn: '已複製',
    copyManuallyPrompt: '請手動複製：',
    dlSectionQuickStart: '啟動說明',
    quickDeployItems: [
      { platform: 'macOS', summary: '解壓縮後將 XXTLanControl.app 拖入「應用程式」，透過 Sentinel 放行未簽署應用即可由選單列開啟控制台。' },
      { platform: 'Windows', summary: '解壓縮後執行系統匣程式或 start-backend.cmd，啟動後造訪 http://127.0.0.1:46990。' },
      { platform: 'Linux', summary: '解壓縮後執行 chmod +x start-backend.sh && ./start-backend.sh，指令碼會自動匹配主機架構。' },
      { platform: 'Docker', summary: '對應 46990/tcp 與 31500/udp，並持久化掛載 /app/data 目錄即可運行。' }
    ],
    dlHistoryLink: '全部歷史版本',
    dlChecksumsLink: '校驗檔案 checksums.txt',
    dlGithubMirrorNote: '如需 GitHub 備用來源，可前往',
    noAssets: '目前沒有可下載的檔案，請稍後再試。',

    footerTagline: 'XXTouch 區域網路集中控制器',
    footerDocs: '線上文件',
    footerDownload: '下載',
    footerReleases: 'GitHub Releases',
    footerIssues: '問題回報'
  },
  'en-US': {
    homeTitle: 'XXTLanControl — XXTouch LAN Controller',
    homeDescription: 'Cross-platform LAN console for XXTouch. Orchestrate devices, groups, scripts, schedules, shared storage, and batch remote control.',
    downloadPageTitle: 'Download XXTLanControl',
    downloadPageDescription: 'Get the latest XXTLanControl for macOS, Windows, Linux, and Docker.',
    navOverview: 'Preview',
    navFeatures: 'Features',
    navDocs: 'Docs',
    navChangelog: 'Changelog',
    navDownloadBtn: 'Download',
    themeToggleLabel: 'Toggle light or dark theme',
    languageNavLabel: 'Choose language',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'Your XXTouch LAN Console',
    heroSubtitle: 'Discover devices, organize groups, orchestrate scripts, control screens in batches, and coordinate shared data from one clean workspace.',
    heroDownloadNow: 'Download Now',
    heroDownloadDetected: 'Download for {platform}',
    heroAllDownloads: 'All Downloads',
    tryHintPrefix: 'Try live interactions:',
    tryHints: ['Check groups to auto-select devices', 'Shift-select rows', 'Launch / stop scripts', 'Open Batch Remote', 'Right-click a row'],

    featuresEyebrow: 'Built for Fleet Workflows',
    featuresTitle: 'Everything you need to run devices at scale',
    featuresSubtitle: 'Designed around real multi-device operations without clutter.',
    features: [
      {
        eyebrow: 'Groups & Selection',
        title: 'Multi-group orchestration with preset overrides',
        desc: 'Organize devices by batch or task, multi-select groups with auto device selection, and bind dedicated scripts and configs per group.',
        docPath: '/usage/group-management',
        docLabel: 'Group rules'
      },
      {
        eyebrow: 'Remote & Color Picker',
        title: 'Batch live control & precision picker workbench',
        desc: 'Stream and synchronize actions across multiple screens with adjustable FPS and quality, paired with the built-in color picker studio.',
        docPath: '/usage/remote-control',
        docLabel: 'Remote & picker'
      },
      {
        eyebrow: 'Automation & Storage',
        title: 'Scheduler, KVDB, and TableDB built in',
        desc: 'Trigger visual workflows on schedules and coordinate devices atomically using shared KVDB queues and structured TableDB tables.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Automation docs'
      },
      {
        eyebrow: 'Cross-Platform',
        title: 'Native tray apps and multi-arch Docker',
        desc: 'Run natively on macOS and Windows with tray integration, or deploy headless on Linux and Docker across amd64 and arm64.',
        docPath: '/quick-start/',
        docLabel: 'Installation guide'
      }
    ],

    bottomCtaTitle: 'Ready to get started?',
    bottomCtaSubtitle: 'Pick your platform and launch your local device console in minutes.',

    dlHeroTitle: 'Download XXTLanControl',
    dlHeroSubtitle: 'Choose the package for your operating system. Always synced with the latest official release.',
    dlSectionDesktop: 'Desktop & Server',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Includes the Web console, system tray app, built-in updater, and instant LAN device discovery.',
    dlLearnMore: 'Documentation',
    dlReleaseNotes: 'Release notes',
    dlCurrentSystemBadge: 'Current OS',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker Container',
    dlDockerDesc: 'Published to GHCR and Docker Hub with native linux/amd64 and linux/arm64 support.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    copyManuallyPrompt: 'Copy manually:',
    dlSectionQuickStart: 'Quick Start',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Drag XXTLanControl.app into Applications, allow unsigned launch via Sentinel if needed, then open from the menu bar.' },
      { platform: 'Windows', summary: 'Extract the zip and launch the tray app or start-backend.cmd, then open http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Extract and run chmod +x start-backend.sh && ./start-backend.sh to launch the matching backend binary.' },
      { platform: 'Docker', summary: 'Expose 46990/tcp and 31500/udp and mount /app/data to persist state across upgrades.' }
    ],
    dlHistoryLink: 'All releases',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'Need the GitHub mirror? Visit',
    noAssets: 'No release assets are available yet. Please try again later.',

    footerTagline: 'XXTouch LAN Controller',
    footerDocs: 'Documentation',
    footerDownload: 'Download',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Issues'
  },
  'ja-JP': {
    homeTitle: 'XXTLanControl — XXTouch LAN 集中コントローラー',
    homeDescription: 'macOS、Windows、Linux、Docker に対応した XXTouch 公式 LAN コントローラー。',
    downloadPageTitle: 'XXTLanControl をダウンロード',
    downloadPageDescription: 'macOS、Windows、Linux、Docker 向けの最新版 XXTLanControl を取得します。',
    navOverview: 'プレビュー',
    navFeatures: '機能',
    navDocs: 'ドキュメント',
    navChangelog: '更新履歴',
    navDownloadBtn: 'ダウンロード',
    themeToggleLabel: 'ライト／ダークテーマを切替',
    languageNavLabel: '言語を選択',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'XXTouch LAN コントローラー',
    heroSubtitle: 'デバイス検出、グループ別スクリプト実行、一括リアルタイム操作、スケジューラー、共有データをひとつの画面で管理。',
    heroDownloadNow: '今すぐダウンロード',
    heroDownloadDetected: '{platform} 版をダウンロード',
    heroAllDownloads: 'すべてのダウンロード',
    tryHintPrefix: '操作を試す：',
    tryHints: ['グループ選択でデバイス連動', 'Shift 連続選択', 'スクリプト実行・停止', '一括リアルタイム制御', '行を右クリック'],

    featuresEyebrow: '複数デバイス運用のために',
    featuresTitle: 'デバイス管理から自動連携までシームレスに',
    featuresSubtitle: '日々の運用で頻繁に使う操作を、迷わず扱えるワークスペースに集約しました。',
    features: [
      {
        eyebrow: 'グループと編成',
        title: '複数グループ選択と設定の自動適用',
        desc: '用途ごとにデバイスを整理し、グループ複数選択や専用スクリプトの紐付けに対応します。',
        docPath: '/usage/group-management',
        docLabel: 'グループ管理を見る'
      },
      {
        eyebrow: '遠隔操作とカラーピッカー',
        title: '一括リアルタイム制御とピッカー作業台',
        desc: '複数端末の画面を同時に操作・監視でき、カラーピッカーや字庫ツールと連携して素早く検証できます。',
        docPath: '/usage/remote-control',
        docLabel: '遠隔操作を見る'
      },
      {
        eyebrow: '自動化と共有ストレージ',
        title: 'スケジューラー・KVDB・TableDB 内蔵',
        desc: '定期ワークフローから共有キュー・データテーブルまで標準搭載し、複数台でのタスク配分を簡単にします。',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: '自動化ガイドを見る'
      },
      {
        eyebrow: 'クロスプラットフォーム',
        title: 'トレイアプリとマルチアーキテクチャ Docker',
        desc: 'macOS・Windows の常駐アプリと Linux・Docker イメージを提供し、LAN 内からブラウザでアクセスできます。',
        docPath: '/quick-start/',
        docLabel: '導入ガイドを見る'
      }
    ],

    bottomCtaTitle: 'さっそく始めましょう',
    bottomCtaSubtitle: 'お使いの OS を選んで、数分で LAN コンソールを立ち上げられます。',

    dlHeroTitle: 'XXTLanControl をダウンロード',
    dlHeroSubtitle: 'お使いの環境に合ったパッケージをお選びください。最新リリースと自動同期します。',
    dlSectionDesktop: 'デスクトップ & サーバー',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Web コンソールとシステムトレイを内蔵。自動更新確認と LAN デバイス検出に対応。',
    dlLearnMore: 'ドキュメント',
    dlReleaseNotes: 'リリースノート',
    dlCurrentSystemBadge: '現在の OS',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker コンテナ',
    dlDockerDesc: 'GHCR と Docker Hub に公開。linux/amd64 と linux/arm64 に対応します。',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'コピー',
    copiedBtn: 'コピー済み',
    copyManuallyPrompt: '手動でコピーしてください：',
    dlSectionQuickStart: '起動手順',
    quickDeployItems: [
      { platform: 'macOS', summary: 'XXTLanControl.app を「アプリケーション」へ移動し、Sentinel で未署名起動を許可したあとメニューバーから開きます。' },
      { platform: 'Windows', summary: '展開後にトレイアプリまたは start-backend.cmd を起動し、http://127.0.0.1:46990 を開きます。' },
      { platform: 'Linux', summary: '展開後に chmod +x start-backend.sh && ./start-backend.sh を実行するとアーキテクチャに応じて起動します。' },
      { platform: 'Docker', summary: '46990/tcp と 31500/udp を公開し、/app/data をボリュームマウントしてください。' }
    ],
    dlHistoryLink: 'リリース履歴',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'GitHub ミラーが必要な場合はこちら：',
    noAssets: 'ダウンロード可能なファイルがまだありません。',

    footerTagline: 'XXTouch LAN コントローラー',
    footerDocs: 'ドキュメント',
    footerDownload: 'ダウンロード',
    footerReleases: 'GitHub Releases',
    footerIssues: 'フィードバック'
  },
  'ko-KR': {
    homeTitle: 'XXTLanControl — XXTouch LAN 중앙 제어기',
    homeDescription: 'macOS, Windows, Linux 및 Docker를 지원하는 XXTouch LAN 중앙 제어기.',
    downloadPageTitle: 'XXTLanControl 다운로드',
    downloadPageDescription: 'macOS, Windows, Linux, Docker용 최신 XXTLanControl을 내려받으세요.',
    navOverview: '미리보기',
    navFeatures: '핵심 기능',
    navDocs: '문서',
    navChangelog: '변경 기록',
    navDownloadBtn: '다운로드',
    themeToggleLabel: '라이트/다크 테마 전환',
    languageNavLabel: '언어 선택',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'XXTouch LAN 중앙 제어기',
    heroSubtitle: '기기 검색, 그룹별 스크립트 실행, 일괄 실시간 제어, 스케줄러 및 공유 데이터를 하나의 워크스페이스에서 관리하세요.',
    heroDownloadNow: '지금 다운로드',
    heroDownloadDetected: '{platform}용 다운로드',
    heroAllDownloads: '모든 다운로드',
    tryHintPrefix: '직접 체험:',
    tryHints: ['그룹 체크로 기기 연동 선택', 'Shift 연속 선택', '스크립트 실행/중지', '일괄 실시간 제어 열기', '기기 행 우클릭'],

    featuresEyebrow: '다중 기기 워크플로',
    featuresTitle: '기기 편성부터 자동화까지 한 번에',
    featuresSubtitle: '실제 운영 흐름에 맞춰 자주 쓰는 기능을 간결하게 담았습니다.',
    features: [
      {
        eyebrow: '그룹 및 편성',
        title: '다중 그룹 선택과 전용 설정 자동 적용',
        desc: '작업별로 기기를 묶고 여러 그룹을 동시에 선택할 수 있으며, 그룹에 연결된 스크립트와 설정이 자동 적용됩니다.',
        docPath: '/usage/group-management',
        docLabel: '그룹 규칙 보기'
      },
      {
        eyebrow: '실시간 제어 및 색상 추출',
        title: '일괄 실시간 제어와 컬러 피커 워크벤치',
        desc: '여러 기기 화면을 동시에 조작하며 해상도·화질을 조절하고, 내장 컬러 피커로 빠르게 스크립트를 검증합니다.',
        docPath: '/usage/remote-control',
        docLabel: '원격 제어 보기'
      },
      {
        eyebrow: '자동화 및 공유 데이터',
        title: '스케줄러 · KVDB · TableDB 내장',
        desc: '예약 워크플로와 공유 큐·데이터 테이블을 기본 제공해 다수 기기의 작업 분배를 깔끔하게 처리합니다.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: '자동화 문서 보기'
      },
      {
        eyebrow: '크로스 플랫폼',
        title: '네이티브 트레이 앱과 멀티 아키텍처 Docker',
        desc: 'macOS, Windows 트레이 앱과 Linux, Docker 이미지를 제공해 LAN 브라우저에서 즉시 접속할 수 있습니다.',
        docPath: '/quick-start/',
        docLabel: '설치 안내 보기'
      }
    ],

    bottomCtaTitle: '지금 시작해 보세요',
    bottomCtaSubtitle: '운영 체제를 선택하고 몇 분 만에 LAN 제어 콘솔을 실행할 수 있습니다.',

    dlHeroTitle: 'XXTLanControl 다운로드',
    dlHeroSubtitle: '사용 중인 운영 체제에 맞는 패키지를 선택하세요. 최신 릴리스와 자동 동기화됩니다.',
    dlSectionDesktop: '데스크톱 및 서버',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: '웹 콘솔, 시스템 트레이, 자동 업데이트 확인 및 LAN 기기 검색 기능을 포함합니다.',
    dlLearnMore: '전체 문서',
    dlReleaseNotes: '최근 업데이트',
    dlCurrentSystemBadge: '현재 OS',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker 컨테이너',
    dlDockerDesc: 'GHCR 및 Docker Hub에 동시 게시되며 linux/amd64, linux/arm64를 지원합니다.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: '복사',
    copiedBtn: '복사됨',
    copyManuallyPrompt: '직접 복사하세요:',
    dlSectionQuickStart: '빠른 시작',
    quickDeployItems: [
      { platform: 'macOS', summary: 'XXTLanControl.app을 응용 프로그램으로 옮기고 Sentinel로 실행을 허용한 뒤 메뉴 막대에서 여세요.' },
      { platform: 'Windows', summary: '압축 해제 후 트레이 앱 또는 start-backend.cmd를 실행하고 http://127.0.0.1:46990에 접속하세요.' },
      { platform: 'Linux', summary: '압축 해제 후 chmod +x start-backend.sh && ./start-backend.sh를 실행하면 아키텍처에 맞게 시작됩니다.' },
      { platform: 'Docker', summary: '46990/tcp, 31500/udp 포트를 열고 /app/data 볼륨을 마운트해 실행하세요.' }
    ],
    dlHistoryLink: '모든 릴리스',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'GitHub 미러가 필요하다면:',
    noAssets: '아직 다운로드할 수 있는 파일이 없습니다.',

    footerTagline: 'XXTouch LAN 중앙 제어기',
    footerDocs: '문서',
    footerDownload: '다운로드',
    footerReleases: 'GitHub Releases',
    footerIssues: '이슈 및 피드백'
  },
  'vi-VN': {
    homeTitle: 'XXTLanControl — Bộ điều khiển mạng LAN cho XXTouch',
    homeDescription: 'Bộ điều khiển mạng LAN đa nền tảng cho XXTouch, hỗ trợ macOS, Windows, Linux và Docker.',
    downloadPageTitle: 'Tải xuống XXTLanControl',
    downloadPageDescription: 'Tải phiên bản XXTLanControl mới nhất cho macOS, Windows, Linux và Docker.',
    navOverview: 'Xem trước',
    navFeatures: 'Tính năng',
    navDocs: 'Tài liệu',
    navChangelog: 'Cập nhật',
    navDownloadBtn: 'Tải xuống',
    themeToggleLabel: 'Chuyển giao diện sáng/tối',
    languageNavLabel: 'Chọn ngôn ngữ',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'Bộ điều khiển mạng LAN',
    heroSubtitle: 'Phát hiện thiết bị, sắp xếp nhóm, chạy tập lệnh, điều khiển đồng thời nhiều màn hình và đồng bộ dữ liệu trong một không gian gọn gàng.',
    heroDownloadNow: 'Tải ngay',
    heroDownloadDetected: 'Tải bản {platform}',
    heroAllDownloads: 'Tất cả bản tải',
    tryHintPrefix: 'Thử tương tác:',
    tryHints: ['Chọn nhóm tự động chọn thiết bị', 'Giữ Shift chọn liên tiếp', 'Chạy / dừng tập lệnh', 'Mở điều khiển hàng loạt', 'Nhấp phải dòng thiết bị'],

    featuresEyebrow: 'Thiết kế cho vận hành nhiều thiết bị',
    featuresTitle: 'Từ phân nhóm đến tự động hóa liền mạch',
    featuresSubtitle: 'Tối ưu cho quy trình thực tế, mọi thao tác chính đều ngay tầm tay.',
    features: [
      {
        eyebrow: 'Nhóm & điều phối',
        title: 'Chọn nhiều nhóm và tự động áp dụng cấu hình',
        desc: 'Phân nhóm theo tác vụ, chọn nhiều nhóm đồng thời và gắn tập lệnh cùng cấu hình riêng cho từng nhóm.',
        docPath: '/usage/group-management',
        docLabel: 'Xem quản lý nhóm'
      },
      {
        eyebrow: 'Điều khiển & lấy màu',
        title: 'Điều khiển đồng loạt và bàn làm việc lấy màu',
        desc: 'Xem và thao tác nhiều màn hình cùng lúc, điều chỉnh độ phân giải và FPS kết hợp bộ công cụ lấy màu tích hợp.',
        docPath: '/usage/remote-control',
        docLabel: 'Xem điều khiển từ xa'
      },
      {
        eyebrow: 'Tự động hóa & dữ liệu',
        title: 'Lịch tác vụ, KVDB và TableDB tích hợp sẵn',
        desc: 'Chạy quy trình theo lịch và phân phối dữ liệu nguyên tử giữa nhiều thiết bị qua KVDB và TableDB.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Xem tài liệu tự động hóa'
      },
      {
        eyebrow: 'Đa nền tảng',
        title: 'Ứng dụng khay hệ thống và Docker đa kiến trúc',
        desc: 'Chạy mượt trên macOS, Windows, Linux và Docker amd64/arm64, truy cập dễ dàng qua trình duyệt trong mạng LAN.',
        docPath: '/quick-start/',
        docLabel: 'Xem hướng dẫn cài đặt'
      }
    ],

    bottomCtaTitle: 'Sẵn sàng bắt đầu?',
    bottomCtaSubtitle: 'Chọn hệ điều hành của bạn và khởi chạy bảng điều khiển chỉ trong vài phút.',

    dlHeroTitle: 'Tải xuống XXTLanControl',
    dlHeroSubtitle: 'Chọn gói phù hợp với hệ điều hành của bạn, luôn đồng bộ với bản phát hành mới nhất.',
    dlSectionDesktop: 'Máy tính & Máy chủ',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Tích hợp Web Console, ứng dụng khay hệ thống, tự kiểm tra cập nhật và quét thiết bị LAN.',
    dlLearnMore: 'Tài liệu',
    dlReleaseNotes: 'Ghi chú phát hành',
    dlCurrentSystemBadge: 'Hệ điều hành hiện tại',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Triển khai Docker',
    dlDockerDesc: 'Phát hành trên GHCR và Docker Hub, hỗ trợ linux/amd64 và linux/arm64.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Sao chép',
    copiedBtn: 'Đã sao chép',
    copyManuallyPrompt: 'Hãy sao chép thủ công:',
    dlSectionQuickStart: 'Khởi chạy nhanh',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Kéo XXTLanControl.app vào Ứng dụng, cho phép qua Sentinel nếu cần rồi mở từ thanh menu.' },
      { platform: 'Windows', summary: 'Giải nén và chạy ứng dụng khay hoặc start-backend.cmd, sau đó mở http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Giải nén rồi chạy chmod +x start-backend.sh && ./start-backend.sh để tự chọn bản phù hợp.' },
      { platform: 'Docker', summary: 'Mở cổng 46990/tcp, 31500/udp và gắn volume /app/data để lưu dữ liệu bền vững.' }
    ],
    dlHistoryLink: 'Tất cả phiên bản',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'Cần nguồn dự phòng GitHub? Xem tại',
    noAssets: 'Chưa có tệp nào để tải xuống.',

    footerTagline: 'Bộ điều khiển mạng LAN cho XXTouch',
    footerDocs: 'Tài liệu',
    footerDownload: 'Tải xuống',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Báo lỗi'
  },
  'es-ES': {
    homeTitle: 'XXTLanControl — Controlador LAN para XXTouch',
    homeDescription: 'Controlador LAN multiplataforma para XXTouch compatible con macOS, Windows, Linux y Docker.',
    downloadPageTitle: 'Descargar XXTLanControl',
    downloadPageDescription: 'Obtén la última versión de XXTLanControl para macOS, Windows, Linux y Docker.',
    navOverview: 'Vista previa',
    navFeatures: 'Funciones',
    navDocs: 'Documentación',
    navChangelog: 'Cambios',
    navDownloadBtn: 'Descargar',
    themeToggleLabel: 'Cambiar tema claro u oscuro',
    languageNavLabel: 'Elegir idioma',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'Controlador LAN de XXTouch',
    heroSubtitle: 'Descubre dispositivos, organiza grupos, ejecuta scripts, controla pantallas en lote y coordina datos compartidos desde una sola consola.',
    heroDownloadNow: 'Descargar ahora',
    heroDownloadDetected: 'Descargar para {platform}',
    heroAllDownloads: 'Todas las descargas',
    tryHintPrefix: 'Prueba en vivo:',
    tryHints: ['Marca grupos para seleccionar dispositivos', 'Selección con Shift', 'Iniciar / detener scripts', 'Control remoto en lote', 'Clic derecho en una fila'],

    featuresEyebrow: 'Pensado para flotas de dispositivos',
    featuresTitle: 'De la organización de grupos a la automatización',
    featuresSubtitle: 'Diseñado alrededor de flujos reales para mantener lo importante al alcance.',
    features: [
      {
        eyebrow: 'Grupos y selección',
        title: 'Selección múltiple de grupos con ajustes propios',
        desc: 'Clasifica dispositivos por lote, selecciona varios grupos a la vez y vincula scripts y configuraciones dedicadas.',
        docPath: '/usage/group-management',
        docLabel: 'Ver grupos'
      },
      {
        eyebrow: 'Control remoto y color',
        title: 'Control simultáneo y mesa de captura de color',
        desc: 'Opera varias pantallas a la vez con control de calidad y FPS, junto al selector de color integrado.',
        docPath: '/usage/remote-control',
        docLabel: 'Ver control remoto'
      },
      {
        eyebrow: 'Automatización y datos',
        title: 'Tareas programadas, KVDB y TableDB integrados',
        desc: 'Programa flujos visuales y coordina tareas entre dispositivos usando colas KVDB y tablas TableDB.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Ver automatización'
      },
      {
        eyebrow: 'Multiplataforma',
        title: 'App de bandeja nativa y Docker multiarquitectura',
        desc: 'Disponible para macOS, Windows, Linux y contenedores Docker amd64/arm64 con acceso web en LAN.',
        docPath: '/quick-start/',
        docLabel: 'Guía de instalación'
      }
    ],

    bottomCtaTitle: '¿Listo para empezar?',
    bottomCtaSubtitle: 'Elige tu sistema operativo y pon en marcha tu consola LAN en minutos.',

    dlHeroTitle: 'Descargar XXTLanControl',
    dlHeroSubtitle: 'Elige el paquete para tu sistema operativo. Siempre sincronizado con la última versión oficial.',
    dlSectionDesktop: 'Escritorio y Servidor',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Incluye consola web, app en la bandeja del sistema, actualizaciones y descubrimiento LAN.',
    dlLearnMore: 'Documentación',
    dlReleaseNotes: 'Notas de versión',
    dlCurrentSystemBadge: 'Sistema actual',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Contenedor Docker',
    dlDockerDesc: 'Publicado en GHCR y Docker Hub con soporte nativo para linux/amd64 y linux/arm64.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Copiar',
    copiedBtn: 'Copiado',
    copyManuallyPrompt: 'Copia manualmente:',
    dlSectionQuickStart: 'Inicio rápido',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Arrastra XXTLanControl.app a Aplicaciones, permite apps sin firmar con Sentinel si hace falta y abre desde la barra de menús.' },
      { platform: 'Windows', summary: 'Descomprime y ejecuta la app de bandeja o start-backend.cmd, luego abre http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Descomprime y ejecuta chmod +x start-backend.sh && ./start-backend.sh.' },
      { platform: 'Docker', summary: 'Expón 46990/tcp y 31500/udp y monta /app/data para persistir los datos.' }
    ],
    dlHistoryLink: 'Todas las versiones',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: '¿Buscas el espejo de GitHub? Visita',
    noAssets: 'Todavía no hay archivos disponibles.',

    footerTagline: 'Controlador LAN para XXTouch',
    footerDocs: 'Documentación',
    footerDownload: 'Descargar',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Incidencias'
  },
  'pt-BR': {
    homeTitle: 'XXTLanControl — Controlador LAN para XXTouch',
    homeDescription: 'Controlador LAN multiplataforma para XXTouch com suporte a macOS, Windows, Linux e Docker.',
    downloadPageTitle: 'Baixar XXTLanControl',
    downloadPageDescription: 'Baixe a versão mais recente do XXTLanControl para macOS, Windows, Linux e Docker.',
    navOverview: 'Prévia',
    navFeatures: 'Recursos',
    navDocs: 'Documentação',
    navChangelog: 'Novidades',
    navDownloadBtn: 'Baixar',
    themeToggleLabel: 'Alternar tema claro ou escuro',
    languageNavLabel: 'Escolher idioma',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'Controlador LAN do XXTouch',
    heroSubtitle: 'Descubra dispositivos, organize grupos, execute scripts, controle telas em lote e coordene dados compartilhados em um só lugar.',
    heroDownloadNow: 'Baixar agora',
    heroDownloadDetected: 'Baixar para {platform}',
    heroAllDownloads: 'Todos os downloads',
    tryHintPrefix: 'Experimente ao vivo:',
    tryHints: ['Marque grupos para selecionar dispositivos', 'Seleção com Shift', 'Iniciar / parar scripts', 'Abrir controle em lote', 'Botão direito na linha'],

    featuresEyebrow: 'Feito para múltiplos dispositivos',
    featuresTitle: 'Da organização em grupos à automação contínua',
    featuresSubtitle: 'Projetado em torno de fluxos reais para manter tudo ágil e direto.',
    features: [
      {
        eyebrow: 'Grupos e seleção',
        title: 'Seleção múltipla de grupos com configurações dedicadas',
        desc: 'Agrupe dispositivos por tarefa, selecione vários grupos ao mesmo tempo e vincule scripts e parâmetros próprios.',
        docPath: '/usage/group-management',
        docLabel: 'Ver grupos'
      },
      {
        eyebrow: 'Controle remoto e cores',
        title: 'Controle simultâneo e bancada de captura de cores',
        desc: 'Interaja com várias telas ao mesmo tempo com ajuste de FPS e qualidade, além da ferramenta integrada de cores.',
        docPath: '/usage/remote-control',
        docLabel: 'Ver controle remoto'
      },
      {
        eyebrow: 'Automação e dados',
        title: 'Agendador, KVDB e TableDB integrados',
        desc: 'Execute fluxos agendados e distribua tarefas atomicamente usando filas KVDB e tabelas TableDB.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Ver automação'
      },
      {
        eyebrow: 'Multiplataforma',
        title: 'App nativo na bandeja e Docker multiarquitetura',
        desc: 'Disponível para macOS, Windows, Linux e Docker amd64/arm64 com acesso web na rede local.',
        docPath: '/quick-start/',
        docLabel: 'Guia de instalação'
      }
    ],

    bottomCtaTitle: 'Pronto para começar?',
    bottomCtaSubtitle: 'Escolha seu sistema operacional e inicie seu console LAN em poucos minutos.',

    dlHeroTitle: 'Baixar XXTLanControl',
    dlHeroSubtitle: 'Escolha o pacote do seu sistema operacional. Sempre sincronizado com a versão oficial.',
    dlSectionDesktop: 'Desktop e Servidor',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Inclui console Web, aplicativo de bandeja, atualizador integrado e descoberta LAN.',
    dlLearnMore: 'Documentação',
    dlReleaseNotes: 'Notas da versão',
    dlCurrentSystemBadge: 'Sistema atual',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Contêiner Docker',
    dlDockerDesc: 'Publicado no GHCR e Docker Hub com suporte nativo a linux/amd64 e linux/arm64.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Copiar',
    copiedBtn: 'Copiado',
    copyManuallyPrompt: 'Copie manualmente:',
    dlSectionQuickStart: 'Início rápido',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Arraste XXTLanControl.app para Aplicativos, libere via Sentinel se necessário e abra pela barra de menus.' },
      { platform: 'Windows', summary: 'Extraia o pacote e execute o app da bandeja ou start-backend.cmd, depois acesse http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Extraia e execute chmod +x start-backend.sh && ./start-backend.sh.' },
      { platform: 'Docker', summary: 'Exponha 46990/tcp e 31500/udp e monte /app/data para manter os dados.' }
    ],
    dlHistoryLink: 'Todas as versões',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'Precisa do espelho no GitHub? Acesse',
    noAssets: 'Ainda não há arquivos disponíveis para download.',

    footerTagline: 'Controlador LAN para XXTouch',
    footerDocs: 'Documentação',
    footerDownload: 'Downloads',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Problemas'
  },
  'ru-RU': {
    homeTitle: 'XXTLanControl — LAN-контроллер для XXTouch',
    homeDescription: 'Кроссплатформенный LAN-контроллер XXTouch для macOS, Windows, Linux и Docker.',
    downloadPageTitle: 'Загрузить XXTLanControl',
    downloadPageDescription: 'Последняя версия XXTLanControl для macOS, Windows, Linux и Docker.',
    navOverview: 'Превью',
    navFeatures: 'Возможности',
    navDocs: 'Документация',
    navChangelog: 'Изменения',
    navDownloadBtn: 'Загрузить',
    themeToggleLabel: 'Переключить светлую или тёмную тему',
    languageNavLabel: 'Выбрать язык',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'LAN-контроллер XXTouch',
    heroSubtitle: 'Обнаружение устройств, группы, запуск скриптов, пакетное удалённое управление, расписания и общие данные в одном окне.',
    heroDownloadNow: 'Загрузить сейчас',
    heroDownloadDetected: 'Загрузить для {platform}',
    heroAllDownloads: 'Все загрузки',
    tryHintPrefix: 'Попробуйте прямо здесь:',
    tryHints: ['Группы автоматически выбирают устройства', 'Выделение с Shift', 'Запуск / остановка скрипта', 'Пакетный экран', 'ПКМ по строке'],

    featuresEyebrow: 'Для работы с парком устройств',
    featuresTitle: 'От группировки устройств до автоматизации',
    featuresSubtitle: 'Продуманная рабочая среда для ежедневного управления устройствами.',
    features: [
      {
        eyebrow: 'Группы и выбор',
        title: 'Мультивыбор групп и собственные пресеты',
        desc: 'Группируйте устройства по задачам, выбирайте несколько групп сразу и привязывайте к каждой свой скрипт и настройки.',
        docPath: '/usage/group-management',
        docLabel: 'О группах'
      },
      {
        eyebrow: 'Удалённый экран и пипетка',
        title: 'Пакетное управление экранами и студия цвета',
        desc: 'Управляйте сразу несколькими экранами с настройкой FPS и качества, используя встроенную пипетку и редактор матриц.',
        docPath: '/usage/remote-control',
        docLabel: 'Удалённое управление'
      },
      {
        eyebrow: 'Автоматизация и данные',
        title: 'Планировщик, KVDB и TableDB внутри',
        desc: 'Запускайте рабочие процессы по расписанию и распределяйте задачи между устройствами через KVDB и TableDB.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Автоматизация'
      },
      {
        eyebrow: 'Кроссплатформенность',
        title: 'Трей-приложение и мультиархитектурный Docker',
        desc: 'Готовые сборки для macOS, Windows, Linux и Docker (amd64/arm64) с доступом по локальной сети.',
        docPath: '/quick-start/',
        docLabel: 'Установка'
      }
    ],

    bottomCtaTitle: 'Готовы начать?',
    bottomCtaSubtitle: 'Выберите платформу и запустите локальную консоль за пару минут.',

    dlHeroTitle: 'Загрузить XXTLanControl',
    dlHeroSubtitle: 'Выберите пакет для вашей ОС. Страница автоматически синхронизируется с релизами.',
    dlSectionDesktop: 'ПК и сервер',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Встроенная веб-консоль, трей-приложение, автообновление и поиск устройств в локальной сети.',
    dlLearnMore: 'Документация',
    dlReleaseNotes: 'О выпуске',
    dlCurrentSystemBadge: 'Ваша ОС',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker-контейнер',
    dlDockerDesc: 'Публикуется в GHCR и Docker Hub для linux/amd64 и linux/arm64.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Копировать',
    copiedBtn: 'Скопировано',
    copyManuallyPrompt: 'Скопируйте вручную:',
    dlSectionQuickStart: 'Быстрый старт',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Переместите XXTLanControl.app в «Программы», разрешите запуск через Sentinel при необходимости и откройте из строки меню.' },
      { platform: 'Windows', summary: 'Распакуйте архив и запустите трей или start-backend.cmd, затем откройте http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Распакуйте и выполните chmod +x start-backend.sh && ./start-backend.sh.' },
      { platform: 'Docker', summary: 'Пробросьте 46990/tcp и 31500/udp и смонтируйте том /app/data.' }
    ],
    dlHistoryLink: 'Все выпуски',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'Нужно зеркало GitHub? Перейдите в',
    noAssets: 'Файлы для загрузки пока недоступны.',

    footerTagline: 'LAN-контроллер для XXTouch',
    footerDocs: 'Документация',
    footerDownload: 'Загрузить',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Обратная связь'
  },
  'fr-FR': {
    homeTitle: 'XXTLanControl — Contrôleur LAN pour XXTouch',
    homeDescription: 'Contrôleur LAN multiplateforme pour XXTouch compatible macOS, Windows, Linux et Docker.',
    downloadPageTitle: 'Télécharger XXTLanControl',
    downloadPageDescription: 'Téléchargez la dernière version de XXTLanControl pour macOS, Windows, Linux et Docker.',
    navOverview: 'Aperçu',
    navFeatures: 'Fonctions',
    navDocs: 'Docs',
    navChangelog: 'Nouveautés',
    navDownloadBtn: 'Télécharger',
    themeToggleLabel: 'Basculer le thème clair ou sombre',
    languageNavLabel: 'Choisir la langue',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'Contrôleur LAN XXTouch',
    heroSubtitle: 'Découvrez vos appareils, organisez vos groupes, orchestrez les scripts, pilotez plusieurs écrans et partagez vos données au même endroit.',
    heroDownloadNow: 'Télécharger',
    heroDownloadDetected: 'Télécharger pour {platform}',
    heroAllDownloads: 'Tous les téléchargements',
    tryHintPrefix: 'Essayez en direct :',
    tryHints: ['Cochez un groupe', 'Sélection avec Maj', 'Lancer / arrêter un script', 'Contrôle groupé', 'Clic droit sur une ligne'],

    featuresEyebrow: 'Conçu pour gérer plusieurs appareils',
    featuresTitle: 'De l’organisation par groupes à l’automatisation',
    featuresSubtitle: 'Une interface pensée pour garder chaque action clé à portée de main.',
    features: [
      {
        eyebrow: 'Groupes et sélection',
        title: 'Sélection multi-groupes et réglages dédiés',
        desc: 'Classez vos appareils par tâche, cochez plusieurs groupes simultanément et liez des scripts et paramètres par groupe.',
        docPath: '/usage/group-management',
        docLabel: 'Voir les groupes'
      },
      {
        eyebrow: 'Contrôle et pipette',
        title: 'Contrôle simultané et atelier pipette couleur',
        desc: 'Pilotez plusieurs écrans en direct avec réglage FPS et qualité, accompagné des outils intégrés de capture de couleur.',
        docPath: '/usage/remote-control',
        docLabel: 'Voir le contrôle à distance'
      },
      {
        eyebrow: 'Automatisation et données',
        title: 'Planificateur, KVDB et TableDB intégrés',
        desc: 'Planifiez vos flux visuels et coordonnez les appareils de manière atomique via KVDB et TableDB.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Voir l’automatisation'
      },
      {
        eyebrow: 'Multiplateforme',
        title: 'Application native et Docker multi-arch',
        desc: 'Disponible pour macOS, Windows, Linux et Docker amd64/arm64 avec accès web sur votre réseau local.',
        docPath: '/quick-start/',
        docLabel: 'Guide d’installation'
      }
    ],

    bottomCtaTitle: 'Prêt à démarrer ?',
    bottomCtaSubtitle: 'Choisissez votre plateforme et lancez votre console locale en quelques minutes.',

    dlHeroTitle: 'Télécharger XXTLanControl',
    dlHeroSubtitle: 'Choisissez le paquet pour votre système. Toujours synchronisé avec la dernière version.',
    dlSectionDesktop: 'Bureau & Serveur',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Inclut la console Web, l’icône de barre, la mise à jour intégrée et la découverte LAN.',
    dlLearnMore: 'Documentation',
    dlReleaseNotes: 'Notes de version',
    dlCurrentSystemBadge: 'Système actuel',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Conteneur Docker',
    dlDockerDesc: 'Publié sur GHCR et Docker Hub en multi-architecture linux/amd64 et linux/arm64.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Copier',
    copiedBtn: 'Copié',
    copyManuallyPrompt: 'Copiez manuellement :',
    dlSectionQuickStart: 'Démarrage rapide',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Glissez XXTLanControl.app dans Applications, autorisez via Sentinel si besoin puis ouvrez depuis la barre des menus.' },
      { platform: 'Windows', summary: 'Décompressez puis lancez l’application ou start-backend.cmd, ensuite ouvrez http://127.0.0.1:46990.' },
      { platform: 'Linux', summary: 'Décompressez et exécutez chmod +x start-backend.sh && ./start-backend.sh.' },
      { platform: 'Docker', summary: 'Exposez 46990/tcp et 31500/udp puis montez le volume /app/data.' }
    ],
    dlHistoryLink: 'Toutes les versions',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'Besoin du miroir GitHub ? Consultez',
    noAssets: 'Aucun fichier n’est encore disponible.',

    footerTagline: 'Contrôleur LAN pour XXTouch',
    footerDocs: 'Documentation',
    footerDownload: 'Télécharger',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Signaler un problème'
  },
  'de-DE': {
    homeTitle: 'XXTLanControl — LAN-Controller für XXTouch',
    homeDescription: 'Plattformübergreifender LAN-Controller für XXTouch für macOS, Windows, Linux und Docker.',
    downloadPageTitle: 'XXTLanControl herunterladen',
    downloadPageDescription: 'Laden Sie die neueste Version von XXTLanControl für macOS, Windows, Linux und Docker.',
    navOverview: 'Vorschau',
    navFeatures: 'Funktionen',
    navDocs: 'Doku',
    navChangelog: 'Änderungen',
    navDownloadBtn: 'Download',
    themeToggleLabel: 'Helles oder dunkles Design umschalten',
    languageNavLabel: 'Sprache auswählen',
    heroHeadingLine1: 'XXTLanControl',
    heroHeadingLine2: 'XXTouch LAN-Controller',
    heroSubtitle: 'Geräte erkennen, Gruppen organisieren, Skripte steuern, Bildschirme gesammelt bedienen und Daten teilen — in einer klaren Oberfläche.',
    heroDownloadNow: 'Jetzt laden',
    heroDownloadDetected: 'Für {platform} laden',
    heroAllDownloads: 'Alle Downloads',
    tryHintPrefix: 'Live testen:',
    tryHints: ['Gruppen wählen Geräte aus', 'Shift-Mehrfachauswahl', 'Skript starten / stoppen', 'Massen-Fernsteuerung öffnen', 'Rechtsklick auf Zeile'],

    featuresEyebrow: 'Für Geräteflotten gebaut',
    featuresTitle: 'Von der Gruppensteuerung bis zur Automatisierung',
    featuresSubtitle: 'Entwickelt für echte Workflows — kompakt, direkt und ohne Ballast.',
    features: [
      {
        eyebrow: 'Gruppen & Auswahl',
        title: 'Mehrfachauswahl von Gruppen mit eigenen Vorgaben',
        desc: 'Ordnen Sie Geräte nach Aufgaben, aktivieren Sie mehrere Gruppen gleichzeitig und binden Sie eigene Skripte pro Gruppe.',
        docPath: '/usage/group-management',
        docLabel: 'Gruppenregeln'
      },
      {
        eyebrow: 'Fernsteuerung & Farbwähler',
        title: 'Live-Massensteuerung & Farbwähler-Workbench',
        desc: 'Steuern Sie mehrere Bildschirme synchron mit anpassbarer Qualität und FPS sowie integriertem Farbwähler.',
        docPath: '/usage/remote-control',
        docLabel: 'Fernsteuerung'
      },
      {
        eyebrow: 'Automatisierung & Daten',
        title: 'Zeitplaner, KVDB und TableDB integriert',
        desc: 'Starten Sie geplante Workflows und verteilen Sie Aufgaben atomar über KVDB-Queues und TableDB-Tabellen.',
        docPath: '/usage/scheduler-and-workflow',
        docLabel: 'Automatisierung'
      },
      {
        eyebrow: 'Plattformübergreifend',
        title: 'Native Tray-Apps und Multi-Arch-Docker',
        desc: 'Für macOS, Windows, Linux und Docker (amd64/arm64) mit sofortigem Webzugriff im lokalen Netzwerk.',
        docPath: '/quick-start/',
        docLabel: 'Installation'
      }
    ],

    bottomCtaTitle: 'Bereit loszulegen?',
    bottomCtaSubtitle: 'Wählen Sie Ihre Plattform und starten Sie Ihre LAN-Konsole in wenigen Minuten.',

    dlHeroTitle: 'XXTLanControl herunterladen',
    dlHeroSubtitle: 'Wählen Sie das passende Paket für Ihr Betriebssystem. Immer aktuell mit dem neuesten Release.',
    dlSectionDesktop: 'Desktop & Server',
    dlCardTitle: 'XXTLanControl',
    dlCardDesc: 'Mit Webkonsole, System-Tray, integriertem Updater und automatischer LAN-Geräteerkennung.',
    dlLearnMore: 'Dokumentation',
    dlReleaseNotes: 'Versionshinweise',
    dlCurrentSystemBadge: 'Aktuelles OS',
    dlMacLabel: 'macOS',
    dlMacSub: 'Apple Silicon & Intel · Universal',
    dlWinLabel: 'Windows',
    dlWinSub: 'Windows 10/11 · 64-bit',
    dlLinuxLabel: 'Linux',
    dlLinuxSub: 'AMD64 / ARM64',
    dlLinuxAmd64: 'Linux AMD64 (x86_64)',
    dlLinuxArm64: 'Linux ARM64 (aarch64)',
    dlSectionDocker: 'Docker-Container',
    dlDockerDesc: 'Auf GHCR und Docker Hub für linux/amd64 und linux/arm64 verfügbar.',
    dlDockerComposeTab: 'Docker Compose',
    dlDockerGhcrTab: 'GHCR',
    dlDockerHubTab: 'Docker Hub',
    copyBtn: 'Kopieren',
    copiedBtn: 'Kopiert',
    copyManuallyPrompt: 'Manuell kopieren:',
    dlSectionQuickStart: 'Schnellstart',
    quickDeployItems: [
      { platform: 'macOS', summary: 'Ziehen Sie XXTLanControl.app in „Programme“, geben Sie sie ggf. über Sentinel frei und öffnen Sie die Konsole in der Menüleiste.' },
      { platform: 'Windows', summary: 'Entpacken und Tray-App oder start-backend.cmd starten, danach http://127.0.0.1:46990 öffnen.' },
      { platform: 'Linux', summary: 'Entpacken und chmod +x start-backend.sh && ./start-backend.sh ausführen.' },
      { platform: 'Docker', summary: '46990/tcp und 31500/udp freigeben sowie /app/data persistent einbinden.' }
    ],
    dlHistoryLink: 'Alle Versionen',
    dlChecksumsLink: 'checksums.txt',
    dlGithubMirrorNote: 'GitHub-Spiegel benötigt? Siehe',
    noAssets: 'Zurzeit sind keine Dateien verfügbar.',

    footerTagline: 'LAN-Controller für XXTouch',
    footerDocs: 'Dokumentation',
    footerDownload: 'Download',
    footerReleases: 'GitHub Releases',
    footerIssues: 'Feedback'
  }
};

export function sitePathForLocale(locale: SiteLocale, subPath = ''): string {
  const slug = siteLocaleMeta[locale].slug;
  const clean = subPath.replace(/^\/+|\/+$/g, '');
  if (slug && clean) return `${slug}/${clean}/`;
  if (slug) return `${slug}/`;
  if (clean) return `${clean}/`;
  return '';
}

export function docsPathForLocale(locale: SiteLocale, subPath = ''): string {
  const docsLocalePath: Record<SiteLocale, string> = {
    'zh-CN': '',
    'zh-TW': 'zh-TW/',
    'en-US': 'en/',
    'ja-JP': 'ja-JP/',
    'ko-KR': 'ko-KR/',
    'vi-VN': 'vi-VN/',
    'es-ES': 'es-ES/',
    'pt-BR': 'pt-BR/',
    'ru-RU': 'ru-RU/',
    'fr-FR': 'fr-FR/',
    'de-DE': 'de-DE/'
  };
  const cleanSubPath = subPath.replace(/^\/+/, '');
  return `docs/${docsLocalePath[locale]}${cleanSubPath}`;
}
