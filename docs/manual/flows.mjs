/**
 * 【職責】TradingPagingList 操作手冊劇本（自動截圖＋紅框標註）：商品列表 → 翻頁 → 調整每頁筆數。
 * 【技巧】分頁按鈕沒有 testid，故用 page.evaluate 依文字找到後標上 data-manual，再交給 callout 框選。
 * 【概念】EOS 機制 5（Vite 前台：BE :8091 ＋ FE :5174）；真開埠後 .\docs\run-manual.ps1 重產。
 * Minimal 版：只涵蓋伺服器分頁 Happy Path；新增／編輯／刪除 Modal 日後再補章節。
 * 前提：DataSeeder 已灌入 50 筆商品（每頁 10 → 共 5 頁）。
 */

export const config = {
  baseUrl: 'http://localhost:5174',
  readySelector: 'table.table tbody tr td.text-muted.small'
};

export const meta = {
  title: 'TradingPagingList 操作手冊',
  subtitle: 'Vue 3 + Vite 前台：商品列表伺服器分頁（default 10／頁，上限 100；自動截圖產生）',
  home: '/',
  prereq: [
    { item: '前台', value: 'http://localhost:5174/', note: '`cd frontend && npm run dev`（Vite :5174）' },
    { item: '後端', value: 'http://localhost:8091', note: 'Gradle `bootRun`（勿對 *Application 綠箭頭）；H2 dev＋DataSeeder 50 筆' },
    { item: '驗證', value: 'check.ps1', note: '單元＋整合不進本手冊' }
  ]
};

export const chapters = [
  { id: 'start', title: '開始：商品列表' },
  { id: 'paging', title: '分頁：翻頁與每頁筆數' }
];

export const outcomes = [];

export const steps = [
  {
    id: 'overview',
    chapter: 'start',
    title: '首頁全貌：商品列表第 1 頁',
    shot: 'full',
    async run({ ui }) {
      await ui.open('/');
    },
    callouts: [
      { sel: '[data-testid="nav-glossary"]', text: '名詞小辭典：專有名詞白話表' },
      { sel: '[data-testid="nav-manual"]', text: '操作手冊：新分頁開啟本手冊' },
      { sel: '#searchName', text: '依名稱搜尋（Enter 或右側按鈕）' },
      { sel: '#pageSize', text: '每頁筆數：10／20／50' },
      { sel: 'table.table', text: '商品表：伺服器分頁，一次只載一頁' },
      { sel: 'nav[aria-label="Product pagination"]', text: '分頁列：Showing 1–10 of N items' }
    ],
    purpose: '一眼看懂：上方篩選與每頁筆數、中間商品表、下方分頁列。',
    ops: ['開啟 http://localhost:5174/', '確認第 1 頁 10 筆、分頁列顯示總筆數'],
    expect: '表格 10 列；分頁列有頁碼（50 筆 → 5 頁）。',
    cases: ['PRODUCT-003'],
    api: 'GET /api/v1/products?page=0&size=10',
    traceKey: null
  },
  {
    id: 'page-2',
    chapter: 'paging',
    title: '翻到第 2 頁',
    shot: 'full',
    async run({ ui }) {
      await ui.page.evaluate(() => {
        const btn = [...document.querySelectorAll('.pagination .page-link')].find((b) => b.textContent.trim() === '2');
        if (!btn) throw new Error('找不到第 2 頁按鈕（種子資料不足？）');
        btn.setAttribute('data-manual', 'page-2');
      });
      await ui.clickAndWait('[data-manual="page-2"]', (u, m) => m === 'GET' && u.includes('/api/v1/products') && u.includes('page=1'));
      await ui.waitText('nav[aria-label="Product pagination"]', '11\u201320');
    },
    callouts: [
      { sel: '.pagination li.active', text: '目前頁高亮（第 2 頁）' },
      { sel: 'nav[aria-label="Product pagination"] > span', text: 'Showing 11–20：由後端 page=1&size=10 回傳' },
      { sel: 'table.table', text: '表格換成第 11～20 筆商品' }
    ],
    purpose: '翻頁會重新呼叫後端（page 從 0 起算），不是前端把整包資料切片。',
    ops: ['點分頁列的「2」', '觀察 Showing 文字與表格內容'],
    expect: '分頁列顯示 11–20；表格 ID 區間跟著變。',
    cases: ['PRODUCT-003'],
    api: 'GET /api/v1/products?page=1&size=10',
    traceKey: null
  },
  {
    id: 'page-size',
    chapter: 'paging',
    title: '每頁改 20 筆',
    shot: 'full',
    async run({ ui }) {
      const [resp] = await Promise.all([
        ui.page.waitForResponse((r) => r.url().includes('/api/v1/products') && r.url().includes('size=20'), { timeout: 15000 }),
        ui.page.select('#pageSize', '20')
      ]);
      if (!resp.ok()) throw new Error(`size=20 HTTP ${resp.status()}`);
      await ui.waitText('nav[aria-label="Product pagination"]', 'Showing 1\u201320');
    },
    callouts: [
      { sel: '#pageSize', text: '每頁改 20（回到第 1 頁）' },
      { sel: 'nav[aria-label="Product pagination"]', text: 'Showing 1–20：頁數由 5 變 3' }
    ],
    purpose: '改每頁筆數會重設到第 1 頁；後端有上限（cap 100），超過會被夾在 100。',
    ops: ['「Per page」選 20', '觀察分頁列頁碼數量'],
    expect: '表格 20 列；頁碼減為 3 頁。',
    cases: ['PRODUCT-003'],
    api: 'GET /api/v1/products?page=0&size=20',
    traceKey: null
  }
];
