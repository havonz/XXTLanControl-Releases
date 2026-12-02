// 按真实 XXTLanControl 前端组件结构渲染演示控制台内的全部 11 类弹窗/悬浮面板。

export interface DemoDevice {
  id: string;
  name: string;
  ip: string;
  running: boolean;
  pkg: string;
  ver: string;
  op: { pending: boolean; text: string } | null;
  log1: string;
  log2: string;
  selected: boolean;
}

export interface DemoScript {
  path: string;
  name: string;
  configurable: boolean;
}

export interface DemoGroup {
  id: string;
  name: string;
  script: string;
  deviceIds: string[];
}

export interface ConsoleModalContext {
  copy: Record<string, any>;
  scripts: DemoScript[];
  groups: DemoGroup[];
  selectedScriptPath: string;
  configValues: { interval: number; autoRetry: boolean; mode: string };
  getVisibleDevices: () => DemoDevice[];
  getSelectedVisible: () => DemoDevice[];
  runDeviceOp: (opKind: string, targets?: DemoDevice[]) => void;
  createGroup: (name: string) => void;
  setDeviceOp: (targets: DemoDevice[], text: string) => void;
  closeModal: () => void;
}

interface ModalDemoState {
  schedules: {
    id: number;
    name: string;
    desc: string;
    trigger: string;
    nextRun: string;
    enabled: boolean;
    ran: boolean;
  }[];
  kvTab: 'queue' | 'dict';
  kvSelected: string;
  kvQueues: Record<string, string[]>;
  kvDicts: Record<string, { key: string; value: string }[]>;
  tblSelected: string;
  tables: Record<string, { cols: string[]; rows: string[][] }>;
  fmRoot: 'scripts' | 'files' | 'reports';
  fmSubdir: string;
  fmPreview: { name: string; content: string } | null;
  pickerTab: 'color' | 'matrix' | 'ui';
  pickedColors: { x: number; y: number; hex: string }[];
  rcCols: number;
  rcScale: number;
  rcQuality: number;
  rcFps: number;
  rcSyncAll: boolean;
}

function createInitialModalState(copy: Record<string, any>): ModalDemoState {
  return {
    schedules: [
      {
        id: 1,
        name: copy.schSample1Name,
        desc: copy.schSample1Desc,
        trigger: copy.schSample1Trig,
        nextRun: '2026/05/21 08:30:00',
        enabled: true,
        ran: false
      },
      {
        id: 2,
        name: copy.schSample2Name,
        desc: copy.schSample2Desc,
        trigger: copy.schSample2Trig,
        nextRun: '2026/05/20 15:30:00',
        enabled: true,
        ran: false
      }
    ],
    kvTab: 'queue',
    kvSelected: 'tasks',
    kvQueues: {
      tasks: ['task_108:checkin', 'task_109:sync', 'task_110:report'],
      proxies: ['192.168.11.10:7890', '192.168.11.11:7890']
    },
    kvDicts: {
      global_config: [
        { key: 'retry_limit', value: '3' },
        { key: 'proxy_host', value: '192.168.11.10:7890' }
      ],
      device_tokens: [
        { key: '12-16-6-1', value: 'tok_9a82f1' },
        { key: '7P-15-8-5', value: 'tok_4c31b7' }
      ]
    },
    tblSelected: 'accounts_pool',
    tables: {
      accounts_pool: {
        cols: ['id', 'account', 'region', 'status'],
        rows: [
          ['101', 'user_alpha@demo', 'JP', 'claimed'],
          ['102', 'user_beta@demo', 'US', 'ready'],
          ['103', 'user_gamma@demo', 'SG', 'ready']
        ]
      },
      run_reports: {
        cols: ['id', 'device', 'script', 'result'],
        rows: [
          ['501', '12-16-6-1', copy.scripts[0], 'OK · 1.4s'],
          ['502', '7P-15-8-5', copy.scripts[0], 'OK · 1.8s']
        ]
      }
    },
    fmRoot: 'scripts',
    fmSubdir: '',
    fmPreview: null,
    pickerTab: 'color',
    pickedColors: [
      { x: 312, y: 640, hex: '#3799D1' },
      { x: 520, y: 812, hex: '#22C55E' }
    ],
    rcCols: 4,
    rcScale: 0.5,
    rcQuality: 0.65,
    rcFps: 20,
    rcSyncAll: true
  };
}

export function createConsoleModalController(
  modalEl: HTMLElement,
  backdropEl: HTMLElement,
  headEl: HTMLElement,
  bodyEl: HTMLElement,
  ctx: ConsoleModalContext
) {
  const mState = createInitialModalState(ctx.copy);

  const setHeader = (titleText: string, extraLeftHtml = '', extraRightHtml = '') => {
    headEl.innerHTML = `
      <div class="cw-modal-head-left">
        ${extraLeftHtml || `<span class="cw-modal-title">${titleText}</span>`}
      </div>
      <div class="cw-modal-head-right">
        ${extraRightHtml}
        <button type="button" class="cw-modal-close" aria-label="${ctx.copy.commonClose}" data-cw-modal-close-btn>×</button>
      </div>
    `;
    headEl.querySelector('[data-cw-modal-close-btn]')?.addEventListener('click', () => ctx.closeModal());
  };

  const open = (kind: string, specificDevices?: DemoDevice[]) => {
    const c = ctx.copy;
    const wideModals = new Set(['scheduler', 'kvdb', 'tabledb', 'fileManager', 'batchRemote', 'picker']);
    modalEl.classList.toggle('cw-float-modal--wide', wideModals.has(kind));
    modalEl.classList.toggle('cw-float-modal--compact', !wideModals.has(kind));
    bodyEl.innerHTML = '';

    if (kind === 'newGroup') {
      renderNewGroup();
    } else if (kind === 'upload') {
      renderUploadScript();
    } else if (kind === 'select') {
      renderSelectScript();
    } else if (kind === 'importDevices') {
      renderImportDevices();
    } else if (kind === 'config') {
      renderConfigModal();
    } else if (kind === 'scheduler') {
      renderScheduler();
    } else if (kind === 'kvdb') {
      renderKvdb();
    } else if (kind === 'tabledb') {
      renderTabledb();
    } else if (kind === 'fileManager') {
      renderFileManager();
    } else if (kind === 'picker') {
      renderPickerWorkbench();
    } else if (kind === 'batchRemote') {
      renderBatchRemote(specificDevices);
    } else {
      setHeader(c.systemSettings);
      bodyEl.innerHTML = `<div class="cw-form"><p class="cw-muted-p">${c.brandTitle}</p></div>`;
    }

    backdropEl.hidden = false;
    modalEl.hidden = false;
  };

  // 1. 新建分组（复刻 NewGroupModal.tsx）
  function renderNewGroup() {
    const c = ctx.copy;
    setHeader(c.groupCreateTitle);
    bodyEl.innerHTML = `
      <div class="cw-form">
        <input type="text" class="cw-input-full" placeholder="${c.groupCreatePlaceholder}" data-ng-input />
        <div class="cw-modal-footer">
          <button type="button" class="cw-btn" data-ng-cancel>Esc ${c.commonCancel}</button>
          <button type="button" class="cw-btn cw-btn-primary" disabled data-ng-submit>${c.groupCreateBtn}</button>
        </div>
      </div>
    `;
    const input = bodyEl.querySelector('[data-ng-input]') as HTMLInputElement;
    const submit = bodyEl.querySelector('[data-ng-submit]') as HTMLButtonElement;
    input?.addEventListener('input', () => {
      submit.disabled = !input.value.trim();
    });
    const doSubmit = () => {
      const val = input.value.trim();
      if (!val) return;
      ctx.createGroup(val);
      ctx.closeModal();
    };
    submit?.addEventListener('click', doSubmit);
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSubmit();
    });
    bodyEl.querySelector('[data-ng-cancel]')?.addEventListener('click', () => ctx.closeModal());
    window.requestAnimationFrame(() => input?.focus());
  }

  // 2. 批量上传脚本到设备（复刻 UploadScriptModal.tsx）
  function renderUploadScript() {
    const c = ctx.copy;
    setHeader(c.uploadModalTitle);
    const options = [{ path: '__all__', name: c.uploadModalAll }, ...ctx.scripts.filter((s) => s.path)];
    let picked = ctx.selectedScriptPath || '__all__';

    const render = () => {
      const current = options.find((o) => o.path === picked) || options[0];
      bodyEl.innerHTML = `
        <div class="cw-form">
          <div class="cw-inline-field">
            <span class="cw-muted">${c.uploadModalFile}</span>
            <div class="cw-select-wrap cw-flex-1">
              <button type="button" class="cw-select-trigger cw-w-full" data-up-trigger>
                <span>${current.name}</span>
                <span class="cw-caret">▼</span>
              </button>
              <div class="cw-dropdown-menu cw-w-full" hidden data-up-menu>
                ${options
                  .map(
                    (o) => `
                  <button type="button" class="cw-dropdown-item ${o.path === picked ? 'is-selected' : ''}" data-up-opt="${o.path}">
                    <span class="cw-dropdown-check">${o.path === picked ? '✓' : ''}</span>
                    <span>${o.name}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
          <div class="cw-modal-footer">
            <button type="button" class="cw-btn" data-up-cancel>Esc ${c.commonCancel}</button>
            <button type="button" class="cw-btn cw-btn-primary" data-up-ok>${c.uploadModalConfirm}</button>
          </div>
        </div>
      `;
      const trig = bodyEl.querySelector('[data-up-trigger]');
      const menu = bodyEl.querySelector('[data-up-menu]') as HTMLElement;
      trig?.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.hidden = !menu.hidden;
      });
      for (const opt of bodyEl.querySelectorAll('[data-up-opt]')) {
        opt.addEventListener('click', () => {
          picked = opt.getAttribute('data-up-opt') || '__all__';
          render();
        });
      }
      bodyEl.querySelector('[data-up-cancel]')?.addEventListener('click', () => ctx.closeModal());
      bodyEl.querySelector('[data-up-ok]')?.addEventListener('click', () => {
        ctx.closeModal();
        ctx.runDeviceOp('upload');
      });
    };
    render();
  }

  // 3. 批量选中设备端脚本（复刻 SelectScriptModal.tsx）
  function renderSelectScript() {
    const c = ctx.copy;
    setHeader(c.selectModalTitle);
    const options = ctx.scripts.filter((s) => s.path);
    let picked = options.some((o) => o.path === ctx.selectedScriptPath)
      ? ctx.selectedScriptPath
      : options[0]?.path || '';
    let uploadAlso = true;
    let setStartup = false;

    const render = () => {
      const current = options.find((o) => o.path === picked) || options[0];
      bodyEl.innerHTML = `
        <div class="cw-form">
          <p class="cw-muted-p">${c.selectModalHint}</p>
          <div class="cw-inline-field">
            <span class="cw-muted">${c.selectModalFile}</span>
            <div class="cw-select-wrap cw-flex-1">
              <button type="button" class="cw-select-trigger cw-w-full" data-sel-trigger>
                <span>${current?.name || ''}</span>
                <span class="cw-caret">▼</span>
              </button>
              <div class="cw-dropdown-menu cw-w-full" hidden data-sel-menu>
                ${options
                  .map(
                    (o) => `
                  <button type="button" class="cw-dropdown-item ${o.path === picked ? 'is-selected' : ''}" data-sel-opt="${o.path}">
                    <span class="cw-dropdown-check">${o.path === picked ? '✓' : ''}</span>
                    <span>${o.name}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
          <label class="cw-check-label">
            <input type="checkbox" ${uploadAlso ? 'checked' : ''} data-sel-upload />
            <span>${c.selectModalUploadAlso}</span>
          </label>
          <label class="cw-check-label">
            <input type="checkbox" ${setStartup ? 'checked' : ''} data-sel-startup />
            <span>${c.selectModalSetStartup}</span>
          </label>
          <div class="cw-startup-bar">
            <span class="cw-muted">${c.selectModalStartupLabel}</span>
            <div class="cw-action-group">
              <button type="button" class="cw-btn cw-btn-sm" data-sel-boot="on">${c.selectModalStartupOn}</button>
              <button type="button" class="cw-btn cw-btn-sm" data-sel-boot="off">${c.selectModalStartupOff}</button>
            </div>
          </div>
          <div class="cw-modal-footer">
            <button type="button" class="cw-btn" data-sel-cancel>Esc ${c.commonCancel}</button>
            <button type="button" class="cw-btn cw-btn-primary" data-sel-ok>${c.selectModalConfirm}</button>
          </div>
        </div>
      `;
      const trig = bodyEl.querySelector('[data-sel-trigger]');
      const menu = bodyEl.querySelector('[data-sel-menu]') as HTMLElement;
      trig?.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.hidden = !menu.hidden;
      });
      for (const opt of bodyEl.querySelectorAll('[data-sel-opt]')) {
        opt.addEventListener('click', () => {
          picked = opt.getAttribute('data-sel-opt') || '';
          render();
        });
      }
      bodyEl.querySelector('[data-sel-upload]')?.addEventListener('change', (e) => {
        uploadAlso = (e.target as HTMLInputElement).checked;
      });
      bodyEl.querySelector('[data-sel-startup]')?.addEventListener('change', (e) => {
        setStartup = (e.target as HTMLInputElement).checked;
      });
      for (const bootBtn of bodyEl.querySelectorAll('[data-sel-boot]')) {
        bootBtn.addEventListener('click', () => {
          ctx.closeModal();
          ctx.runDeviceOp('select');
        });
      }
      bodyEl.querySelector('[data-sel-cancel]')?.addEventListener('click', () => ctx.closeModal());
      bodyEl.querySelector('[data-sel-ok]')?.addEventListener('click', () => {
        ctx.closeModal();
        ctx.runDeviceOp('select');
      });
    };
    render();
  }

  // 4. 导入设备列表（复刻 ImportDevicesModal.tsx）
  function renderImportDevices() {
    const c = ctx.copy;
    setHeader(c.importModalTitle);
    bodyEl.innerHTML = `
      <div class="cw-form">
        <p class="cw-muted-p">${c.impHint}</p>
        <div class="cw-import-params">
          <label class="cw-param-box"><span>${c.importPort}</span><input type="number" value="46952" class="cw-input" /></label>
          <label class="cw-param-box"><span>${c.importTimeout}</span><input type="number" value="2" step="0.5" class="cw-input" /></label>
          <label class="cw-param-box"><span>${c.importThreads}</span><input type="number" value="32" class="cw-input" /></label>
        </div>
        <div class="cw-inline-field">
          <span class="cw-muted">${c.importNetwork}</span>
          <span class="cw-tag-info">${c.importAllNetworks} · 192.168.11.0/24</span>
        </div>
        <label class="cw-check-label">
          <input type="checkbox" checked />
          <span>${c.importAssignGroup}</span>
        </label>
        <textarea rows="3" class="cw-textarea">192.168.11.100-120\n192.168.11.246</textarea>
        <div class="cw-import-progress" hidden data-imp-prog>
          <div class="cw-muted" data-imp-prog-text></div>
          <div class="cw-task-bar"><span class="cw-task-bar-fill" style="width:0%" data-imp-prog-bar></span></div>
        </div>
        <div class="cw-modal-footer">
          <button type="button" class="cw-btn" data-imp-cancel>Esc ${c.commonCancel}</button>
          <button type="button" class="cw-btn cw-btn-primary" data-imp-start>${c.importStartBtn}</button>
        </div>
      </div>
    `;
    const cancelBtn = bodyEl.querySelector('[data-imp-cancel]') as HTMLButtonElement;
    const startBtn = bodyEl.querySelector('[data-imp-start]') as HTMLButtonElement;
    const progWrap = bodyEl.querySelector('[data-imp-prog]') as HTMLElement;
    const progText = bodyEl.querySelector('[data-imp-prog-text]') as HTMLElement;
    const progBar = bodyEl.querySelector('[data-imp-prog-bar]') as HTMLElement;

    cancelBtn?.addEventListener('click', () => ctx.closeModal());
    startBtn?.addEventListener('click', () => {
      startBtn.disabled = true;
      cancelBtn.disabled = true;
      startBtn.textContent = c.importBusyBtn;
      progWrap.hidden = false;
      let done = 0;
      const total = 22;
      const timer = window.setInterval(() => {
        done = Math.min(total, done + 7);
        progText.textContent = c.impProgressTpl.replace('{done}', String(done)).replace('{total}', String(total));
        progBar.style.width = `${Math.round((done / total) * 100)}%`;
        if (done >= total) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            ctx.closeModal();
            ctx.runDeviceOp('status', ctx.getVisibleDevices());
          }, 260);
        }
      }, 150);
    });
  }

  // 5. 脚本配置弹窗（复刻 FormRunner.tsx）
  function renderConfigModal() {
    const c = ctx.copy;
    const cur = ctx.scripts.find((s) => s.path === ctx.selectedScriptPath);
    setHeader(c.configTitleTpl.replace('{name}', cur?.name || c.scripts[0]));
    bodyEl.innerHTML = `
      <div class="cw-form">
        <div class="cw-form-section-title">${c.configSectionBasic}</div>
        <div class="cw-form-row">
          <span>${c.configFieldInterval}</span>
          <input type="number" min="1" max="60" value="${ctx.configValues.interval}" class="cw-input" data-cfg-interval />
        </div>
        <div class="cw-form-row">
          <span>${c.configFieldMode}</span>
          <div class="cw-radio-group">
            <button type="button" class="cw-rg-btn ${ctx.configValues.mode === 'safe' ? 'is-active' : ''}" data-cfg-mode="safe">${c.configModeSafe}</button>
            <button type="button" class="cw-rg-btn ${ctx.configValues.mode === 'fast' ? 'is-active' : ''}" data-cfg-mode="fast">${c.configModeFast}</button>
          </div>
        </div>
        <label class="cw-check-label">
          <input type="checkbox" ${ctx.configValues.autoRetry ? 'checked' : ''} data-cfg-retry />
          <span>${c.configFieldAutoRetry}</span>
        </label>
        <div class="cw-modal-footer">
          <button type="button" class="cw-btn" data-cfg-cancel>Esc ${c.commonCancel}</button>
          <button type="button" class="cw-btn cw-btn-primary" data-cfg-save>${c.commonSave}</button>
        </div>
      </div>
    `;
    for (const btn of bodyEl.querySelectorAll('[data-cfg-mode]')) {
      btn.addEventListener('click', () => {
        ctx.configValues.mode = btn.getAttribute('data-cfg-mode') || 'safe';
        for (const m of bodyEl.querySelectorAll('[data-cfg-mode]')) {
          m.classList.toggle('is-active', m === btn);
        }
      });
    }
    bodyEl.querySelector('[data-cfg-cancel]')?.addEventListener('click', () => ctx.closeModal());
    bodyEl.querySelector('[data-cfg-save]')?.addEventListener('click', () => {
      const iv = bodyEl.querySelector('[data-cfg-interval]') as HTMLInputElement;
      const rt = bodyEl.querySelector('[data-cfg-retry]') as HTMLInputElement;
      if (iv) ctx.configValues.interval = Number(iv.value) || 5;
      if (rt) ctx.configValues.autoRetry = Boolean(rt.checked);
      ctx.closeModal();
      const targets = ctx.getSelectedVisible().length ? ctx.getSelectedVisible() : ctx.getVisibleDevices().slice(0, 1);
      ctx.setDeviceOp(targets, c.opSavedConfig);
    });
  }

  // 6. 计划任务管理（复刻 SchedulerModal.tsx + SchedulerList.tsx）
  function renderScheduler() {
    const c = ctx.copy;
    setHeader(c.schTitle);
    const draw = () => {
      bodyEl.innerHTML = `
        <div class="cw-panel-toolbar">
          <button type="button" class="cw-btn cw-btn-primary" data-sch-add>+ ${c.schNewBtn}</button>
          <button type="button" class="cw-btn" data-sch-refresh>${c.schRefresh}</button>
          <button type="button" class="cw-btn">${c.schBackup}</button>
          <button type="button" class="cw-btn">${c.schRestore}</button>
        </div>
        <div class="cw-table-wrap">
          <table class="cw-table">
            <thead>
              <tr>
                <th>${c.schColName}</th>
                <th>${c.schColTrigger}</th>
                <th>${c.schColNext}</th>
                <th>${c.schColStatus}</th>
                <th>${c.schColActions}</th>
              </tr>
            </thead>
            <tbody>
              ${mState.schedules
                .map(
                  (item) => `
                <tr>
                  <td>
                    <div class="cw-cell-name">${item.name}</div>
                    <div class="cw-muted" style="font-size:10.5px">${item.desc}</div>
                  </td>
                  <td><span class="cw-tag-info">${item.trigger}</span></td>
                  <td class="cw-cell-mono">${item.nextRun}</td>
                  <td>
                    <button type="button" class="cw-status-chip ${item.enabled ? 'is-on' : 'is-off'}" data-sch-toggle="${item.id}">
                      ${item.enabled ? c.schEnabled : c.schDisabled}
                    </button>
                  </td>
                  <td>
                    <div class="cw-action-group">
                      <button type="button" class="cw-btn cw-btn-sm" data-sch-run="${item.id}">
                        ${item.ran ? c.schRanBadge : c.schRunNow}
                      </button>
                      <button type="button" class="cw-btn cw-btn-sm">${c.schRunRecords}</button>
                    </div>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      `;
      for (const btn of bodyEl.querySelectorAll('[data-sch-toggle]')) {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-sch-toggle'));
          const item = mState.schedules.find((s) => s.id === id);
          if (item) item.enabled = !item.enabled;
          draw();
        });
      }
      for (const btn of bodyEl.querySelectorAll('[data-sch-run]')) {
        btn.addEventListener('click', () => {
          const id = Number(btn.getAttribute('data-sch-run'));
          const item = mState.schedules.find((s) => s.id === id);
          if (item) item.ran = true;
          draw();
        });
      }
      bodyEl.querySelector('[data-sch-add]')?.addEventListener('click', () => {
        const nextId = mState.schedules.length + 1;
        mState.schedules.push({
          id: nextId,
          name: `${c.schNewBtn} #${nextId}`,
          desc: c.scripts[0],
          trigger: c.schSample2Trig,
          nextRun: '2026/05/20 16:00:00',
          enabled: true,
          ran: false
        });
        draw();
      });
    };
    draw();
  }

  // 7. KVDB 面板（复刻 KVDBManagerView.tsx：队列/词典 Tab + 左列表右条目表）
  function renderKvdb() {
    const c = ctx.copy;
    setHeader(
      c.kvTitle,
      '',
      `<button type="button" class="cw-btn cw-btn-sm">${c.kvBackup}</button>
       <button type="button" class="cw-btn cw-btn-sm">${c.kvRestore}</button>`
    );

    const draw = () => {
      const names = mState.kvTab === 'queue' ? Object.keys(mState.kvQueues) : Object.keys(mState.kvDicts);
      if (!names.includes(mState.kvSelected)) mState.kvSelected = names[0] || '';

      const detailRows =
        mState.kvTab === 'queue'
          ? (mState.kvQueues[mState.kvSelected] || []).map((val, i) => `<tr><td class="cw-cell-mono">${i}</td><td class="cw-cell-mono">${val}</td></tr>`).join('')
          : (mState.kvDicts[mState.kvSelected] || []).map((kv) => `<tr><td class="cw-cell-name cw-cell-mono">${kv.key}</td><td class="cw-cell-mono">${kv.value}</td></tr>`).join('');

      bodyEl.innerHTML = `
        <div class="cw-panel-toolbar">
          <button type="button" class="cw-btn ${mState.kvTab === 'queue' ? 'cw-btn-solid' : ''}" data-kv-tab="queue">${c.kvTabQueue}</button>
          <button type="button" class="cw-btn ${mState.kvTab === 'dict' ? 'cw-btn-solid' : ''}" data-kv-tab="dict">${c.kvTabDict}</button>
        </div>
        <div class="cw-db-split">
          <div class="cw-db-list">
            ${names
              .map((name) => {
                const count = mState.kvTab === 'queue' ? mState.kvQueues[name].length : mState.kvDicts[name].length;
                return `<button type="button" class="cw-db-list-item ${name === mState.kvSelected ? 'is-selected' : ''}" data-kv-name="${name}">
                  <span class="cw-cell-mono">${name}</span>
                  <span class="cw-muted">${count}</span>
                </button>`;
              })
              .join('')}
          </div>
          <div class="cw-db-detail">
            <div class="cw-kv-add-row">
              <input type="text" class="cw-input-full" placeholder="${c.kvAddPlaceholder}" data-kv-input />
              <button type="button" class="cw-btn cw-btn-primary cw-btn-sm" data-kv-append>${c.kvTab === 'queue' ? c.kvEnqueue : c.kvAdd}</button>
            </div>
            <div class="cw-table-wrap">
              <table class="cw-table">
                <thead>
                  <tr>
                    <th>${mState.kvTab === 'queue' ? c.kvIndex : c.kvKey}</th>
                    <th>${c.kvValue}</th>
                  </tr>
                </thead>
                <tbody>${detailRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      for (const tabBtn of bodyEl.querySelectorAll('[data-kv-tab]')) {
        tabBtn.addEventListener('click', () => {
          mState.kvTab = tabBtn.getAttribute('data-kv-tab') as 'queue' | 'dict';
          draw();
        });
      }
      for (const itemBtn of bodyEl.querySelectorAll('[data-kv-name]')) {
        itemBtn.addEventListener('click', () => {
          mState.kvSelected = itemBtn.getAttribute('data-kv-name') || '';
          draw();
        });
      }
      bodyEl.querySelector('[data-kv-append]')?.addEventListener('click', () => {
        const inp = bodyEl.querySelector('[data-kv-input]') as HTMLInputElement;
        const val = inp?.value.trim();
        if (!val) return;
        if (mState.kvTab === 'queue') {
          mState.kvQueues[mState.kvSelected].push(val);
        } else {
          const [k, v] = val.includes('=') ? val.split('=').map((s) => s.trim()) : [`key_${Date.now() % 100}`, val];
          mState.kvDicts[mState.kvSelected].push({ key: k, value: v || '' });
        }
        draw();
      });
    };
    draw();
  }

  // 8. 数据表面板（复刻 TableDBManagerView.tsx：左表清单 + 右二维数据表格）
  function renderTabledb() {
    const c = ctx.copy;
    setHeader(
      c.tblTitle,
      '',
      `<button type="button" class="cw-btn cw-btn-sm">${c.tblBackup}</button>
       <button type="button" class="cw-btn cw-btn-sm">${c.tblRestore}</button>`
    );

    const draw = () => {
      const names = Object.keys(mState.tables);
      const tbl = mState.tables[mState.tblSelected] || mState.tables[names[0]];
      bodyEl.innerHTML = `
        <div class="cw-db-split">
          <div class="cw-db-list">
            <div class="cw-panel-toolbar" style="margin-bottom:6px">
              <button type="button" class="cw-btn cw-btn-sm">${c.tblCreate}</button>
              <button type="button" class="cw-btn cw-btn-sm">${c.tblRefresh}</button>
            </div>
            ${names
              .map(
                (name) => `<button type="button" class="cw-db-list-item ${name === mState.tblSelected ? 'is-selected' : ''}" data-tbl-name="${name}">
                <span class="cw-cell-mono">${name}</span>
                <span class="cw-muted">${mState.tables[name].rows.length}</span>
              </button>`
              )
              .join('')}
          </div>
          <div class="cw-db-detail">
            <div class="cw-panel-toolbar">
              <button type="button" class="cw-btn cw-btn-primary cw-btn-sm" data-tbl-add-row>+ ${c.tblAddRow}</button>
              <button type="button" class="cw-btn cw-btn-sm">${c.tblStats}</button>
              <button type="button" class="cw-btn cw-btn-sm">${c.tblExport}</button>
            </div>
            <div class="cw-table-wrap">
              <table class="cw-table">
                <thead><tr>${tbl.cols.map((col) => `<th>${col}</th>`).join('')}</tr></thead>
                <tbody>
                  ${tbl.rows.map((r) => `<tr>${r.map((cell) => `<td class="cw-cell-mono">${cell}</td>`).join('')}</tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      for (const btn of bodyEl.querySelectorAll('[data-tbl-name]')) {
        btn.addEventListener('click', () => {
          mState.tblSelected = btn.getAttribute('data-tbl-name') || names[0];
          draw();
        });
      }
      bodyEl.querySelector('[data-tbl-add-row]')?.addEventListener('click', () => {
        const nextId = String(101 + tbl.rows.length);
        const newRow =
          mState.tblSelected === 'accounts_pool'
            ? [nextId, `user_${nextId}@demo`, 'JP', 'ready']
            : [String(501 + tbl.rows.length), 'SE2-14-8-1', c.scripts[0], 'OK · 1.2s'];
        tbl.rows.push(newRow);
        draw();
      });
    };
    draw();
  }

  // 9. 文件管理器（复刻 FileManager.tsx：脚本/资源/报告根目录切换 + 面包屑 + 文件列表与预览）
  function renderFileManager() {
    const c = ctx.copy;
    setHeader(c.fmTitle);

    const tree: Record<string, { dir: boolean; name: string; size: string; mod: string; preview?: string }[]> = {
      'scripts:': [
        { dir: true, name: c.scripts[0], size: '—', mod: '2026/05/20 11:20:00' },
        { dir: true, name: c.scripts[1], size: '—', mod: '2026/05/19 09:15:00' },
        { dir: false, name: 'XXTLanControl.lua', size: '123 KB', mod: '2026/05/18 18:00:00', preview: '-- XXTLanControl Lua SDK\nlocal lc = require("XXTLanControl")\nlc.log(1, "ready")' }
      ],
      [`scripts:${c.scripts[0]}`]: [
        { dir: false, name: 'main.lua', size: '4.2 KB', mod: '2026/05/20 11:20:00', preview: 'local lc = require("XXTLanControl")\nlocal task = lc.kvdb.lpop("tasks")\nlc.log(1, "claimed " .. tostring(task))' },
        { dir: false, name: 'main.json', size: '1.1 KB', mod: '2026/05/20 10:02:00', preview: '{\n  "title": "Runtime Parameters",\n  "items": [{"type": "Edit", "caption": "interval"}]\n}' }
      ],
      [`scripts:${c.scripts[1]}`]: [
        { dir: false, name: 'main.lua', size: '2.8 KB', mod: '2026/05/19 09:15:00', preview: '-- Daily patrol script\nassert(sys.version())' }
      ],
      'files:': [
        { dir: false, name: 'proxies.txt', size: '2.4 KB', mod: '2026/05/20 08:12:00', preview: '192.168.11.10:7890\n192.168.11.11:7890' },
        { dir: false, name: 'template_button.png', size: '18.6 KB', mod: '2026/05/17 14:40:00', preview: '[PNG Image 128×44]' }
      ],
      'reports:': [
        { dir: false, name: '2026-05-20.csv', size: '128 KB', mod: '2026/05/20 11:45:00', preview: 'device,task,status,elapsed\n12-16-6-1,#108,OK,1.4s\n7P-15-8-5,#109,OK,1.8s' }
      ]
    };

    const draw = () => {
      const key = `${mState.fmRoot}:${mState.fmSubdir}`;
      const entries = tree[key] || [];
      bodyEl.innerHTML = `
        <div class="cw-panel-toolbar">
          <button type="button" class="cw-btn ${mState.fmRoot === 'scripts' ? 'cw-btn-solid' : ''}" data-fm-root="scripts">${c.fmRootScripts}</button>
          <button type="button" class="cw-btn ${mState.fmRoot === 'files' ? 'cw-btn-solid' : ''}" data-fm-root="files">${c.fmRootFiles}</button>
          <button type="button" class="cw-btn ${mState.fmRoot === 'reports' ? 'cw-btn-solid' : ''}" data-fm-root="reports">${c.fmRootReports}</button>
          <span class="cw-sep"></span>
          <button type="button" class="cw-btn cw-btn-sm">${c.fmRefresh}</button>
          <button type="button" class="cw-btn cw-btn-sm">${c.fmNewFolder}</button>
          <button type="button" class="cw-btn cw-btn-sm">${c.fmNewFile}</button>
        </div>
        <div class="cw-breadcrumb">
          <button type="button" class="cw-crumb-btn" data-fm-up>${mState.fmRoot}</button>
          ${mState.fmSubdir ? `<span>/</span><span>${mState.fmSubdir}</span>` : ''}
        </div>
        <div class="cw-fm-split">
          <div class="cw-table-wrap">
            <table class="cw-table">
              <thead>
                <tr>
                  <th style="width:36px">${c.fmColType}</th>
                  <th>${c.fmColName}</th>
                  <th>${c.fmColSize}</th>
                  <th>${c.fmColMod}</th>
                </tr>
              </thead>
              <tbody>
                ${entries
                  .map(
                    (f) => `<tr class="cw-row ${mState.fmPreview?.name === f.name ? 'is-selected' : ''}" data-fm-entry="${f.name}">
                    <td>${f.dir ? '📁' : '📄'}</td>
                    <td class="cw-cell-name">${f.name}</td>
                    <td class="cw-cell-mono cw-muted">${f.size}</td>
                    <td class="cw-cell-mono cw-muted">${f.mod}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          ${
            mState.fmPreview
              ? `<div class="cw-fm-preview">
                  <div class="cw-fm-preview-head">${mState.fmPreview.name}</div>
                  <pre class="cw-fm-preview-code"><code>${mState.fmPreview.content}</code></pre>
                </div>`
              : ''
          }
        </div>
      `;

      for (const rBtn of bodyEl.querySelectorAll('[data-fm-root]')) {
        rBtn.addEventListener('click', () => {
          mState.fmRoot = rBtn.getAttribute('data-fm-root') as 'scripts' | 'files' | 'reports';
          mState.fmSubdir = '';
          mState.fmPreview = null;
          draw();
        });
      }
      bodyEl.querySelector('[data-fm-up]')?.addEventListener('click', () => {
        mState.fmSubdir = '';
        mState.fmPreview = null;
        draw();
      });
      for (const tr of bodyEl.querySelectorAll('[data-fm-entry]')) {
        tr.addEventListener('click', () => {
          const name = tr.getAttribute('data-fm-entry') || '';
          const hit = entries.find((e) => e.name === name);
          if (!hit) return;
          if (hit.dir) {
            mState.fmSubdir = hit.name;
            mState.fmPreview = null;
          } else {
            mState.fmPreview = { name: hit.name, content: hit.preview || '' };
          }
          draw();
        });
      }
    };
    draw();
  }

  // 10. 样本工作台（复刻 PickerWorkbench.tsx：标题栏三段分段切换器 取色器 / 点阵字库工具 / 文本元素）
  function renderPickerWorkbench() {
    const c = ctx.copy;
    const draw = () => {
      const segHtml = `
        <div class="cw-segment" role="tablist">
          <button type="button" class="cw-segment-btn ${mState.pickerTab === 'color' ? 'is-active' : ''}" data-pk-tab="color">${c.pickerTabColor}</button>
          <button type="button" class="cw-segment-btn ${mState.pickerTab === 'matrix' ? 'is-active' : ''}" data-pk-tab="matrix">${c.pickerTabMatrix}</button>
          <button type="button" class="cw-segment-btn ${mState.pickerTab === 'ui' ? 'is-active' : ''}" data-pk-tab="ui">${c.pickerTabUi}</button>
        </div>
      `;
      setHeader(c.pickerWorkbench, segHtml);

      for (const btn of headEl.querySelectorAll('[data-pk-tab]')) {
        btn.addEventListener('click', () => {
          mState.pickerTab = btn.getAttribute('data-pk-tab') as 'color' | 'matrix' | 'ui';
          draw();
        });
      }

      if (mState.pickerTab === 'color') {
        bodyEl.innerHTML = `
          <div class="cw-picker-split">
            <div class="cw-picker-canvas" data-pk-canvas title="${c.pickerColorHint}">
              <div class="cw-picker-swatch-grid">
                <span style="background:#3799D1" data-hex="#3799D1"></span>
                <span style="background:#22C55E" data-hex="#22C55E"></span>
                <span style="background:#F59E0B" data-hex="#F59E0B"></span>
                <span style="background:#EF4444" data-hex="#EF4444"></span>
                <span style="background:#8B5CF6" data-hex="#8B5CF6"></span>
                <span style="background:#182128" data-hex="#182128"></span>
              </div>
              <p class="cw-muted-p" style="margin-top:8px">${c.pickerColorHint}</p>
            </div>
            <div class="cw-picker-side">
              <div class="cw-table-wrap">
                <table class="cw-table">
                  <thead><tr><th>X, Y</th><th>HEX</th></tr></thead>
                  <tbody>
                    ${mState.pickedColors
                      .map(
                        (p) => `<tr>
                        <td class="cw-cell-mono">${p.x}, ${p.y}</td>
                        <td class="cw-cell-mono"><span class="cw-color-chip" style="background:${p.hex}"></span>${p.hex}</td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `;
        for (const sw of bodyEl.querySelectorAll('[data-hex]')) {
          sw.addEventListener('click', () => {
            const hex = sw.getAttribute('data-hex') || '#3799D1';
            mState.pickedColors.unshift({
              x: 120 + Math.floor(Math.random() * 600),
              y: 240 + Math.floor(Math.random() * 900),
              hex
            });
            mState.pickedColors = mState.pickedColors.slice(0, 5);
            draw();
          });
        }
      } else if (mState.pickerTab === 'matrix') {
        bodyEl.innerHTML = `
          <div class="cw-picker-split">
            <div class="cw-picker-canvas">
              <div class="cw-matrix-preview" aria-hidden="true">
                ${'011101000110001111111000110001'.split('').map((b) => `<i class="${b === '1' ? 'on' : ''}"></i>`).join('')}
              </div>
              <p class="cw-muted-p" style="margin-top:10px">${c.pickerMatrixHint}</p>
            </div>
            <div class="cw-picker-side">
              <pre class="cw-fm-preview-code"><code>{ "A", "01110$10001$10001$11111$10001" }</code></pre>
            </div>
          </div>
        `;
      } else {
        bodyEl.innerHTML = `
          <div class="cw-picker-split">
            <div class="cw-db-list">
              <div class="cw-db-list-item is-selected"><span class="cw-cell-mono">UIWindow &gt; UIButton</span></div>
              <div class="cw-db-list-item"><span class="cw-cell-mono">UILabel ("Confirm")</span></div>
              <div class="cw-db-list-item"><span class="cw-cell-mono">UITextField ("Account")</span></div>
            </div>
            <div class="cw-picker-side">
              <p class="cw-muted-p" style="margin-bottom:8px">${c.pickerUiHint}</p>
              <pre class="cw-fm-preview-code"><code>class: "UIButton"\nlabel: "Confirm"\nframe: { x: 48, y: 612, w: 294, h: 44 }</code></pre>
            </div>
          </div>
        `;
      }
    };
    draw();
  }

  // 11. 批量实时控制（复刻 screenshot-002.png + BatchRemoteControlContainer.tsx，严格保持手机竖屏比例不拉伸）
  function renderBatchRemote(specificDevices?: DemoDevice[]) {
    const c = ctx.copy;
    const devs = (specificDevices && specificDevices.length ? specificDevices : ctx.getSelectedVisible()).slice(0, 5);
    setHeader(c.rcTitle);

    const draw = () => {
      bodyEl.innerHTML = `
        <div class="cw-rc-controls">
          <div class="cw-panel-toolbar">
            <button type="button" class="cw-btn cw-btn-sm">+ ${c.rcAddDevices}</button>
            <span class="cw-sep"></span>
            <button type="button" class="cw-btn cw-btn-sm" data-rc-key>⌂</button>
            <button type="button" class="cw-btn cw-btn-sm" data-rc-key>🔉</button>
            <button type="button" class="cw-btn cw-btn-sm" data-rc-key>🔊</button>
            <button type="button" class="cw-btn cw-btn-sm" data-rc-key>🔒</button>
            <button type="button" class="cw-btn cw-btn-sm" data-rc-key>${c.batchPaste}</button>
            <label class="cw-check-label" style="margin-left:4px">
              <input type="checkbox" ${mState.rcSyncAll ? 'checked' : ''} data-rc-sync />
              <span>${c.rcSyncAll}</span>
            </label>
          </div>
          <div class="cw-rc-sliders">
            <label class="cw-slider-item">
              <span>${c.batchResolution}</span>
              <input type="range" min="0.25" max="1" step="0.05" value="${mState.rcScale}" data-rc-scale />
              <strong data-rc-scale-val>${mState.rcScale.toFixed(2)}x</strong>
            </label>
            <label class="cw-slider-item">
              <span>${c.batchQuality}</span>
              <input type="range" min="0.3" max="1" step="0.05" value="${mState.rcQuality}" data-rc-qual />
              <strong data-rc-qual-val>${mState.rcQuality.toFixed(2)}</strong>
            </label>
            <label class="cw-slider-item">
              <span>${c.batchFps}</span>
              <input type="range" min="5" max="30" step="5" value="${mState.rcFps}" data-rc-fps />
              <strong data-rc-fps-val>${mState.rcFps}</strong>
            </label>
            <label class="cw-slider-item">
              <span>${c.rcColumns}</span>
              <input type="range" min="2" max="5" step="1" value="${mState.rcCols}" data-rc-cols />
              <strong data-rc-cols-val>${mState.rcCols}</strong>
            </label>
          </div>
        </div>
        <div class="cw-rc-stage" style="--rc-cols:${mState.rcCols}" data-rc-stage>
          ${devs
            .map(
              (d, idx) => `
            <div class="cw-rc-phone" data-rc-phone="${d.id}">
              <div class="cw-rc-phone-head">
                <span class="cw-rc-phone-name">${d.name}</span>
                <span class="cw-rc-phone-right">
                  <span class="cw-checkbox ${mState.rcSyncAll ? 'is-checked' : ''}">${mState.rcSyncAll ? '✓' : ''}</span>
                  <span class="cw-rc-online"></span>
                </span>
              </div>
              <div class="cw-rc-screen cw-rc-wall-${(idx % 4) + 1}">
                <div class="cw-rc-notch"></div>
                <div class="cw-rc-clock">09:41</div>
                <div class="cw-rc-icons">
                  <span class="cw-rc-app c1"></span>
                  <span class="cw-rc-app c2"></span>
                  <span class="cw-rc-app c3"></span>
                  <span class="cw-rc-app c4"></span>
                  <span class="cw-rc-app c5"></span>
                  <span class="cw-rc-app c6"></span>
                  <span class="cw-rc-app c2"></span>
                  <span class="cw-rc-app c1"></span>
                </div>
                <div class="cw-rc-dock"></div>
                <span class="cw-rc-ripple" data-rc-ripple></span>
              </div>
            </div>`
            )
            .join('')}
        </div>
      `;

      const pulseScreens = (targetPhone?: Element) => {
        const screens = mState.rcSyncAll
          ? Array.from(bodyEl.querySelectorAll('.cw-rc-phone'))
          : targetPhone
            ? [targetPhone]
            : [];
        for (const p of screens) {
          p.classList.remove('is-tapped');
          void (p as HTMLElement).offsetWidth;
          p.classList.add('is-tapped');
        }
      };

      for (const p of bodyEl.querySelectorAll('.cw-rc-phone')) {
        p.addEventListener('click', () => pulseScreens(p));
      }
      for (const k of bodyEl.querySelectorAll('[data-rc-key]')) {
        k.addEventListener('click', () => pulseScreens());
      }
      bodyEl.querySelector('[data-rc-sync]')?.addEventListener('change', (e) => {
        mState.rcSyncAll = (e.target as HTMLInputElement).checked;
        draw();
      });
      bodyEl.querySelector('[data-rc-scale]')?.addEventListener('input', (e) => {
        mState.rcScale = Number((e.target as HTMLInputElement).value);
        const out = bodyEl.querySelector('[data-rc-scale-val]');
        if (out) out.textContent = `${mState.rcScale.toFixed(2)}x`;
      });
      bodyEl.querySelector('[data-rc-qual]')?.addEventListener('input', (e) => {
        mState.rcQuality = Number((e.target as HTMLInputElement).value);
        const out = bodyEl.querySelector('[data-rc-qual-val]');
        if (out) out.textContent = mState.rcQuality.toFixed(2);
      });
      bodyEl.querySelector('[data-rc-fps]')?.addEventListener('input', (e) => {
        mState.rcFps = Number((e.target as HTMLInputElement).value);
        const out = bodyEl.querySelector('[data-rc-fps-val]');
        if (out) out.textContent = String(mState.rcFps);
      });
      bodyEl.querySelector('[data-rc-cols]')?.addEventListener('input', (e) => {
        mState.rcCols = Number((e.target as HTMLInputElement).value);
        const out = bodyEl.querySelector('[data-rc-cols-val]');
        const stage = bodyEl.querySelector('[data-rc-stage]') as HTMLElement;
        if (out) out.textContent = String(mState.rcCols);
        if (stage) stage.style.setProperty('--rc-cols', String(mState.rcCols));
      });
    };
    draw();
  }

  return { open };
}
