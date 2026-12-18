// Fun Modes: offline battles against the computer with random rosters.
//  16v16:        every starting square is filled: 16 random Jedi vs 16 random Sith.
//  Royal Rumble: each side starts with one random fighter. At the start of every new round one more random
//                fighter enters for the side with fewer characters standing (random side if even).
// Fun-mode battles run with LOBBY.mode = 'fun', which the AI treats like VS Computer (see aiOn in js/ai.js).
// Team 0 is always the Light Side and starts in the bottom rows; team 1 is the Dark Side, top rows.
let FUN = null;   // {mode:'16'|'rr', pool:[[Light roster indices still to enter], [Dark ones]]} while a fun battle runs
const FUN_BAN = ['Darth Traya'];   // her floating lightsabers need free squares around her
const funPool = f => shuf(R.map((r, i) => i).filter(i => !FUN_BAN.includes(R[i].n) && (!f || f(R[i]))));
const funTeam = r => r.s == 'D' ? 1 : 0;

function funOpen(){ LOBBY.mode = 'fun'; FUN = null; AI = null; render() }

function funStart(mode, me){
  if (AI && AI.timer) clearTimeout(AI.timer);
  prng = Math.random; AI_ME = me;
  if (mode == '16') {
    P = [funPool(r => r.s == 'L' && r.t.includes('Jedi')).slice(0, 16), funPool(r => r.s == 'D' && r.t.includes('Sith')).slice(0, 16)];
    FUN = {mode};
  } else {
    P = [[funPool(r => r.s == 'L')[0]], [funPool(r => r.s == 'D')[0]]];
    FUN = {mode, pool:[0, 1].map(t => funPool(r => funTeam(r) == t && !P[t].includes(R.indexOf(r))))};
  }
  AI = {side:1 - me, timer:null, acting:0, busy:0, plan:null, tgt:null, steps:0};
  start();
  log(mode == '16' ? '⚔ 16v16: every starting square is filled!' : '📣 Royal Rumble: a new fighter enters every round!');
  render();
}

// a free square in team t's starting rows, or the nearest free square to them
function funCell(t){
  const rows = t ? [0, 1] : [6, 7], a = [];
  rows.forEach(y => { for (let x = 0; x < 8; x++) if (!occ(x, y)) a.push([x, y]) });
  return a.length ? a[rnd(a.length)] : freeNear(rnd(8), rows[0]);
}

// called at the start of each new round (from nextTurn in js/game.js): one new fighter enters for the side with
// fewer characters still standing (a random side if they are even), drawn from that side's characters
function funRound(){
  if (LOBBY.mode != 'fun' || !FUN || FUN.mode != 'rr' || !G || G.win != null) return;
  const n0 = live(0).filter(u => !u.d.token).length, n1 = live(1).filter(u => !u.d.token).length;
  let t = n0 < n1 ? 0 : n1 < n0 ? 1 : rnd(2);
  if (!FUN.pool[t].length) t = 1 - t;
  if (!FUN.pool[t].length) return;
  const c = funCell(t); if (!c) return;
  const i = FUN.pool[t].pop(), d = R[i];
  G.u.push({d, team:t, x:c[0], y:c[1], home:[c[0], c[1]], hp:d.h, st:{}, used:0, ep:0, id:Math.max(...G.u.map(v => v.id)) + 1});
  P[t].push(i);
  log(`📣 Royal Rumble: ${d.n} enters for the ${t ? 'Dark' : 'Light'} Side!`);
}

function funScreen(){
  const pick = m => `<div class="side-toggle" role="group" aria-label="Your side"><button onclick="funStart('${m}',0)">${m == '16' ? 'Fight for the Jedi' : 'Fight for the Light Side'}</button><button onclick="funStart('${m}',1)">${m == '16' ? 'Fight for the Sith' : 'Fight for the Dark Side'}</button></div>`;
  $('#app').innerHTML = `<div class="selection-header"><button onclick="LOBBY.mode='menu';render()">← Back to menu</button><div><div class="panel-eyebrow">FUN MODES</div><h2>Fun Modes</h2><p>Offline battles against the computer with random characters. Pick your side and the game does the rest.</p></div></div>
    <section class="menu-grid fun-grid">
      <div class="menu-panel online-panel">
        <div class="panel-icon">16</div><div class="panel-eyebrow">ALL-OUT WAR</div>
        <h3>16v16</h3><p>Every starting square is filled: 16 random Jedi against 16 random Sith. Darth Traya sits this one out.</p>
        ${pick('16')}
      </div>
      <div class="menu-panel local-panel">
        <div class="panel-icon">📣</div><div class="panel-eyebrow">LAST SIDE STANDING</div>
        <h3>Royal Rumble</h3><p>Each side starts with one random fighter. At the start of every new round, one new random fighter joins whichever side has fewer characters left standing (a random side if it's even). Lose everyone on the board and you lose.</p>
        ${pick('rr')}
      </div>
    </section>`;
}
