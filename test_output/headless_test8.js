/* 点棒いらず ヘッドレス検証 その8: 1タップ=ツモ/2タップ=調整・試合中の親ロック・名前の省略・場の合計チェック */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('./_jsdom');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

let pass = 0, fail = 0;
function t(name, cond) { if (cond) { pass++; console.log('  OK  ' + name); } else { fail++; console.log('  NG  ' + name); } }
const tick = (ms = 30) => new Promise(r => setTimeout(r, ms));

let w, d;
function boot(seed = {}) {
  w = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/',
    beforeParse(window) { for (const [k, v] of Object.entries({ mahjong_tutorial_shown: '2', ...seed })) if (v !== null) window.localStorage.setItem(k, v); },
  }).window;
  d = w.document;
}
const live = o => ({ mahjong_live_state: JSON.stringify({ scores: { east: 25000, south: 25000, west: 25000, north: 25000 }, dealerId: 'east', kiichaId: 'east', kyoku: 0, honbaGame: 0, kyotaku: 0, riichiIds: [], ...o }) });
const $ = id => d.getElementById(id);
const shown = id => $(id).classList.contains('show');
const click = id => $(id).click();
const score = id => parseInt($('score-' + id).textContent.replace(/,/g, ''), 10);
const down = (id, x = 0) => d.querySelector(`[data-player-id="${id}"]`).dispatchEvent(new w.MouseEvent('mousedown', { button: 0, clientX: x, clientY: 0, bubbles: true, cancelable: true }));
const up = (x = 0) => w.dispatchEvent(new w.MouseEvent('mouseup', { clientX: x, clientY: 0, bubbles: true }));
const tap = id => { down(id); up(); };
const dtap = id => { tap(id); tap(id); };
const dealer = () => d.querySelector('.dealer-indicator.is-dealer').dataset.dealerFor;
const kicha = () => d.querySelector('.di-kicha.show').closest('.dealer-indicator').dataset.dealerFor;
const tapWind = id => d.querySelector(`[data-dealer-for="${id}"]`).click();
const locked = () => { const b = dealer(); tapWind(b === 'south' ? 'west' : 'south'); return dealer() === b; };
async function adjust(id, sign, val) { dtap(id); click(sign > 0 ? 'adjPlusBtn' : 'adjMinusBtn'); d.querySelector(`.adj-pre[data-val="${val}"]`).click(); click('adjConfirmBtn'); await tick(); }

(async () => {

console.log('--- 1タップ=ツモ / 2タップ=点数調整 ---');
boot();
tap('south');
t('タップ直後はまだ何も開かない', !shown('modal') && !shown('adjustModal'));
await tick(320);
t('1タップでツモ画面が開く', shown('modal') && $('transferInfo').textContent.includes('プレイヤー2') && $('transferInfo').textContent.includes('ツモ'));
t('1タップで調整画面は開かない', !shown('adjustModal'));
{ /* ツモ（子）の点数表はロンと同じ幅にするため、子と親の払いを2行に分ける */
  const mg = [...d.querySelectorAll('#tsumoScoreRail .score-chip')].find(c => c.textContent.includes('満貫'));
  const rows = mg ? [...mg.querySelectorAll('.score-chip-val.pair span')].map(s => s.textContent) : [];
  t('ツモの点数表: 子と親を2行で表示', rows.length === 2 && rows[0] === '子2,000' && rows[1] === '親4,000');
  t('ツモの点数表: 「/」でつないだ1行表示はしない', !/\d\/\d/.test($('tsumoScoreRail').textContent));
}
click('cancelBtn');
t('開いた直後のタップはボタンに効かない', shown('modal'));
await tick(260);
click('cancelBtn');
t('少し待てばキャンセルできる', !shown('modal'));
dtap('west');
t('2タップですぐ調整画面が開く', shown('adjustModal') && $('adjLabel').textContent.includes('プレイヤー3'));
await tick(320);
t('2タップの後からツモ画面が重ならない', !shown('modal'));
click('adjCancelBtn');
tap('east'); await tick(180); down('east'); await tick(150); up();
t('2回目は指が触れた時刻で判定（ゆっくり離しても2タップ）', shown('adjustModal'));
click('adjCancelBtn');
tap('east'); tap('west'); await tick(320);
t('別の人を続けてタップ→2タップ扱いにせず、後の人のツモ', shown('modal') && !shown('adjustModal') && $('transferInfo').textContent.includes('プレイヤー3'));
await tick(260); click('cancelBtn');
tap('west'); down('west'); up(100); await tick(320);
t('タップ直後のスワイプ→点数移動だけが開く', shown('modal') && $('transferInfo').textContent.includes('→'));
click('cancelBtn');
tap('east'); click('riichiBtn'); await tick(320);
t('待っている間に別の画面を開いたらツモを重ねない', shown('riichiModal') && !shown('modal'));
t('タップだけでは点数は動かない', ['east', 'south', 'west', 'north'].every(i => score(i) === 25000));

console.log('--- 操作変更のお知らせ ---');
boot({ mahjong_tutorial_shown: '1' }); await tick(560);
t('旧操作を知っている人に案内が出る', shown('coachOverlay') && $('coachTitle').textContent === '操作が変わりました');
t('案内は2ステップ', d.querySelectorAll('.coach-dot').length === 2);
click('coachNextBtn'); click('coachNextBtn');
t('見終えたら次回は出ない', !shown('coachOverlay') && w.localStorage.getItem('mahjong_tutorial_shown') === '2');
click('helpBtn'); click('helpDemoBtn');
t('ヘルプの操作デモは通常の3ステップ', d.querySelectorAll('.coach-dot').length === 3);
boot(); await tick(560);
t('新操作を案内済みの人には出ない', !shown('coachOverlay'));

console.log('--- 試合中の親ロック ---');
boot();
tapWind('south');
t('開始前は親と起家を変えられる', dealer() === 'south' && kicha() === 'south' && !d.body.classList.contains('in-match'));
for (const [name, st] of [
  ['東2局', { kyoku: 1, dealerId: 'south' }], ['1本場', { honbaGame: 1 }],
  ['立直1回だけ', { scores: { east: 24000, south: 25000, west: 25000, north: 25000 }, kyotaku: 1, riichiIds: ['east'] }],
  ['供託だけ', { kyotaku: 1 }], ['点数が動いた', { scores: { east: 26000, south: 24000, west: 25000, north: 25000 } }],
]) { boot(live(st)); t(`開き直し後もロック: ${name}`, locked() && d.body.classList.contains('in-match')); }
t('変えられない理由を表示', $('toast').textContent.includes('試合中は親を変えられません'));
boot();
click('riichiBtn'); d.querySelector('#riichiPlayerList .pick-btn').click();
t('立直した瞬間にロック', locked());
click('undoBtn');
t('「戻る」で開始時点に戻すと解除', !d.body.classList.contains('in-match') && !locked());
boot();
tapWind('west'); click('ryuukyokuBtn'); click('ryuConfirmBtn');
t('流局の親流れは自動で動く（west→north）', dealer() === 'north' && locked());
click('centerInfo'); d.querySelector('.ie-btn[data-ie="kyoku"][data-d="1"]').click(); click('ieCloseBtn');
t('中央パネルの局修正は試合中も使える', $('ciKyoku').textContent === '東3局' && dealer() === 'east');
click('resetBtn'); await tick(); click('confirmYesBtn'); await tick();
t('リセットで解除', !d.body.classList.contains('in-match') && kicha() === 'east' && !locked());
click('undoBtn');
t('リセットの取り消しで起家も戻る', kicha() === 'west' && d.body.classList.contains('in-match'));
boot({ mahjong_rule_mode: 'sanma' });
tapWind('north');
t('三麻: 開始前は変えられる', dealer() === 'north' && !d.body.classList.contains('in-match'));
click('riichiBtn'); d.querySelector('#riichiPlayerList .pick-btn').click(); tapWind('south');
t('三麻: 試合中はロック', dealer() === 'north');

console.log('--- 試合中の席替えロック ---');
function dragSeat(from, to) {
  const rows = [...d.querySelectorAll('.name-row')];
  rows.forEach((r, i) => { r.getBoundingClientRect = () => ({ top: i * 50, bottom: i * 50 + 49 }); });
  const y = rows.findIndex(r => r.dataset.nameId === to) * 50 + 20;
  const grip = d.querySelector(`.name-row[data-name-id="${from}"] .name-grip`);
  for (const type of ['pointerdown', 'pointermove', 'pointerup']) grip.dispatchEvent(new w.MouseEvent(type, { button: 0, clientY: y, bubbles: true, cancelable: true }));
}
boot(); $('cardname-east').click(); dragSeat('east', 'south');
t('開始前は席を入れ替えられる', $('cardname-east').textContent === 'プレイヤー2');
boot(live({ honbaGame: 1 })); $('cardname-east').click(); dragSeat('east', 'south');
t('試合中は席を入れ替えられない', $('cardname-east').textContent === 'プレイヤー1' && $('toast').textContent.includes('席'));
t('名前画面に理由を表示', $('nameHint').textContent.includes('試合中'));
$('name-east').value = 'たろう'; $('name-east').dispatchEvent(new w.Event('input'));
t('試合中も名前の打ち直しはできる', $('cardname-east').textContent === 'たろう');

console.log('--- 名前の長さ ---');
t('入力は7文字まで', ['east', 'south', 'west', 'north'].every(i => $('name-' + i).maxLength === 7));
boot({ mahjong_player_names: JSON.stringify({ east: 'あいうえおかきく' }) });
t('保存済みの8文字の名前は削らない', $('name-east').value === 'あいうえおかきく' && $('cardname-east').textContent === 'あいうえおかきく');
t('省略表示用の要素に入っている', $('cardname-east').querySelector('.pn-text').textContent === 'あいうえおかきく');

console.log('--- 場の合計チェック ---');
boot();
t('ずれていなければ警告なし', !shown('ciWarn'));
dtap('east');
t('調整画面に場の合計を表示', $('adjTotalNote').textContent.includes('100,000点') && !$('adjTotalNote').classList.contains('off'));
click('adjMinusBtn'); d.querySelector('.adj-pre[data-val="1000"]').click();
t('入力中にずれを赤字で表示', $('adjTotalNote').textContent.includes('99,000点（1,000点 不足）') && $('adjTotalNote').classList.contains('off'));
click('adjPlusBtn');
t('加算に切り替えると超過表示', $('adjTotalNote').textContent.includes('1,000点 超過'));
click('adjBS'); click('adjBS');
t('消すと警告も消える', !$('adjTotalNote').classList.contains('off'));
click('adjCancelBtn');
await adjust('east', -1, 1000);
t('ずれる調整は確認が出て、まだ動かない', shown('confirmModal') && $('confirmMsg').textContent.includes('1,000点 足りなく') && score('east') === 25000);
click('confirmNoBtn'); await tick();
t('戻るを選ぶと適用されず入力に戻る', score('east') === 25000 && shown('adjustModal') && $('adjDisplay').textContent === '1,000');
click('adjConfirmBtn'); await tick(); click('confirmYesBtn'); await tick();
t('このまま適用を選ぶと適用（禁止しない）', score('east') === 24000 && !shown('adjustModal'));
t('中央に警告が出続ける', shown('ciWarn') && $('ciWarn').textContent === '合計 −1,000');
click('centerInfo');
t('中央パネルの修正画面にもずれを表示', $('ieTotalNote').textContent.includes('1,000点 足りません'));
click('ieCloseBtn');
click('endBtn'); await tick();
t('試合終了: ずれた額と直し方を案内', shown('confirmModal') && !shown('gameEndModal') && $('confirmMsg').textContent.includes('1,000点を加算'));
click('confirmYesBtn'); await tick();
t('案内から点数ログを開ける', shown('histModal') && $('panelTransfer').classList.contains('active'));
click('histClose');
await adjust('south', 1, 1000);
t('ずれを直す調整は確認なしで適用', score('south') === 26000 && !shown('confirmModal') && !shown('adjustModal'));
t('直ると警告が消える', !shown('ciWarn'));
click('endBtn'); await tick();
t('直れば集計できる', shown('gameEndModal'));
boot(live({ scores: { east: 24000, south: 25000, west: 25000, north: 25000 }, kyotaku: 1, riichiIds: ['east'] }));
t('供託は合計に含める（立直で警告を出さない）', !shown('ciWarn'));
boot(live({ scores: { east: 24000, south: 25000, west: 25000, north: 25000 } }));
t('ずれたまま開き直しても警告が出る', shown('ciWarn'));
click('undoBtn'); click('endBtn'); await tick(); click('confirmNoBtn'); await tick();
t('案内を閉じるだけもできる', !shown('confirmModal') && !shown('histModal'));
dtap('east'); click('adjConfirmBtn'); await tick();
t('0点では適用も確認も出ない', !shown('confirmModal') && shown('adjustModal') && $('toast').textContent.includes('1点以上'));
boot({ mahjong_rule_mode: 'sanma' });
dtap('east');
t('三麻の合計は105,000点', $('adjTotalNote').textContent.includes('105,000点') && !shown('ciWarn'));

console.log('');
console.log('RESULT: pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
})();
