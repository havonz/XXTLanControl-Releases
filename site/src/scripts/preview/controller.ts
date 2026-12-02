import type samples from '../../data/previewSamples.json';
import { createCollections } from './collections';
import { createPreviewFiles } from './files';
import { createSchedules } from './schedules';

export type PreviewCopy = typeof samples['zh-CN'];
export interface PreviewOptions { locale: string; version: string; base: string; copy: PreviewCopy }
type Emit = (event: string, payload: unknown) => void;

// 保留设备探测阶段，取消导入时尚未返回的设备不会写进列表。
function waitForProbe(signal: AbortSignal, ms: number) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', cancel);
      resolve();
    }, ms);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', cancel, { once: true });
  });
}

export function createPreviewController({ copy, version }: PreviewOptions, emit: Emit) {
  const files = createPreviewFiles(copy);
  const collections = createCollections(copy.scripts[0]);
  const scriptPath = copy.scripts[0] + '.xpp';
  const settings = new Map<string, string>([
    ['runScriptPath', scriptPath], ['ui.groupMultiSelect', 'true'],
    ['ui.actionbar.layout', JSON.stringify({ row1: ['upload', 'selectScript', 'unlockDevices', 'lockDevices'], row2: ['batchRemote', 'colorPicker'] })],
    ['ui.devtable.visibleCols', JSON.stringify(['name', 'ip', 'status', 'pkgtype', 'zeversion', 'opmsg', 'log1', 'log2'])]
  ]);
  const appConfig = new Map<string, unknown>();
  const groupConfigs = new Map<string, unknown>();
  const bookmarks = new Map<string, { id: number; label?: string }[]>();
  const names = ['12-16-6-1', '7P-15-8-5', 'SE2-14-8-1', '8-14-3-0', 'SE2-16-1-1', 'X-16.2'];
  const addresses = [114, 183, 193, 128, 132, 246];
  const devices = names.map((devname, index) => ({
    deviceid: 'd' + (index + 1), devname, ip: '192.168.11.' + addresses[index], port: 46952,
    pkgtype: ['roothide', 'trollstore', 'trollstore', 'rootful', 'rootless', 'trollstore'][index],
    zeversion: '1.3.8-20260511', sysversion: ['16.6.1', '15.8.5', '14.8.1', '14.3', '16.1.1', '16.2'][index],
    is_running: [0, 1, 4].includes(index), battery_level: [0.91, 0.94, 0.86, 0.72, 0.98, 0.83][index]
  }));
  const discoverable = devices.slice();
  const groups = [
    { id: 'group-a', name: copy.groupA, scriptPath, deviceIds: ['d1', 'd2', 'd3'] },
    { id: 'group-b', name: copy.groupB, scriptPath: copy.scripts[1] + '.xpp', deviceIds: ['d4', 'd5'] },
    { id: 'group-c', name: copy.groupC, scriptPath: '', deviceIds: ['d6'] }
  ];
  const schedules = createSchedules(copy, scriptPath, ids => ids.length
    ? new Set(groups.filter(group => ids.includes(group.id)).flatMap(group => group.deviceIds)).size : devices.length);
  const logs = new Map(devices.map((d, i) => [d.deviceid, [copy.logs[i], copy.logs2[i]]]));
  const scriptSelections = new Map<string, string>();
  const assist = {
    id: 'checkin-review', kind: 'text-reply', title: copy.taskAssistTitle, prompt: copy.taskAssistMeta,
    status: 'pending', deviceId: 'd1', createdAt: Date.now(), updatedAt: Date.now()
  };
  let nextDevice = devices.length, nextGroup = groups.length, nextBookmark = 0;

  function initialEvents() {
    for (const [udid, messages] of logs) messages.forEach((message, index) =>
      emit('device-event', { type: 'log', udid, id: index + 1, message }));
  }

  async function handle(url: URL, request: Request): Promise<Response | undefined> {
    const [domain, id, action, detail] = url.pathname.slice(5).split('/').map(decodeURIComponent);
    const p = url.searchParams;
    const method = request.method;
    const ok = { ok: true };
    switch (domain) {
      case 'version': return Response.json({ version, allowLocalPathAccess: false, developmentProjectsEnabled: false });
      case 'config': {
        if (method === 'POST') {
          const { key, value } = await request.json();
          settings.set(key, value);
          return Response.json(ok);
        }
        const key = p.get('key') || '';
        return Response.json({ key, value: settings.get(key) ?? '' });
      }
      case 'app-config': {
        if (method === 'POST') {
          const { values } = await request.json();
          for (const [key, value] of Object.entries(values)) appConfig.set(key, value);
        }
        return Response.json({ values: Object.fromEntries(appConfig) });
      }
      case 'scripts': if (!id) return Response.json({
        scripts: files.listScripts(), runScriptPath: settings.get('runScriptPath'), uploadScriptPath: settings.get('uploadScriptPath'),
        deviceSelectScriptPath: settings.get('deviceSelectScriptPath')
      }); break;
      case 'files': return files.handle(id, p, request);
      case 'text-editor': if (id === 'file') return files.handle('editor-' + action, p, request, p.get('udid') || undefined); break;
      case 'file-bookmarks':
      case 'device-file-bookmarks': {
        const list = bookmarks.get(domain) ?? [];
        if (method === 'GET') return Response.json({ bookmarks: list });
        if (method === 'POST') {
          const item = { ...await request.json(), id: ++nextBookmark };
          bookmarks.set(domain, [item, ...list]);
          return Response.json(item);
        }
        if (method === 'DELETE') bookmarks.set(domain, list.filter(item => item.id !== Number(id)));
        if (method === 'PUT' && action === 'label') {
          const item = list.find(item => item.id === Number(id));
          if (item) item.label = (await request.json()).label;
        }
        return Response.json(ok);
      }
      case 'kvdb': return collections.kvdb(id, action, p, request);
      case 'tabledb': return collections.tabledb(id, p, request);
      case 'schedules': return schedules(id, action, p, request);
      case 'get-ipv4-network-prefix-patterns': return Response.json({ ok: true, ipv4Networks: [
        { network_cidr: '192.168.11.0/24', patterns: ['192.168.11.*'] },
        { network_cidr: '192.168.12.0/24', patterns: ['192.168.12.*'] }
      ] });
      case 'scan-ips': {
        const { addresses } = await request.json() as { addresses: { ip: string; port: number }[] };
        await waitForProbe(request.signal, 350);
        const available = new Set([...devices.map(d => d.ip), '192.168.11.120', '192.168.12.120']);
        return Response.json({ ok: true, addresses: addresses.filter(a => available.has(a.ip)).map(a => a.ip + ':' + a.port) });
      }
      case 'groups': {
        if (!id) {
          if (method === 'GET') return Response.json({ groups });
          if (method === 'POST') {
            const { name } = await request.json();
            const group = { id: 'group-' + ++nextGroup, name, scriptPath: '', deviceIds: [] as string[] };
            groups.push(group);
            return Response.json({ ...ok, group, id: group.id });
          }
          break;
        }
        if (id === 'order') {
          const { order } = await request.json();
          groups.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
          return Response.json(ok);
        }
        const group = groups.find(g => g.id === id);
        if (!group) return new Response(null, { status: 404 });
        if (action === 'devices') {
          const { deviceIds } = await request.json() as { deviceIds: string[] };
          group.deviceIds = method === 'DELETE' ? group.deviceIds.filter(id => !deviceIds.includes(id)) : [...new Set([...group.deviceIds, ...deviceIds])];
        } else if (action === 'script-config' || action === 'script-configs') {
          if (method === 'GET') {
            if (action === 'script-configs') return Response.json({ items: [...groupConfigs.entries()]
              .filter(([key]) => key.startsWith(id + '/'))
              .map(([key, config]) => ({ scriptPath: key.slice(id.length + 1), config })) });
            return Response.json({ config: groupConfigs.get(id + '/' + (p.get('scriptPath') || group.scriptPath)) ?? null });
          }
          if (method === 'DELETE') groupConfigs.delete(id + '/' + p.get('scriptPath'));
          else {
            const data = await request.json();
            groupConfigs.set(id + '/' + data.scriptPath, data.config);
          }
        } else if (action === 'script') group.scriptPath = (await request.json()).scriptPath || '';
        else if (action === 'clear') group.deviceIds = [];
        else if (!action && method === 'DELETE') groups.splice(groups.indexOf(group), 1);
        else if (!action && method === 'PUT') group.name = (await request.json()).name;
        else return;
        return Response.json({ ...ok, group });
      }
      case 'discover': if (id === 'ping') {
        for (const device of discoverable) if (!devices.some(d => d.deviceid === device.deviceid)) devices.push(device);
        emit('device-event', { type: 'devices-updated', devices });
        return Response.json(ok);
      } break;
      case 'devices': {
        if (id === 'batch-authorize' && action === 'status') return Response.json({ ok: true, job: null, items: [] });
        if (id === 'battery-info' && action === 'clear') return Response.json(ok);
        if (!id) return Response.json({ devices: p.has('udid') ? devices.filter(d => p.getAll('udid').includes(d.deviceid)) : devices });
        if (id === 'import-one') {
          const { ip, port } = await request.json();
          await waitForProbe(request.signal, 220);
          let device = devices.find(d => d.ip === ip && d.port === port);
          if (!device) {
            device = { deviceid: 'd' + ++nextDevice, devname: 'XXTouch-' + ip, ip, port, pkgtype: 'rootless',
              zeversion: '1.3.8-20260511', sysversion: '16.6.1', is_running: false, battery_level: 0.9 };
            devices.push(device);
          }
          emit('device-event', { type: 'device-updated', device });
          return Response.json({ ...ok, device });
        }
        if (id === 'clear') {
          devices.length = 0;
          if (request.body && (await request.json()).removeFromGroups) groups.forEach(group => { group.deviceIds = []; });
          logs.clear();
          emit('device-event', { type: 'devices-cleared' });
          return Response.json(ok);
        }
        if (id === 'set-name') {
          const { items } = await request.json();
          for (const item of items) {
            const device = devices.find(d => d.deviceid === item.deviceid);
            if (device) device.devname = item.name;
          }
          emit('device-event', { type: 'devices-updated', devices });
          return Response.json(ok);
        }
        const device = devices.find(d => d.deviceid === id);
        if (!device) return new Response(null, { status: 404 });
        if (!action && method === 'DELETE') {
          devices.splice(devices.indexOf(device), 1);
          if (request.body && (await request.json()).removeFromGroups) groups.forEach(g => { g.deviceIds = g.deviceIds.filter(udid => udid !== id); });
          logs.delete(id);
          emit('device-event', { type: 'device-removed', udid: id });
          return Response.json(ok);
        }
        switch (action) {
          case 'files':
          case 'file': return files.handle(detail, p, request, id);
          case 'screen-size': return Response.json({ scrw: 390, scrh: 844 });
          case 'snapshot': return new Response(await files.screen(device.devname));
          case 'snapshot-save': {
            const path = 'samples/' + id + '.png';
            files.roots.get('files')!.set(path, await files.screen(device.devname));
            return Response.json({ ...ok, path });
          }
          case 'capabilities': return Response.json({ data: { features: { uiElementInspector: true } } });
          case 'ui-element': if (url.pathname.endsWith('/query')) return Response.json({ code: 0, data: { elements: [{
            text: device.devname, role: 'window', x: 0, y: 0, width: 390, height: 844,
            children: [{ text: 'XXTouch', role: 'text', x: 30, y: 120, width: 235, height: 52 }, ...files.swatches]
          }] } }); break;
          case 'logs': return Response.json({ hasMore: false, logs: (logs.get(id) || []).map((message, i) => ({
            id: i + 1, channel: i + 1, message, time: Date.now()
          })).filter(row => !p.has('channel') || row.channel === Number(p.get('channel'))) });
          case 'status': return Response.json({ ...device, ...ok, device, running: device.is_running });
          case 'launch-script': case 'resume-script': case 'stop-script': case 'pause-script':
            device.is_running = action === 'launch-script' || action === 'resume-script';
            emit('device-event', { type: 'run-state', udid: id, is_running: device.is_running });
            return Response.json(ok);
          case 'select-script': scriptSelections.set(id, (await request.json()).filename || ''); return Response.json(ok);
          case 'selected-script': return Response.json({ filename: scriptSelections.get(id) || scriptPath });
          case 'lock-screen': case 'unlock-screen': case 'upload-script': case 'select-startup-script': case 'startup-run':
            return Response.json(ok);
        }
        break;
      }
      case 'file-transfers': if (!id && method === 'GET') return Response.json({ tasks: [], hasMore: false }); break;
      case 'file-transfer-batches': if (!id && method === 'GET') return Response.json({ batches: [], hasMore: false }); break;
      case 'assist':
        if (id !== 'tasks') break;
        if (!action) return Response.json({ tasks: ['pending', 'active'].includes(assist.status) ? [assist] : [] });
        if (action === assist.id && method === 'POST') {
          const operation = url.pathname.split('/').pop();
          if (operation === 'activate') assist.status = 'active';
          else if (operation === 'result') assist.status = 'submitted';
          else if (operation === 'cancel') assist.status = 'cancelled';
          else break;
          assist.updatedAt = Date.now();
          return Response.json({ task: assist });
        }
        break;
      case 'update': if (id === 'status') return Response.json({
        currentVersion: version, config: { enabled: false, channel: 'stable', ignoredVersions: [], source: { manifestUrls: [] } },
        state: { stage: 'idle', hasUpdate: false, ignored: false }
      }); break;
      case 'mcp': if (id === 'agents') return Response.json({
        ...ok, canManage: false, serverId: 'XXTLanControl', backendBaseUrl: '', mcpUrl: '', agents: [],
        commands: { available: false, reason: copy.controllerRequired, installAll: {}, uninstallAll: {} }
      }); break;
      case 'skills':
        if (!id) return Response.json({ ...ok, skills: [] });
        if (!action) return Response.json({ ...ok, skillName: id, sourceAvailable: false, canManage: false, targets: [] });
        if (action === 'auto-update') return Response.json({ ...ok, results: [], targets: [] });
        break;
    }
  }
  return { handle, initialEvents, screen: (id: string) => files.screen(devices.find(d => d.deviceid === id)?.devname || names[0]) };
}
