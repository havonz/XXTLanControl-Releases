import { createPreviewController, type PreviewOptions } from './controller';

function memoryStorage(initial: Record<string, string> = {}): Storage {
  const values = new Map(Object.entries(initial));
  return {
    get length() { return values.size; },
    key: index => [...values.keys()][index] ?? null,
    getItem: key => values.get(String(key)) ?? null,
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); }
  };
}

export async function startPreview(options: PreviewOptions) {
  const host = window.frameElement ? window.parent.document : null;
  const theme = host?.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  // 控制台用通用键名保存后端地址、语言及窗口位置，每个预览拥有自己的配置空间。
  Object.defineProperties(window, {
    localStorage: { value: memoryStorage({ locale: options.locale, 'xxt-lan-theme': theme }) },
    sessionStorage: { value: memoryStorage() }
  });
  document.documentElement.dataset.theme = theme;
  if (host) {
    const parentTheme = new MutationObserver(() => {
      const next = host.documentElement.dataset.theme;
      if (next !== document.documentElement.dataset.theme) document.documentElement.dataset.theme = next;
    });
    const previewTheme = new MutationObserver(() => {
      const next = document.documentElement.dataset.theme;
      if (next && next !== host.documentElement.dataset.theme) host.querySelector<HTMLButtonElement>('[data-theme-toggle]')?.click();
    });
    parentTheme.observe(host.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    previewTheme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('pagehide', event => {
      if (!event.persisted) { parentTheme.disconnect(); previewTheme.disconnect(); }
    });
  }
  const streams = new Set<PreviewEvents>();
  function emit(type: string, payload: unknown) {
    for (const source of streams) source.dispatchEvent(new MessageEvent(type, { data: JSON.stringify(payload) }));
  }
  const controller = createPreviewController(options, emit);
  class PreviewEvents extends EventTarget {
    readonly CLOSED = 2;
    readyState = 0;
    onopen: ((event: Event) => void) | null = null;
    private timer = 0;
    constructor(path: string) {
      super();
      if (new URL(path, location.href).pathname !== '/api/events') return;
      streams.add(this);
      queueMicrotask(() => {
        if (this.readyState === this.CLOSED) return;
        this.readyState = 1;
        this.onopen?.(new Event('open'));
        controller.initialEvents();
        this.timer = window.setInterval(() => this.dispatchEvent(new MessageEvent('heartbeat', {
          data: JSON.stringify({ epoch: 'preview', revisions: {} })
        })), 4000);
      });
    }
    close() {
      this.readyState = this.CLOSED;
      clearInterval(this.timer);
      streams.delete(this);
    }
  }

  class PreviewSocket {
    static readonly OPEN = 1;
    static readonly CLOSED = 3;
    readyState = 0;
    binaryType = 'blob';
    onopen: ((e: Event) => void) | null = null;
    onclose: ((e: CloseEvent) => void) | null = null;
    onmessage: ((e: MessageEvent) => void) | null = null;
    private path: string;
    constructor(url: string) {
      this.path = new URL(url).pathname;
      queueMicrotask(async () => {
        if (this.readyState !== 0) return;
        if (!/^\/api\/(?:batch-remote\/(?:frames|control)\/ws|remote\/ws\/[^/]+)$/.test(this.path)) {
          this.close(1003);
          return;
        }
        this.readyState = 1;
        this.onopen?.(new Event('open'));
        if (this.path.startsWith('/api/remote/ws/')) {
          this.deliver(JSON.stringify({ type: 'hello', scrw: 390, scrh: 844 }));
          this.deliver(JSON.stringify({ type: 'devws.status', open: true }));
          this.deliver(await controller.screen(this.path.split('/').pop()!));
        }
      });
    }
    private deliver(data: unknown) {
      if (this.readyState === 1) this.onmessage?.(new MessageEvent('message', { data }));
    }
    async send(raw: string) {
      const msg = JSON.parse(raw);
      if (msg.type === 'sync') {
        for (const udid of msg.targets || []) this.deliver(JSON.stringify({ type: 'devws.status', udid, open: true }));
      } else if (msg.type === 'set' && this.path.includes('/frames/')) {
        for (const id of msg.deviceIds || []) {
          const blob = await controller.screen(id);
          const name = new TextEncoder().encode(id);
          const mime = new TextEncoder().encode(blob.type);
          const header = new DataView(new ArrayBuffer(14));
          header.setUint8(0, 1);
          header.setUint8(1, 1);
          header.setUint16(2, name.length);
          header.setUint16(4, mime.length);
          header.setBigUint64(6, BigInt(Date.now()));
          const frame = new Blob([header, name, mime, blob]);
          this.deliver(this.binaryType === 'arraybuffer' ? await frame.arrayBuffer() : frame);
        }
      } else if (msg.type === 'set') this.deliver(JSON.stringify({ ...msg, type: 'set.ok' }));
    }
    close(code = 1000) {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.onclose?.(new CloseEvent('close', { code, reason: code === 1000 ? '' : options.copy.controllerRequired }));
    }
  }
  Object.defineProperties(window, { EventSource: { value: PreviewEvents }, WebSocket: { value: PreviewSocket } });

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const request = new Request(input instanceof Request ? input : new URL(input, location.href), init);
    const url = new URL(request.url);
    if (url.protocol === 'blob:' || url.protocol === 'data:') return nativeFetch(request);
    request.signal.throwIfAborted();
    if (url.origin === location.origin && url.pathname.startsWith('/api/')) {
      const result = await controller.handle(url, request);
      if (result) return result;
    }
    return Response.json({ error: options.copy.controllerRequired }, { status: 501 });
  };

  // 原程序也会用新窗口打开文档和设备地址。只有站内文档需要离开演示窗口。
  const docsWindow = host?.defaultView || window;
  const openDocs = docsWindow.open.bind(docsWindow);
  window.open = target => {
    const url = new URL(String(target || ''), location.href);
    if (url.origin === location.origin && url.pathname.startsWith(options.base + 'docs/')) {
      return openDocs(url, '_blank', 'noopener');
    }
    emit('ui-notification', { type: 'toast', level: 'info', message: options.copy.controllerRequired });
    return null;
  };
  // 下载按钮通过 <a> 发起导航，同样应读取当前演示会话的数据。
  document.addEventListener('click', async event => {
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement)) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return;
    event.preventDefault();
    const response = await window.fetch(url);
    if (!response.ok) {
      emit('ui-notification', { type: 'toast', level: 'info', message: options.copy.controllerRequired });
      return;
    }
    const download = document.createElement('a');
    download.href = URL.createObjectURL(await response.blob());
    download.download = link.download || url.searchParams.get('filename') || url.pathname.split('/').pop()!;
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href), 1000);
  }, true);

  // 使用完整 URL，让 Vite 开发服务器也按静态发行文件加载入口。
  const entryUrl = new URL(options.base + 'console-ui/entry.js', location.origin);
  await import(/* @vite-ignore */ entryUrl.href);
}
