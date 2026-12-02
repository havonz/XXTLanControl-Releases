import type { PreviewCopy } from './controller';

type Schedule = {
  id: number; name: string; description: string; enabled: boolean; groupIds: string[];
  trigger: { type: string; cronExpr?: string; intervalSeconds?: number; onceAt?: string };
  action: { mode: string; steps?: { type: string; scriptName?: string; waitSeconds?: number }[] };
  createdAt: string; updatedAt: string; nextRunAt?: string; lastRunAt?: string;
};
type Run = { id: number; scheduleId: number; status: string; startedAt: string; finishedAt: string;
  totalCount: number; successCount: number; failCount: number; skippedCount: number; triggeredBy: string; message: string };

export function createSchedules(copy: PreviewCopy, scriptPath: string, countTargets: (groups: string[]) => number) {
  const today = new Date();
  const nextMorning = new Date(today);
  nextMorning.setHours(8, 30, 0, 0);
  if (nextMorning <= today) nextMorning.setDate(nextMorning.getDate() + 1);
  const dates = { createdAt: today.toISOString(), updatedAt: today.toISOString() };
  const schedules = new Map<number, Schedule>([
    [1, { id: 1, name: copy.schSample1Name, description: copy.schSample1Desc, enabled: true, groupIds: ['group-a'],
      trigger: { type: 'cron', cronExpr: '0 30 8 * * *' }, nextRunAt: nextMorning.toISOString(),
      action: { mode: 'steps', steps: [{ type: 'launch_script', scriptName: scriptPath }] }, ...dates }],
    [2, { id: 2, name: copy.schSample2Name, description: copy.schSample2Desc, enabled: true, groupIds: ['group-b'],
      trigger: { type: 'interval', intervalSeconds: 1800 }, nextRunAt: new Date(+today + 1800000).toISOString(),
      action: { mode: 'steps', steps: [{ type: 'wait', waitSeconds: 2 }] }, ...dates }]
  ]);
  let scheduleId = 2, runId = 0;
  const runs: Run[] = [];

  return async function handle(idText: string | undefined, action: string | undefined, p: URLSearchParams, request: Request) {
    const page = Number(p.get('page')) || 1, size = Number(p.get('size')) || 20;
    function paged<T>(rows: T[]) {
      return Response.json({ items: rows.slice((page - 1) * size, page * size), total: rows.length, page, size, hasMore: page * size < rows.length });
    }
    if (!idText) {
      if (request.method === 'GET') return paged([...schedules.values()]);
      if (request.method === 'DELETE') {
        const { ids } = await request.json();
        ids.forEach((id: number) => schedules.delete(id));
        return Response.json({ deleted: ids.length });
      }
      if (request.method === 'POST') {
        const schedule: Schedule = { ...await request.json(), ...dates, id: ++scheduleId };
        schedules.set(schedule.id, schedule);
        return Response.json(schedule);
      }
    }
    if (idText === 'notifications' || idText === 'messages') return Response.json({
      items: [], runs: [], total: 0, errorCount: 0, snapshotId: 0, hasMore: false, page, size,
      levelCounts: { info: 0, success: 0, warning: 0, error: 0 }
    });
    if (idText === 'run-statuses') return paged(runs);
    if (idText === 'export') return Response.json({ version: 1, schedules: [...schedules.values()] });
    const schedule = schedules.get(Number(idText));
    if (!schedule) return;
    const now = new Date().toISOString();
    if (!action) {
      if (request.method === 'DELETE') { schedules.delete(schedule.id); return new Response(null, { status: 204 }); }
      if (request.method === 'PUT') Object.assign(schedule, await request.json(), { updatedAt: now });
      return Response.json(schedule);
    }
    if (action === 'toggle') {
      schedule.enabled = (await request.json()).enabled;
      return Response.json(schedule);
    }
    if (action === 'run') {
      schedule.lastRunAt = now;
      const count = countTargets(schedule.groupIds);
      const run = { id: ++runId, scheduleId: schedule.id, status: 'success', startedAt: now, finishedAt: now,
        totalCount: count, successCount: count, failCount: 0, skippedCount: 0, message: '', triggeredBy: p.get('source') || 'manual' };
      runs.unshift(run);
      return Response.json(run);
    }
    if (action === 'runs') {
      if (request.method === 'DELETE') {
        for (let i = runs.length - 1; i >= 0; i--) if (runs[i].scheduleId === schedule.id) runs.splice(i, 1);
      }
      return paged(runs.filter(run => run.scheduleId === schedule.id));
    }
  };
}
