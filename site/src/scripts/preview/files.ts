import type { PreviewDevice } from '../../data/previewDevices';
import type { PreviewCopy } from './controller';

export function createPreviewFiles(copy: PreviewCopy, devices: readonly PreviewDevice[]) {
  const roots = new Map<string, Map<string, Blob | null>>();
  for (const root of ['scripts', 'files', 'reports', 'development']) roots.set(root, new Map());
  const scripts = roots.get('scripts')!;
  const [flatScript, patrolScript, singleScript] = copy.scripts;
  scripts.set(flatScript, null);
  scripts.set(flatScript + '/lua', null);
  for (const [name, entryDir] of [
    [flatScript, flatScript + '/lua/scripts'],
    [patrolScript, patrolScript + '.xpp']
  ]) {
    scripts.set(entryDir, null);
    scripts.set(entryDir + '/main.lua', new Blob(['sys.toast("XXTouch")\n']));
    scripts.set(entryDir + '/main.json', new Blob([JSON.stringify({
      ScriptInfo: { Name: name, Version: '1.0', Developer: 'XXTouch' },
      UI: [
        { type: 'Label', caption: copy.configSectionBasic },
        { type: 'Edit', caption: copy.configFieldInterval, text: '5' },
        { type: 'CheckBoxGroup', caption: copy.configFieldAutoRetry, item: [copy.enabled], select: [1] },
        { type: 'RadioGroup', caption: copy.configFieldMode, item: [copy.configModeFast, copy.configModeSafe], select: 2 }
      ],
      Config: {}
    }, null, 2)], { type: 'application/json' }));
  }
  scripts.set(singleScript + '.lua', new Blob(['sys.toast("XXTouch")\n']));
  roots.get('files')!.set('samples', null);
  roots.get('reports')!.set('checkin.csv', new Blob(['device,result\n', ...devices.map(device => device.devname + ',OK\n')]));

  const swatches = ['#59b6a7', '#84d6b7', '#dcebba', '#e5bb78', '#e28778', '#8c9bd2'].map((color, i) => ({
    text: color.toUpperCase(), x: 30 + (i % 2) * 170, y: 265 + Math.floor(i / 2) * 140,
    width: 158, height: 110, role: 'button', canHit: true
  }));
  const screenCache = new Map<string, Promise<Blob>>();
  function screen(name: string) {
    let cached = screenCache.get(name);
    if (!cached) {
      // 同一张测试卡供截图、批量预览与取色采样，坐标和颜色在切换工具时保持一致。
      const canvas = document.createElement('canvas');
      canvas.width = 390;
      canvas.height = 844;
      const g = canvas.getContext('2d')!;
      const gradient = g.createLinearGradient(0, 0, 390, 844);
      gradient.addColorStop(0, '#112838');
      gradient.addColorStop(1, '#295558');
      g.fillStyle = gradient;
      g.fillRect(0, 0, 390, 844);
      g.fillStyle = '#f5faf9';
      g.font = '600 16px system-ui';
      g.fillText('09:41', 22, 38);
      g.fillRect(340, 27, 26, 10);
      g.font = '600 43px system-ui';
      g.fillText('XXTouch', 30, 166);
      g.fillStyle = '#c1d5d5';
      g.font = '22px system-ui';
      g.fillText(name, 30, 207);
      swatches.forEach(({ text, x, y, width, height }) => {
        g.fillStyle = text;
        g.fillRect(x, y, width, height);
        g.fillStyle = '#182d34';
        g.font = '16px monospace';
        g.fillText(text, x + 14, y + 88);
      });
      g.fillStyle = '#edf6f6';
      g.fillRect(137, 822, 116, 4);
      cached = new Promise<Blob>(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png'));
      screenCache.set(name, cached);
    }
    return cached;
  }

  function flatScriptMain(project: string) {
    return ['main.lua', 'main.xxt'].find(name => scripts.get(project + '/lua/scripts/' + name) instanceof Blob);
  }

  function listScripts() {
    const entries: { name: string; path: string; type?: 'file' | 'xpp' }[] = [];
    for (const [path, content] of scripts) {
      if (path.includes('/')) continue;
      if (content === null) {
        if (path.toLowerCase().endsWith('.xpp')) entries.push({ name: path, path, type: 'xpp' });
        else if (flatScriptMain(path)) entries.push({ name: path, path });
      } else if (/\.(lua|xxt)$/i.test(path)) {
        entries.push({ name: path, path, type: 'file' });
      }
    }
    return entries;
  }

  async function handle(operation: string, params: URLSearchParams, request: Request, deviceId?: string) {
    const rootName = deviceId ? 'device/' + deviceId : (params.get('root') || 'files');
    if (deviceId && !roots.has(rootName)) {
      const home = new Map<string, Blob | null>([['lua', null], ['lua/scripts', null], ['res', null], ['log', null]]);
      for (const [path, content] of scripts) {
        const [project, ...relative] = path.split('/');
        if (flatScriptMain(project)) {
          // 平铺脚本按设备工作区的相对路径展开，项目名只用于中控选择。
          if (relative.length) home.set(relative.join('/'), content);
        } else {
          home.set('lua/scripts/' + path, content);
        }
      }
      roots.set(rootName, home);
    }
    const root = roots.get(rootName);
    if (!root) return new Response(null, { status: 404 });
    const clean = (value: string | null) => (value || '').split('/').filter(part => part && part !== '.').join('/');
    const path = clean(params.get('path') || params.get('directory') || params.get('filename'));
    if (root === roots.get('files') && !sampleReady) {
      root.set('samples/colors.png', await screen(devices[0].devname));
      sampleReady = true;
    }
    const entry = root.get(path);
    switch (operation) {
      case 'list': {
        const prefix = path ? path + '/' : '';
        const entries = [...root].filter(([key, file]) => key.startsWith(prefix) && key !== path &&
          (params.get('recursive') === 'true' || !key.slice(prefix.length).includes('/')) &&
          (params.get('filesOnly') !== 'true' || file !== null))
          .map(([key, file]) => ({ path: key, name: key.split('/').pop(), dir: file === null, size: file?.size || 0, modTime: createdAt }));
        return Response.json({ entries });
      }
      case 'exists': return Response.json({ exists: entry !== undefined, type: entry === null ? 'dir' : entry ? 'file' : '', size: entry?.size });
      case 'read':
      case 'download':
      case 'editor-read': {
        if (!entry) return Response.json({ code: 'file_not_found' }, { status: 404 });
        if (operation === 'editor-read') return Response.json({ content: await entry.text(), encoding: 'utf8' });
        return new Response(entry);
      }
      case 'create-exclusive':
      case 'mkdir':
      case 'editor-write':
      case 'write': {
        if (!path) return new Response(null, { status: 400 });
        if ((operation === 'create-exclusive' || operation === 'mkdir') && root.has(path)) return Response.json({ code: 'file_exists' }, { status: 409 });
        root.set(path, operation === 'mkdir' ? null : await request.blob());
        return Response.json({ ok: true, created: true, ownershipToken: params.get('ownershipToken') });
      }
      case 'rmdir':
      case 'remove':
      case 'delete':
        for (const key of root.keys()) if (key === path || key.startsWith(path + '/')) root.delete(key);
        return Response.json({ ok: true, deleted: true });
      case 'copy':
      case 'move': {
        const from = clean(params.get('src')), to = clean(params.get('target'));
        if (!from || !to || !root.has(from) || to.startsWith(from + '/')) return new Response(null, { status: 400 });
        if (root.has(to)) return new Response(null, { status: 409 });
        for (const [key, file] of [...root]) {
          if (key !== from && !key.startsWith(from + '/')) continue;
          root.set(to + key.slice(from.length), file);
          if (operation === 'move') root.delete(key);
        }
        return Response.json({ ok: true });
      }
    }
  }
  const createdAt = new Date().toISOString();
  let sampleReady = false;
  return { handle, screen, roots, swatches, listScripts, flatScriptMain };
}
