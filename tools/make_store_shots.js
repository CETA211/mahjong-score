/* App Store スクショ生成（キャプション付き）
 * iPhone 6.7" (1290x2796):  node tools/make_store_shots.js
 * iPad 13"   (2064x2752):  node tools/make_store_shots.js ipad
 * 出力: appstore/screenshots/<6.7|13>/01..07.png（実行時に既存PNGを消してから書き出す）
 *
 * 2026-12 改訂の方針（検索結果に出る先頭3枚で伝わること）:
 *  - 1枚目で「麻雀の点数アプリ」と分かる / 2枚目で最大の特長「スワイプで点数移動」を見せる
 *  - 見出しは太いゴシック（Noto Sans JP・OFL）で大きく・濃く。縮小表示でも読めること
 *  - 見出しに金銭を連想させる語（ウマ・オカ・精算 等）を使わない
 */
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.join(process.env.TEMP, 'mahjong-test', 'node_modules', 'puppeteer-core'));
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP = 'file:///' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/');
const TMP = path.join(__dirname, '..', 'test_output', 'tmp');
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 出力サイズプリセット（App Store Connect の必須枠に対応） */
const PRESETS = {
  '6.7':  { w: 1290, h: 2796, dir: '6.7', app: { w: 390, h: 844,  dsf: 3 }, shotW: 1010, capSize: 112, subSize: 52, capTop: 130, shotTop: 640, radius: 62 },
  'ipad': { w: 2064, h: 2752, dir: '13',  app: { w: 780, h: 1040, dsf: 2 }, shotW: 1560, capSize: 128, subSize: 60, capTop: 140, shotTop: 680, radius: 48 },
};
const P = PRESETS[process.argv[2] || '6.7'];
if (!P) { console.error('usage: node tools/make_store_shots.js [ipad]'); process.exit(1); }
const OUT = path.join(__dirname, '..', 'appstore', 'screenshots', P.dir);

const NAMES = { east: 'あきら', south: 'はるか', west: 'けんた', north: 'みさき' };
/* cap: 見出し（<em>で強調）/ sub: 補足1行 */
const IPAD = P.dir === '13';
const SCENES = [
  { id: 'home',      cap: `麻雀の点数を<br><em>${IPAD ? 'iPad' : 'スマホ'}1台で</em>`, sub: '点棒も電卓もいらない' },
  { id: 'swipe',     cap: 'スワイプで<br><em>点数が移動</em>',       sub: '払う人から もらう人へ なぞるだけ' },
  { id: 'ron',       cap: '飜・符は<br><em>点数表から選ぶだけ</em>', sub: '親・子・本場・供託も自動で計算' },
  { id: 'land',      cap: '横にすれば<br><em>卓の真ん中に</em>',     sub: '置いたまま全員で使える' },
  { id: 'gameend',   cap: '順位点まで<br><em>自動で集計</em>',       sub: '結果はコピーしてすぐ共有' },
  { id: 'ryuukyoku', cap: '立直・流局・本場も<br><em>自動で進行</em>', sub: 'テンパイした人をタップするだけ' },
  { id: 'picker',    cap: '気分で選べる<br><em>3つのテーマ</em>',    sub: '' },
].filter(sc => !(IPAD && sc.id === 'land'));  /* 卓中央レイアウトは iPhone 横向き専用（高さ<=560）。iPad では出ないので載せない */

async function appShot(scene) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
    args: ['--allow-file-access-from-files', `--user-data-dir=${path.join(TMP, 'pf-store-' + scene)}`, '--no-first-run', '--force-color-profile=srgb'] });
  const page = await browser.newPage();
  const land = scene === 'land';
  /* 横画面は iPhone 相当（高さ<=560 で卓中央レイアウトになる） */
  await page.setViewport(land ? { width: 852, height: 393, deviceScaleFactor: 3 }
                              : { width: P.app.w, height: P.app.h, deviceScaleFactor: P.app.dsf });
  const live = scene === 'gameend'
    ? { scores: { east: 41000, south: 27000, west: 18000, north: 14000 }, dealerId: 'east', kyoku: 7, honbaGame: 0, kyotaku: 0 }
    : land
    ? { scores: { east: 33000, south: 28100, west: 22600, north: 16300 }, dealerId: 'south', kyoku: 2, honbaGame: 1, kyotaku: 0, riichiIds: [] }
    : null;
  await page.evaluateOnNewDocument((names, live) => {
    localStorage.clear();
    localStorage.setItem('mahjong_tutorial_shown', '1');
    localStorage.setItem('mahjong_theme', 'green');
    localStorage.setItem('mahjong_player_names', JSON.stringify(names));
    if (live) localStorage.setItem('mahjong_live_state', JSON.stringify(live));
  }, NAMES, live);
  await page.goto(APP, { waitUntil: 'networkidle0' });
  await sleep(450);
  const rect = async sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }, sel);
  const shown = sel => page.evaluate(s => document.querySelector(s).classList.contains('show'), sel);
  /* 西(上)→東(下)へドラッグ。x だけ動かすと上下に並ぶカード間では移動量0=タップ扱いになる */
  const drag = async (release) => {
    const a = await rect('[data-player-id="west"]'), b = await rect('[data-player-id="east"]');
    const end = { x: b.x, y: b.y - b.h * 0.15 };
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (end.x - a.x) * i / 12, a.y + (end.y - a.y) * i / 12); await sleep(15); }
    if (release) { await page.mouse.up(); await sleep(400); }
    return end;
  };

  if (scene === 'swipe') {
    const end = await drag(false);
    await sleep(300);
    const ok = await page.evaluate(() => document.getElementById('swipeArrowSvg').style.display === 'block');
    if (!ok) console.warn('  !! swipe arrow not shown');
    /* スクショ用の重ね描き（アプリ本体には無い）: 縮小表示でも「なぞる」が伝わるよう
     * 実際の細い矢印の代わりに太い軌跡・指のタッチ円・「払う人/もらう人」の札を描く */
    await page.evaluate(({ x, y }) => {
      document.getElementById('swipeArrowSvg').style.display = 'none';
      const src = document.querySelector('[data-player-id="west"]').getBoundingClientRect();
      const dst = document.querySelector('[data-player-id="east"]').getBoundingClientRect();
      const sx = src.left + src.width / 2, sy = src.bottom - 6;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('style', `position:fixed;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;z-index:99998;pointer-events:none;overflow:visible`);
      svg.innerHTML = `<defs><linearGradient id="tr" gradientUnits="userSpaceOnUse" x1="${sx}" y1="${sy}" x2="${x}" y2="${y - 30}">
          <stop offset="0" stop-color="#d9a92b" stop-opacity=".25"/><stop offset="1" stop-color="#d9a92b" stop-opacity=".95"/></linearGradient></defs>
        <line x1="${sx}" y1="${sy}" x2="${x}" y2="${y - 30}" stroke="url(#tr)" stroke-width="16" stroke-linecap="round"/>
        <path d="M ${x - 17} ${y - 44} L ${x} ${y - 24} L ${x + 17} ${y - 44}" fill="none" stroke="#d9a92b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
      document.body.appendChild(svg);
      const el = (css, html) => { const d = document.createElement('div'); d.style.cssText = css + ';position:fixed;z-index:99999;pointer-events:none'; d.innerHTML = html || ''; document.body.appendChild(d); };
      el(`left:${x - 26}px;top:${y - 26}px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.6);
        border:3px solid rgba(28,118,34,.9);box-shadow:0 0 0 10px rgba(28,118,34,.2),0 6px 16px rgba(0,0,0,.25)`);
      const pill = (bg) => `padding:5px 11px;border-radius:999px;background:${bg};color:#fff;font:800 13px/1 'Noto Sans JP','Yu Gothic',sans-serif;letter-spacing:1px;box-shadow:0 3px 8px rgba(0,0,0,.2);transform:translateY(-50%)`;
      el(`left:${src.right + 10}px;top:${src.top + src.height / 2}px;${pill('#c62832')}`, '払う人');
      el(`left:${dst.right + 10}px;top:${dst.top + dst.height / 2}px;${pill('#1c7622')}`, 'もらう人');
    }, end);
    await sleep(60);
  } else if (scene === 'ron') {
    await drag(true);
    await page.evaluate(() => { const c = [...document.querySelectorAll('#ronScoreRail .score-chip')].find(x => x.textContent.includes('満貫')); if (c) c.click(); });
    await sleep(250);
    if (!await shown('#modal')) console.warn('  !! ron modal not shown');
  } else if (scene === 'gameend') {
    await page.evaluate(() => document.getElementById('endBtn').click());
    await sleep(500);
    if (!await shown('#gameEndModal')) console.warn('  !! gameEnd modal not shown');
  } else if (scene === 'picker') {
    await page.evaluate(() => document.getElementById('themeToggle').click());
    await sleep(350);
    if (!await shown('#themePopover')) console.warn('  !! picker not shown');
  } else if (scene === 'ryuukyoku') {
    await page.evaluate(() => document.getElementById('ryuukyokuBtn').click());
    await sleep(350);
    if (!await shown('#ryuukyokuModal')) console.warn('  !! ryuukyoku modal not shown');
  }
  const b64 = await page.screenshot({ encoding: 'base64' });
  await browser.close();
  return b64;
}

async function frameShot(browser, sc, b64, outPath) {
  const page = await browser.newPage();
  const land = sc.id === 'land';
  /* 横画面スクショは90度回して縦の枠に収める（卓に置いたスマホを上から見た構図）。
   * 回転後の見た目の幅=shotW になるよう、回転前の幅（=landLen）を縦方向の長さとして使う */
  const landLen = Math.round(P.shotW * 852 / 393);
  const landTop = P.shotTop + Math.round((landLen - P.shotW) / 2);
  const frame = `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:${P.w}px;height:${P.h}px;overflow:hidden}
    .bg{width:${P.w}px;height:${P.h}px;position:relative;
      background:linear-gradient(165deg,#f7faf7 0%,#eef1ee 55%,#e2eae2 100%);
      font-family:'Noto Sans JP','Yu Gothic','Meiryo',sans-serif;}
    .cap{position:absolute;top:${P.capTop}px;left:0;right:0;text-align:center;padding:0 60px;}
    .cap h1{color:#16301b;font-size:${P.capSize}px;font-weight:900;letter-spacing:2px;line-height:1.28;}
    .cap h1 em{font-style:normal;color:#1c7622;
      background:linear-gradient(transparent 68%,rgba(217,169,43,.45) 68%);padding:0 6px;}
    .cap p{margin-top:${Math.round(P.subSize * 0.7)}px;color:#4b5d50;font-size:${P.subSize}px;font-weight:700;letter-spacing:2px;}
    .shot{position:absolute;left:50%;top:${land ? landTop : P.shotTop}px;transform:translateX(-50%)${land ? ' rotate(90deg)' : ''};
      width:${land ? landLen : P.shotW}px;border-radius:${P.radius}px;overflow:hidden;
      box-shadow:0 36px 80px rgba(18,58,24,.28), 0 0 0 2px rgba(28,118,34,.35);}
    .shot img{display:block;width:100%;}
  </style></head><body>
    <div class="bg">
      <div class="cap"><h1>${sc.cap}</h1>${sc.sub ? `<p>${sc.sub}</p>` : ''}</div>
      <div class="shot"><img src="data:image/png;base64,${b64}"></div>
    </div>
  </body></html>`;
  await page.setViewport({ width: P.w, height: P.h, deviceScaleFactor: 1 });
  await page.setContent(frame, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await sleep(300);
  await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width: P.w, height: P.h } });
  await page.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(TMP, { recursive: true });
  /* 枚数・ファイル名が変わっても古いPNGが残らないように消す（過去分は git にある） */
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.png')) fs.unlinkSync(path.join(OUT, f));
  const fb = await puppeteer.launch({ executablePath: CHROME, headless: true,
    args: [`--user-data-dir=${path.join(TMP, 'pf-frame')}`, '--no-first-run', '--force-color-profile=srgb'] });
  let n = 0;
  for (const sc of SCENES) {
    const b64 = await appShot(sc.id);
    const out = path.join(OUT, String(++n).padStart(2, '0') + '_' + sc.id + '.png');
    await frameShot(fb, sc, b64, out);
    console.log('saved', path.basename(out));
  }
  await fb.close();
})();
