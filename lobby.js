const SB_URL = "https://omistbhflexcokhzbdbk.supabase.co";
const SB_KEY = "sb_publishable_J-NHqaCPN485z6doe4CdxQ_V9ln6RvH";

const sbClient = (window.supabase && SB_URL.startsWith("http"))
  ? window.supabase.createClient(SB_URL, SB_KEY)
  : null;

function goFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement) {
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  }
}

const SKINS_DB = [
  { id: "akr_def", w: "AKR", name: "AKR | Standard", rar: "rare", price: 10, c1: "#334155", c2: "#7c3f1d" },
  { id: "akr_th", w: "AKR", name: "AKR | Treasure Hunter", rar: "arc", price: 450, c1: "#1e1b08", c2: "#ffd60a" },
  { id: "akr_drag", w: "AKR", name: "AKR | Dragon", rar: "leg", price: 180, c1: "#7f1d1d", c2: "#f97316" },
  { id: "m4_def", w: "M4A1-S", name: "M4A1-S | Standard", rar: "rare", price: 10, c1: "#1e293b", c2: "#475569" },
  { id: "m4_bub", w: "M4A1-S", name: "M4A1-S | Bubblegum", rar: "epic", price: 95, c1: "#4a044e", c2: "#f472b6" },
  { id: "awm_def", w: "AWM", name: "AWM | Standard", rar: "rare", price: 15, c1: "#2d4a22", c2: "#1e293b" },
  { id: "awm_gen", w: "AWM", name: "AWM | Genesis", rar: "arc", price: 520, c1: "#090d16", c2: "#00f5d4" },
  { id: "g22_def", w: "G22", name: "G22 | Standard", rar: "rare", price: 5, c1: "#111111", c2: "#334155" },
  { id: "g22_nest", w: "G22", name: "G22 | Nest", rar: "epic", price: 65, c1: "#1e1b4b", c2: "#818cf8" },
  { id: "kar_def", w: "Karambit", name: "Karambit | Scratch", rar: "leg", price: 220, c1: "#1e293b", c2: "#94a3b8" },
  { id: "kar_gold", w: "Karambit", name: "Karambit | Gold", rar: "arc", price: 850, c1: "#78350f", c2: "#ffd60a" }
];

const CASES_DB = [
  { id: "origin", name: "Origin Case 📦", price: 100, pool: ["akr_drag", "akr_th", "m4_bub", "g22_nest", "kar_gold"] },
  { id: "furious", name: "Furious Case 🔥", price: 120, pool: ["m4_bub", "awm_gen", "g22_nest", "kar_def", "kar_gold"] }
];

function makeCustomId() {
  return String(Math.floor(10000000 + Math.random() * 90000000));
}

let state = {
  customId: makeCustomId(),
  nick: "Player_" + Math.floor(100 + Math.random() * 899),
  gold: 500,
  inv: ["akr_def", "m4_def", "awm_def", "g22_def", "kar_def"],
  eq: { "AKR": "akr_def", "M4A1-S": "m4_def", "AWM": "awm_def", "G22": "g22_def", "Karambit": "kar_def" },
  clan: null
};

try {
  const saved = JSON.parse(localStorage.getItem("so2_state") || "null");
  if (saved) state = Object.assign(state, saved);
  if (!state.customId) state.customId = makeCustomId();
} catch (e) {}

function saveState() {
  try { localStorage.setItem("so2_state", JSON.stringify(state)); } catch (e) {}
}
saveState();

function copyCustomId() {
  if (navigator.clipboard) navigator.clipboard.writeText(state.customId).catch(() => {});
  alert("Ваш игровой ID скопирован: " + state.customId);
}

function changeNick() {
  const n = prompt("Введите ваш игровой никнейм:", state.nick);
  if (n && n.trim()) {
    state.nick = n.trim().slice(0, 16);
    saveState();
    openTab("play");
  }
}

async function openTab(tab) {
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("act"));
  document.getElementById("nb_" + tab).classList.add("act");
  document.getElementById("goldTxt").innerText = state.gold + " G";
  document.getElementById("playerNick").innerHTML = state.nick + ' <span onclick="changeNick()" style="font-size:11px;opacity:.7;cursor:pointer">✏️</span>';
  document.getElementById("clanBadge").innerText = state.clan ? ("[" + state.clan + "]") : "";
  document.getElementById("customIdBox").innerText = "ID: " + state.customId + " 📋";
  const body = document.getElementById("lobbyBody");

  if (tab === "play") {
    body.innerHTML =
      '<div style="text-align:center;margin:auto 0;display:flex;flex-direction:column;gap:12px">' +
        '<h2 style="color:#ffd60a">SANDSTONE • 3D БОЙ</h2>' +
        '<p style="font-size:12px;opacity:.8">Ваш ID: <b>' + state.customId + '</b> • ' + (sbClient ? '🟢 Онлайн-сеть подключена' : '🟡 Офлайн-режим с ботами') + '</p>' +
        '<button class="btn ct" onclick="startGame(\'CT\', true)">🌐 Сетевой бой: Спецназ (CT)</button>' +
        '<button class="btn t" onclick="startGame(\'T\', true)">🌐 Сетевой бой: Террористы (T)</button>' +
        '<button class="btn" onclick="startGame(\'CT\', false)" style="background:#1e293b;color:#fff;border-color:#475569;font-size:13px">🤖 Тренировка только с ботами</button>' +
      '</div>';
  } else if (tab === "inv") {
    body.innerHTML = '<h3 style="color:#00f5d4">🎒 МОЙ ИНВЕНТАРЬ (' + state.inv.length + ')</h3>' +
      state.inv.map((sid, idx) => {
        const s = SKINS_DB.find(x => x.id === sid) || SKINS_DB[0];
        const isEq = state.eq[s.w] === s.id;
        return '<div class="card rar-' + s.rar + '">' +
          '<div><b>' + s.name + '</b><div style="font-size:11px;opacity:.7">Оружие: ' + s.w + ' • ' + s.price + ' G</div></div>' +
          '<div style="display:flex;gap:6px">' +
            '<button onclick="equipSkin(\'' + s.w + '\',\'' + s.id + '\')" style="padding:6px 10px;border-radius:8px;border:1px solid #00f5d4;background:' + (isEq ? '#00f5d4' : '#0f172a') + ';color:' + (isEq ? '#000' : '#00f5d4') + ';font-weight:bold;font-size:11px">' + (isEq ? '✓ Надет' : 'Надеть') + '</button>' +
            (!s.id.endsWith("_def") ? '<button onclick="sellSkin(' + idx + ')" style="padding:6px 8px;border-radius:8px;border:1px solid #ff2a5f;background:#0f172a;color:#ff2a5f;font-size:11px">На рынок</button>' : '') +
          '</div></div>';
      }).join("");
  } else if (tab === "cases") {
    body.innerHTML = '<h3 style="color:#ffd60a">📦 МАГАЗИН КЕЙСОВ</h3>' +
      CASES_DB.map(cs =>
        '<div class="card">' +
          '<div><b style="font-size:16px">' + cs.name + '</b><div style="font-size:12px;opacity:.8">Шанс на Arcane и Karambit Gold!</div></div>' +
          '<button onclick="buyCase(\'' + cs.id + '\')" style="padding:10px 14px;border-radius:10px;border:none;background:#ffd60a;color:#000;font-weight:900">' + cs.price + ' G</button>' +
        '</div>'
      ).join("");
  } else if (tab === "market") {
    body.innerHTML = '<h3 style="color:#00bbf9">⚖️ ОБЩИЙ РЫНОК ИГРОКОВ</h3><div style="opacity:.7">Загрузка лотов...</div>';
    let lots = [];
    if (sbClient) {
      const { data } = await sbClient.from("so2_market").select("*").order("created_at", { ascending: false });
      if (data) lots = data;
    }
    const defaultLots = SKINS_DB.filter(s => !s.id.endsWith("_def")).map(s => ({ id: "sys_" + s.id, seller: "Магазин", weapon: s.w, skin: s.id, price: s.price }));
    const allLots = lots.concat(defaultLots);
    body.innerHTML = '<h3 style="color:#00bbf9">⚖️ ОБЩИЙ РЫНОК ИГРОКОВ</h3>' +
      allLots.map(l => {
        const s = SKINS_DB.find(x => x.id === l.skin) || SKINS_DB[0];
        return '<div class="card rar-' + s.rar + '">' +
          '<div><b>' + s.name + '</b><div style="font-size:11px;opacity:.7">Продавец: ' + l.seller + '</div></div>' +
          '<button onclick="buyMarketLot(\'' + l.id + '\',\'' + s.id + '\',' + l.price + ')" style="padding:8px 12px;border-radius:8px;border:none;background:#70e000;color:#000;font-weight:900">' + l.price + ' G</button>' +
        '</div>';
      }).join("");
  } else if (tab === "clans") {
    body.innerHTML = '<h3 style="color:#ff9e00">🛡️ КЛАНЫ</h3><div style="opacity:.7">Загрузка кланов...</div>';
    let clans = [];
    if (sbClient) {
      const { data } = await sbClient.from("so2_clans").select("*").order("members", { ascending: false });
      if (data) clans = data;
    }
    const myClanBlock = state.clan
      ? '<div class="card" style="border-color:#00f5d4"><div><b>Вы в клане [' + state.clan + ']</b><div style="font-size:12px;opacity:.8">Бонус за победу в матче +20 G</div></div><button onclick="state.clan=null;saveState();openTab(\'clans\')" style="padding:6px 10px;border-radius:8px;background:#ff2a5f;color:#fff;border:none;font-weight:bold">Выйти</button></div>'
      : '<button class="btn" onclick="createClan()" style="padding:10px;font-size:13px">➕ Создать клан (200 G)</button>';
    body.innerHTML = '<h3 style="color:#ff9e00">🛡️ ПОИСК КЛАНОВ</h3>' + myClanBlock +
      (clans.length ? clans.map(cl =>
        '<div class="card"><div><b>[' + cl.tag + '] ' + cl.name + '</b><div style="font-size:11px;opacity:.7">Лидер: ' + cl.leader + ' • Участников: ' + cl.members + '</div></div>' +
        '<button onclick="state.clan=\'' + cl.tag + '\';saveState();openTab(\'clans\')" style="padding:7px 12px;border-radius:8px;border:1px solid #ffd60a;background:#0f172a;color:#ffd60a;font-weight:bold">Вступить</button></div>'
      ).join("") : '<div style="opacity:.7;text-align:center;padding:20px">Кланов пока нет — создайте первый!</div>');
  }
}

function equipSkin(w, sid) { state.eq[w] = sid; saveState(); openTab("inv"); }

async function sellSkin(idx) {
  const sid = state.inv[idx], s = SKINS_DB.find(x => x.id === sid);
  if (!s) return;
  const priceStr = prompt("За сколько Gold выставить " + s.name + " на рынок?", String(s.price));
  const price = Math.max(5, Math.floor(Number(priceStr) || 0));
  if (!priceStr) return;
  state.inv.splice(idx, 1);
  if (state.eq[s.w] === sid) state.eq[s.w] = SKINS_DB.find(x => x.w === s.w && x.id.endsWith("_def")).id;
  if (sbClient) {
    await sbClient.from("so2_market").insert([{ seller: state.nick + " (ID:" + state.customId + ")", weapon: s.w, skin: s.id, price: price }]);
    alert("✅ Скин выставлен на общий рынок за " + price + " G!");
  } else {
    state.gold += Math.floor(price * 0.8);
    alert("Продано за " + Math.floor(price * 0.8) + " G!");
  }
  saveState(); openTab("inv");
}

function buyCase(cid) {
  const cs = CASES_DB.find(x => x.id === cid);
  if (!cs || state.gold < cs.price) {
    alert("Недостаточно Gold! Выигрывайте раунды в бою.");
    return;
  }
  state.gold -= cs.price;
  const dropId = cs.pool[Math.floor(Math.random() * cs.pool.length)];
  const drop = SKINS_DB.find(x => x.id === dropId);
  state.inv.push(drop.id);
  state.eq[drop.w] = drop.id;
  saveState();
  openTab("cases");
  alert("🎉 ВАМ ВЫПАЛ СКИН:\n" + drop.name + "!");
}

async function buyMarketLot(lotId, sid, price) {
  if (state.gold < price) {
    alert("Не хватает Gold!");
    return;
  }
  state.gold -= price;
  state.inv.push(sid);
  const s = SKINS_DB.find(x => x.id === sid);
  if (s) state.eq[s.w] = sid;
  if (sbClient && !String(lotId).startsWith("sys_")) {
    await sbClient.from("so2_market").delete().eq("id", lotId);
  }
  saveState();
  openTab("market");
  alert("✅ Скин куплен и надет!");
}

async function createClan() {
  if (state.gold < 200) {
    alert("Нужно 200 G для создания клана!");
    return;
  }
  const tag = prompt("Введите тег клана (до 5 букв):", "PRO");
  if (!tag || !tag.trim()) return;
  const name = prompt("Название клана:", "Pro Team");
  if (!name || !name.trim()) return;
  state.gold -= 200;
  const cleanTag = tag.trim().toUpperCase().slice(0, 5);
  if (sbClient) {
    await sbClient.from("so2_clans").insert([{
      tag: cleanTag,
      name: name.trim().slice(0, 20),
      leader: state.nick + " (" + state.customId + ")",
      members: 1
    }]);
  }
  state.clan = cleanTag;
  saveState();
  openTab("clans");
}

openTab("play");

