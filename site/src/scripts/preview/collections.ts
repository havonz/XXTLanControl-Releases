import type { PreviewDevice } from '../../data/previewDevices';

type QueueEntry = { id: string; value: string };
type TableRow = { id: number } & Record<string, string | number>;
type Table = { columns: string[]; rows: TableRow[]; nextId: number; instance: string };

function collectionList(items: { name: string; size?: number; rows?: number }[], params: URLSearchParams) {
  const filter = (params.get('q') || '').toLowerCase();
  const key = params.get('orderBy');
  const sorted = items.filter(item => item.name.toLowerCase().includes(filter))
    .sort((a, b) => ((key === 'rows' || key === 'size' ? a[key]! - b[key]! : 0) || a.name.localeCompare(b.name)) *
      (params.get('desc') === '1' ? -1 : 1));
  const offset = Number(params.get('offset')) || 0;
  return Response.json({ total: sorted.length, items: sorted.slice(offset, offset + (Number(params.get('limit')) || sorted.length)) });
}

export function createCollections(scriptName: string, devices: readonly PreviewDevice[]) {
  let serial = 0;
  const queueEntry = (value: string): QueueEntry => ({ id: String(++serial), value });
  const queues = new Map<string, QueueEntry[]>([
    ['tasks', ['task_108:checkin', 'task_109:sync', 'task_110:report'].map(queueEntry)],
    ['devices', devices.map(device => queueEntry(device.devname))]
  ]);
  const dicts = new Map<string, Map<string, string>>([
    ['global_config', new Map([['retry_limit', '3'], ['region', 'JP']])],
    ['device_names', new Map(devices.map(device => [device.deviceid, device.devname]))]
  ]);
  const tables = new Map<string, Table>([
    ['accounts_pool', { columns: ['account', 'region', 'status'], instance: 'accounts', nextId: 104, rows: [
      { id: 101, account: 'user_alpha', region: 'JP', status: 'claimed' },
      { id: 102, account: 'user_beta', region: 'US', status: 'ready' },
      { id: 103, account: 'user_gamma', region: 'SG', status: 'ready' }
    ] }],
    ['run_reports', { columns: ['device', 'script', 'result'], instance: 'reports', nextId: devices.length + 1,
      rows: devices.map((device, index) => ({ id: index + 1, device: device.devname, script: scriptName, result: 'OK' }))
    }]
  ]);

  async function kvdb(section: string, action: string, p: URLSearchParams, request: Request) {
    if (section === 'list-queues' || section === 'list-dicts') {
      const items = section === 'list-queues'
        ? [...queues].map(([name, queue]) => ({ name, size: queue.length }))
        : [...dicts].map(([name, dict]) => ({ name, size: dict.size }));
      return collectionList(items, p);
    }
    if (section !== 'queue' && section !== 'dict') return;
    const name = p.get('name') || p.get('oldName') || '';
    const key = p.get('key') || '';
    const stores = section === 'queue' ? queues : dicts;
    if (action === 'create') {
      if (!name || stores.has(name)) return new Response(null, { status: 409 });
      if (section === 'queue') queues.set(name, []);
      else dicts.set(name, new Map());
      return new Response(null, { status: 204 });
    }
    if (!stores.has(name)) return new Response(null, { status: 404 });
    if (action === 'rename' || action === 'delete-all') {
      if (action === 'rename') {
        const next = p.get('newName') || '';
        if (!next || stores.has(next)) return new Response(null, { status: 409 });
        if (section === 'queue') queues.set(next, queues.get(name)!);
        else dicts.set(next, dicts.get(name)!);
      }
      stores.delete(name);
      return new Response(null, { status: 204 });
    }
    if (section === 'queue') {
      const queue = queues.get(name)!;
      switch (action) {
        case 'list': return Response.json(p.has('includeIds') ? queue : queue.map(item => item.value));
        case 'push-front':
        case 'push-back': {
          const item = queueEntry(await request.text());
          if (action === 'push-front') queue.unshift(item);
          else queue.push(item);
          return Response.json(queue.length);
        }
        case 'pop-front':
        case 'pop-back': {
          const entry = action === 'pop-front' ? queue.shift() : queue.pop();
          return new Response(entry?.value, { status: entry ? 200 : 404 });
        }
        case 'delete-batch': {
          const rows: (QueueEntry | number)[] = await request.json();
          const keep = queue.filter((item, i) => !rows.some(row => typeof row === 'number' ? row === i : row.id === item.id));
          queues.set(name, keep);
          return Response.json({ deleted: queue.length - keep.length });
        }
        case 'clear-all': queues.set(name, []); return Response.json(queue.length);
      }
    } else {
      const dict = dicts.get(name)!;
      switch (action) {
        case 'get-all': return Response.json(Object.fromEntries(dict));
        case 'compare-put': {
          const { value, expected } = await request.json();
          const current = dict.get(key) ?? null;
          if (expected !== current) return Response.json({ current }, { status: 409 });
          dict.set(key, value);
          return new Response(null, { status: 204 });
        }
        case 'put': {
          const previous = dict.get(key);
          dict.set(key, await request.text());
          return new Response(previous, { status: previous === undefined ? 204 : 200 });
        }
        case 'delete-keys': {
          const data = await request.json();
          const keys = Array.isArray(data) ? data : Object.keys(data.expected);
          return Response.json({ deleted: keys.filter(key => dict.delete(key)).length });
        }
        case 'clear-all': { const values = Object.fromEntries(dict); dict.clear(); return Response.json(values); }
      }
    }
  }

  async function tabledb(action: string, p: URLSearchParams, request: Request) {
    if (action === 'list-tables') return collectionList([...tables].map(([name, table]) => ({
      name, rows: table.rows.length, columns: table.columns
    })), p);
    const name = p.get('name') || p.get('oldName') || '';
    if (action === 'create') {
      if (!name || tables.has(name)) return new Response(null, { status: 409 });
      const { columns } = await request.json();
      tables.set(name, { columns, rows: [], nextId: 1, instance: String(++serial) });
      return new Response(null, { status: 204 });
    }
    const table = tables.get(name);
    if (!table) return new Response(null, { status: 404 });
    switch (action) {
      case 'get-schema': return Response.json({ name, user_columns: table.columns, columns: ['id', ...table.columns], row_count: table.rows.length, instance: table.instance });
      case 'export': {
        if (p.get('format') === 'json') return Response.json(table.rows);
        if (p.get('format') !== 'csv') return;
        const cols = ['id', ...table.columns];
        const values = [cols, ...table.rows.map(row => cols.map(col => String(row[col] ?? '')))];
        const csv = values.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(',')).join('\r\n');
        return new Response(csv, { headers: { 'Content-Type': 'text/csv;charset=utf-8' } });
      }
      case 'list': {
        const query = await request.json();
        const key = query.order_by || 'id';
        let rows = table.rows.filter(row => (!query.ids || query.ids.includes(row.id)) && !query.exclude_ids?.includes(row.id) &&
          Object.entries(query.conditions || {}).every(([column, value]) => row[column] === value));
        rows.sort((a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), undefined, { numeric: true }) * (query.desc ? -1 : 1));
        if (query.stream) return new Response(JSON.stringify({ rows }) + '\n{"done":true}\n', { headers: { 'Content-Type': 'application/x-ndjson' } });
        return Response.json(rows.slice(query.offset || 0, (query.offset || 0) + (query.limit || rows.length)));
      }
      case 'add': {
        const { rows } = await request.json();
        for (const row of rows) table.rows.push({ ...row, id: table.nextId++ });
        return Response.json({ added: rows.length });
      }
      case 'compare-edit':
      case 'edit': {
        const data = await request.json();
        for (const row of table.rows) {
          const patch = data.rows?.find((item: TableRow) => item.id === row.id) ||
            ((data.expected?.[row.id] || data.ids?.includes(row.id)) && data.values);
          if (patch) for (const key of table.columns) if (key in patch) row[key] = patch[key];
        }
        return Response.json(table.rows);
      }
      case 'compare-delete':
      case 'del': {
        const { ids, instance } = await request.json();
        if (instance && instance !== table.instance) return new Response(null, { status: 409 });
        const removed = table.rows.filter(row => ids.includes(row.id));
        table.rows = table.rows.filter(row => !ids.includes(row.id));
        return Response.json(removed);
      }
      case 'apply-schema': {
        const { columns } = await request.json() as { columns: { name: string; original: string | null }[] };
        table.rows = table.rows.map(row => ({ id: row.id, ...Object.fromEntries(columns.map(col => [col.name, col.original ? row[col.original] : ''])) }));
        table.columns = columns.map(col => col.name);
        return new Response(null, { status: 204 });
      }
      case 'truncate': { const count = table.rows.length; table.rows = []; return Response.json({ rows_cleared: count }); }
      case 'delete-table': tables.delete(name); return Response.json({ name, rows: table.rows.length });
      case 'rename-table': {
        const next = p.get('newName') || '';
        if (!next || tables.has(next)) return new Response(null, { status: 409 });
        tables.set(next, table); tables.delete(name);
        return new Response(null, { status: 204 });
      }
    }
  }
  return { kvdb, tabledb };
}
