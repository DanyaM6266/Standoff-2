// ==========================================
// 1. SUPABASE, ПОЛНЫЙ ЭКРАН И КАСТОМНЫЙ ID
// ==========================================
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
// ==========================================
// 2. ЛОББИ: ИНВЕНТАРЬ, КЕЙСЫ, РЫНОК И КЛАНЫ
// ==========================================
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
  if (!cs || state.gold < cs.price) { alert("Недостаточно Gold! Выигрывайте раунды в бою."); return; }
  state.gold -= cs.price;
  const dropId = cs.pool[Math.floor(Math.random() * cs.pool.length)];
  const drop = SKINS_DB.find(x => x.id === dropId);
  state.inv.push(drop.id); state.eq[drop.w] = drop.id; saveState(); openTab("cases");
  alert("🎉 ВАМ ВЫПАЛ СКИН:\n" + drop.name + "!");
}

async function buyMarketLot(lotId, sid, price) {
  if (state.gold < price) { alert("Не хватает Gold!"); return; }
  state.gold -= price; state.inv.push(sid);
  const s = SKINS_DB.find(x => x.id === sid);
  if (s) state.eq[s.w] = sid;
  if (sbClient && !String(lotId).startsWith("sys_")) {
    await sbClient.from("so2_market").delete().eq("id", lotId);
  }
  saveState(); openTab("market");
  alert("✅ Скин куплен и надет!");
}

async function createClan() {
  if (state.gold < 200) { alert("Нужно 200 G для создания клана!"); return; }
  const tag = prompt("Введите тег клана (до 5 букв):", "PRO");
  if (!tag || !tag.trim()) return;
  const name = prompt("Название клана:", "Pro Team");
  if (!name || !name.trim()) return;
  state.gold -= 200;
  const cleanTag = tag.trim().toUpperCase().slice(0, 5);
  if (sbClient) {
    await sbClient.from("so2_clans").insert([{ tag: cleanTag, name: name.trim().slice(0, 20), leader: state.nick + " (" + state.customId + ")", members: 1 }]);
  }
  state.clan = cleanTag; saveState(); openTab("clans");
}
openTab("play");
// ==========================================
// 3. 3D-ДВИЖОК, КАРТА И ДЕТАЛИЗИРОВАННОЕ ОРУЖИЕ
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 25, 95);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.9));
const dir = new THREE.DirectionalLight(0xfff5e4, 0.9);
dir.position.set(25, 45, 20); dir.castShadow = true; scene.add(dir);

function makeTex(c1, c2, pattern) {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 128, 128); ctx.fillStyle = c2;
  if (pattern === "grid") {
    ctx.fillRect(0, 0, 128, 4); ctx.fillRect(0, 0, 4, 128);
    ctx.fillRect(0, 64, 128, 3); ctx.fillRect(64, 0, 3, 128);
  } else if (pattern === "crate") {
    ctx.strokeStyle = c2; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 120, 120);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(128, 128); ctx.stroke();
  } else {
    for (let i = 0; i < 18; i++) ctx.fillRect((i * 37) % 110, (i * 53) % 110, 24, 14);
  }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const floorTex = makeTex("#9c8c74", "#7d6e58", "grid"); floorTex.repeat.set(24, 24);
const wallTex = makeTex("#c2a878", "#9e8356", "grid");
const crateTex = makeTex("#8d5b2c", "#5c3816", "crate");

const colliders = [];
function addBox(x, y, z, w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}

const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
const crateMat = new THREE.MeshLambertMaterial({ map: crateTex });
addBox(0, 3, -40, 80, 6, 2, wallMat); addBox(0, 3, 40, 80, 6, 2, wallMat);
addBox(-40, 3, 0, 2, 6, 80, wallMat); addBox(40, 3, 0, 2, 6, 80, wallMat);
addBox(-14, 2.5, -10, 10, 5, 14, wallMat); addBox(14, 2.5, 10, 10, 5, 14, wallMat);
addBox(0, 2, 0, 6, 4, 6, wallMat);
addBox(-24, 1.2, -22, 3, 2.4, 3, crateMat); addBox(24, 1.2, 22, 3, 2.4, 3, crateMat);
addBox(-6, 1.1, 16, 2.5, 2.2, 2.5, crateMat); addBox(6, 1.1, -16, 2.5, 2.2, 2.5, crateMat);

const siteA = new THREE.Vector3(-26, 0.1, -24), siteB = new THREE.Vector3(26, 0.1, 24);
[siteA, siteB].forEach((pos, i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.2, 24), new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff2a5f : 0xff9e00, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(pos); scene.add(m);
});

const c4Mesh = new THREE.Group();
c4Mesh.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.3), new THREE.MeshLambertMaterial({ color: 0x334155 })));
const c4Led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
c4Led.position.set(0, 0.09, 0); c4Mesh.add(c4Led); c4Mesh.visible = false; scene.add(c4Mesh);

const weaponHolder = new THREE.Group();
camera.add(weaponHolder); scene.add(camera);

function buildWeaponModel(type) {
  const g = new THREE.Group();
  const eqSkinId = state.eq[type];
  const sk = SKINS_DB.find(x => x.id === eqSkinId) || SKINS_DB[0];
  const skinMat = new THREE.MeshStandardMaterial({ map: makeTex(sk.c1, sk.c2, "camo"), metalness: 0.55, roughness: 0.3 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });

  if (type === "AKR") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.45), skinMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), metal);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.38);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.25), skinMat);
    stock.position.set(0, -0.03, 0.32);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.09), metal);
    mag.position.set(0, -0.14, -0.06); mag.rotation.x = 0.28;
    g.add(body, barrel, stock, mag);
  } else if (type === "M4A1-S") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.44), skinMat);
    const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), metal);
    silencer.rotation.x = Math.PI / 2; silencer.position.set(0, 0.015, -0.42);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.08), metal);
    mag.position.set(0, -0.13, -0.05); mag.rotation.x = 0.15;
    const holo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.09), metal);
    holo.position.set(0, 0.085, 0.02);
    g.add(body, silencer, mag, holo);
  } else if (type === "AWM") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.65), skinMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.55, 8), metal);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.55);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.32, 12), metal);
    scopeTube.rotation.x = Math.PI / 2; scopeTube.position.set(0, 0.11, -0.05);
    g.add(body, barrel, scopeTube);
  } else if (type === "G22") {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.24), skinMat);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.065), metal);
    grip.position.set(0, -0.08, 0.06); grip.rotation.x = -0.2;
    g.add(slide, grip);
  } else {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), metal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), metal);
    ring.position.set(0, 0, 0.09);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 4), skinMat);
    blade.rotation.x = -Math.PI / 2.4; blade.position.set(0, -0.03, -0.13);
    g.add(handle, ring, blade);
  }
  g.position.set(0.28, -0.24, -0.45);
  return g;
}
// ==========================================
// 4. СЕТЕВАЯ ИГРА, ЧАТ С БОТАМИ, C4 И БОЙ
// ==========================================
let netChannel = null, onlineMode = false, remotePlayers = {};

function initNetwork() {
  if (!sbClient || !onlineMode) return;
  if (netChannel) sbClient.removeChannel(netChannel);
  netChannel = sbClient.channel("so2-room-main", { config: { broadcast: { self: false } } });

  netChannel
    .on("broadcast", { event: "pos" }, ({ payload }) => {
      if (!payload || payload.id === state.customId) return;
      let rp = remotePlayers[payload.id];
      if (!rp) {
        const mesh = createBotMesh(payload.team);
        rp = remotePlayers[payload.id] = { id: payload.id, nick: payload.nick, team: payload.team, mesh, hp: 100 };
        addChatMessage("Сеть", "SYS", payload.nick + " (ID:" + payload.id + ") вошёл в бой!");
      }
      rp.team = payload.team;
      rp.hp = payload.hp;
      rp.mesh.visible = payload.hp > 0;
      rp.mesh.position.set(payload.x, payload.y - 1.7, payload.z);
      rp.mesh.rotation.y = payload.yaw;
      document.getElementById("onlineBadge").innerText = "🌐 " + (Object.keys(remotePlayers).length + 1);
    })
    .on("broadcast", { event: "hit" }, ({ payload }) => {
      if (payload && payload.targetId === state.customId && playerHP > 0) {
        playerHP -= payload.dmg;
        updateHud();
        if (playerHP <= 0) addKillFeed(payload.from + " убил вас!");
      }
    })
    .on("broadcast", { event: "chat" }, ({ payload }) => {
      if (payload && payload.id !== state.customId) {
        addChatMessage(payload.sender, payload.team, payload.text);
      }
    })
    .on("broadcast", { event: "c4" }, ({ payload }) => {
      if (payload && payload.planted && !c4Planted) {
        c4Planted = true; c4Pos.set(payload.x, 0.1, payload.z);
        c4Mesh.position.copy(c4Pos); c4Mesh.visible = true;
        document.getElementById("c4Alert").style.display = "block";
        addKillFeed("💣 Бомба C4 установлена в сети!");
      }
    })
    .subscribe();
}

function addChatMessage(sender, team, text) {
  const box = document.getElementById("chatMsgs");
  const row = document.createElement("div");
  const col = team === "CT" ? "#00bbf9" : (team === "T" ? "#ff9e00" : "#ffd60a");
  row.innerHTML = '<b style="color:' + col + '">' + sender + ':</b> ' + text.replace(/[<>&]/g, "");
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
  if (box.children.length > 25) box.firstChild.remove();
}

function sendChat() {
  const inp = document.getElementById("chatInput");
  const txt = inp.value.trim();
  if (!txt) return;
  inp.value = "";
  const tag = state.clan ? ("[" + state.clan + "] ") : "";
  const senderName = tag + state.nick;
  addChatMessage(senderName, playerTeam, txt);

  if (netChannel && onlineMode) {
    netChannel.send({ type: "broadcast", event: "chat", payload: { id: state.customId, sender: senderName, team: playerTeam, text: txt } });
  }

  setTimeout(() => {
    const aliveBots = bots.filter(b => b.alive);
    if (!aliveBots.length) return;
    const ally = aliveBots.find(b => b.team === playerTeam) || aliveBots[0];
    const enemy = aliveBots.find(b => b.team !== playerTeam) || aliveBots[0];
    const low = txt.toLowerCase();

    if (low.includes("привет") || low.includes("ку") || low.includes("здаров")) {
      addChatMessage(ally.name, ally.team, "Ку! Тащим катку 🔥");
    } else if (low.includes("на а") || low.includes("плент а") || low.includes("го а")) {
      addChatMessage(ally.name, ally.team, "Принял, бегу на точку A!");
      bots.filter(b => b.team === playerTeam && b.alive).forEach(b => { b.targetPos = siteA.clone(); b.nextThink = performance.now() + 8000; });
    } else if (low.includes("на б") || low.includes("на b") || low.includes("го б")) {
      addChatMessage(ally.name, ally.team, "Ок, двигаем на B!");
      bots.filter(b => b.team === playerTeam && b.alive).forEach(b => { b.targetPos = siteB.clone(); b.nextThink = performance.now() + 8000; });
    } else if (low.includes("бомб") || low.includes("c4") || low.includes("с4")) {
      addChatMessage(ally.name, ally.team, c4Planted ? "Вижу бомбу, прикрываю!" : "Держим плент, ставим!");
    } else if (low.includes("скин") || low.includes("нож") || low.includes("авм")) {
      addChatMessage(enemy.name, enemy.team, "Найс скин, ща заберу 😎");
    } else {
      const replies = ["Понял тебя!", "Осторожно, мид простреливают!", "Красава, продолжаем!", "Нужен хелп на пленте!"];
      addChatMessage(ally.name, ally.team, replies[Math.floor(Math.random() * replies.length)]);
    }
  }, 850);
}

const WEAPONS = [
  { name: "AKR", dmg: 34, rate: 110, clip: 30, maxClip: 30, res: 90, auto: true, range: 85, melee: false },
  { name: "M4A1-S", dmg: 29, rate: 95, clip: 25, maxClip: 25, res: 75, auto: true, range: 85, melee: false },
  { name: "AWM", dmg: 115, rate: 1100, clip: 5, maxClip: 5, res: 20, auto: false, range: 130, melee: false, sniper: true },
  { name: "G22", dmg: 22, rate: 180, clip: 20, maxClip: 20, res: 60, auto: false, range: 60, melee: false },
  { name: "Karambit", dmg: 65, rate: 450, clip: 1, maxClip: 1, res: 0, auto: false, range: 2.8, melee: true }
];

let curW = 0, wMesh = null, scoped = false, firing = false, lastShot = 0, reloading = false;
function equip(idx) {
  if (reloading) return;
  curW = idx; if (scoped) toggleScope();
  if (wMesh) weaponHolder.remove(wMesh);
  wMesh = buildWeaponModel(WEAPONS[idx].name); weaponHolder.add(wMesh);
  document.querySelectorAll(".w-btn").forEach((b, i) => b.classList.toggle("act", i === idx));
  updateHud();
}
function toggleScope() {
  if (!WEAPONS[curW].sniper) return;
  scoped = !scoped; camera.fov = scoped ? 24 : 72; camera.updateProjectionMatrix();
  document.getElementById("scope").style.display = scoped ? "block" : "none";
  if (wMesh) wMesh.visible = !scoped;
}
function reloadWeapon() {
  const w = WEAPONS[curW];
  if (w.melee || reloading || w.clip === w.maxClip || w.res <= 0) return;
  reloading = true; document.getElementById("ammoTxt").innerText = "🔄 ПЕРЕЗАРЯДКА...";
  setTimeout(() => {
    const take = Math.min(w.maxClip - w.clip, w.res);
    w.clip += take; w.res -= take; reloading = false; updateHud();
  }, 1100);
}

let ac = null;
function playGunSound(freq, dur, vol) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(freq, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch (e) {}
}

let playerTeam = "CT", playerHP = 100, playerPos = new THREE.Vector3(0, 1.7, 32), playerVelY = 0, onGround = true;
let yaw = 0, pitch = 0, scoreCT = 0, scoreT = 0, roundTime = 90, c4Planted = false, c4Timer = 35, c4Pos = new THREE.Vector3();
let c4Progress = 0, c4Acting = false, gameActive = false, bots = [], tracers = [];

function checkBoxCollision(pos, radius) {
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ && pos.y > b.minY && pos.y - 1.6 < b.maxY) return true;
  }
  return false;
}
function rayHitsWall(origin, dir, maxDist) {
  const ray = new THREE.Ray(origin, dir); let closest = maxDist;
  for (const b of colliders) {
    const hit = ray.intersectBox(new THREE.Box3(new THREE.Vector3(b.minX, b.minY, b.minZ), new THREE.Vector3(b.maxX, b.maxY, b.maxZ)), new THREE.Vector3());
    if (hit) { const d = origin.distanceTo(hit); if (d < closest) closest = d; }
  }
  return closest;
}
function addTracer(p1, p2, col) {
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p1, p2]), new THREE.LineBasicMaterial({ color: col }));
  scene.add(line); tracers.push({ mesh: line, life: 5 });
}
function addKillFeed(text) {
  const kf = document.getElementById("killfeed"), el = document.createElement("div");
  el.style.background = "#0009"; el.style.padding = "3px 8px"; el.style.borderRadius = "5px"; el.innerText = text;
  kf.appendChild(el); setTimeout(() => el.remove(), 3500);
}

function createBotMesh(team) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.45), new THREE.MeshLambertMaterial({ color: team === "CT" ? 0x1d4ed8 : 0xb45309 }));
  body.position.y = 0.65; body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshLambertMaterial({ color: 0xf1c27d }));
  head.position.y = 1.55; head.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: team === "CT" ? 0x00f5d4 : 0xff2a5f }));
  visor.position.set(0, 1.58, -0.14);
  group.add(body, head, visor); scene.add(group);
  return group;
}

function createBot(team, name, spawnPos) {
  const mesh = createBotMesh(team);
  mesh.position.copy(spawnPos);
  return { team, name, mesh, hp: 100, alive: true, targetPos: spawnPos.clone(), nextThink: 0, lastFire: 0 };
}

function startGame(team, isOnline) {
  goFullscreen();
  playerTeam = team; onlineMode = !!isOnline; scoreCT = 0; scoreT = 0;
  document.getElementById("lobby").style.display = "none";
  document.getElementById("hud").style.display = "block";
  document.getElementById("chatMsgs").innerHTML = "";
  addChatMessage("Система", "SYS", "Ваш ID: " + state.customId + ". Пишите ботам в чат: «на А», «на B», «привет»");
  WEAPONS.forEach(w => { w.clip = w.maxClip; });
  equip(0); initNetwork(); startRound();
  if (!gameActive) { gameActive = true; requestAnimationFrame(animate); }
}

function exitToLobby() {
  document.getElementById("hud").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  if (scoped) toggleScope();
  openTab("play");
}

function startRound() {
  bots.forEach(b => scene.remove(b.mesh));
  bots = [];
  c4Planted = false; c4Timer = 35; roundTime = 90; c4Progress = 0; c4Mesh.visible = false;
  document.getElementById("c4Alert").style.display = "none";
  playerHP = 100;
  playerPos.set(playerTeam === "CT" ? -28 : 28, 1.7, playerTeam === "CT" ? 28 : -28);
  yaw = playerTeam === "CT" ? -Math.PI / 4 : (3 * Math.PI) / 4; pitch = 0;

  const ctSpawns = [new THREE.Vector3(-25, 0, 30), new THREE.Vector3(-30, 0, 24), new THREE.Vector3(-22, 0, 25), new THREE.Vector3(-28, 0, 20)];
  const tSpawns = [new THREE.Vector3(25, 0, -30), new THREE.Vector3(30, 0, -24), new THREE.Vector3(22, 0, -25), new THREE.Vector3(28, 0, -20)];
  for (let i = 0; i < 4; i++) {
    if (!(playerTeam === "CT" && i === 0)) bots.push(createBot("CT", "CT_Bot_" + (i + 1), ctSpawns[i]));
    if (!(playerTeam === "T" && i === 0)) bots.push(createBot("T", "T_Bot_" + (i + 1), tSpawns[i]));
  }
  updateHud();
}

function updateHud() {
  document.getElementById("hpTxt").innerText = "❤️ " + Math.max(0, playerHP);
  const w = WEAPONS[curW];
  document.getElementById("ammoTxt").innerText = w.melee ? "🔪 НОЖ" : ("🔫 " + w.clip + " / " + w.res);
  document.getElementById("scCT").innerText = "CT: " + scoreCT;
  document.getElementById("scT").innerText = "T: " + scoreT;
}

function tryPlayerFire(now) {
  const w = WEAPONS[curW];
  if (reloading || now - lastShot < w.rate) return;
  if (!w.melee && w.clip <= 0) { reloadWeapon(); return; }
  lastShot = now;
  if (!w.melee) { w.clip--; updateHud(); }
  playGunSound(w.sniper ? 180 : 320, w.sniper ? 0.25 : 0.1, 0.18);
  if (wMesh) wMesh.position.z = -0.35;
  pitch += w.sniper ? 0.04 : 0.015;

  const origin = camera.getWorldPosition(new THREE.Vector3());
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const wallDist = rayHitsWall(origin, dir, w.range);

  let hitBot = null, isHead = false, bestDist = wallDist;
  for (const b of bots) {
    if (!b.alive || b.team === playerTeam) continue;
    const headCenter = b.mesh.position.clone().add(new THREE.Vector3(0, 1.55, 0));
    const bodyCenter = b.mesh.position.clone().add(new THREE.Vector3(0, 0.75, 0));
    const dHead = origin.distanceTo(headCenter);
    if (dHead < bestDist && new THREE.Ray(origin, dir).distanceSqToPoint(headCenter) < 0.08) {
      bestDist = dHead; hitBot = b; isHead = true;
    } else {
      const dBody = origin.distanceTo(bodyCenter);
      if (dBody < bestDist && new THREE.Ray(origin, dir).distanceSqToPoint(bodyCenter) < 0.25) {
        bestDist = dBody; hitBot = b; isHead = false;
      }
    }
  }

  if (netChannel && onlineMode) {
    for (const id in remotePlayers) {
      const rp = remotePlayers[id];
      if (!rp.mesh.visible || rp.team === playerTeam) continue;
      const center = rp.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0));
      const d = origin.distanceTo(center);
      if (d < bestDist && new THREE.Ray(origin, dir).distanceSqToPoint(center) < 0.3) {
        bestDist = d;
        netChannel.send({ type: "broadcast", event: "hit", payload: { targetId: rp.id, dmg: w.dmg, from: state.nick } });
        addKillFeed("Попадание по " + rp.nick + " (-" + w.dmg + ")");
      }
    }
  }

  const endPt = origin.clone().add(dir.clone().multiplyScalar(bestDist));
  if (!w.melee) addTracer(origin.clone().add(new THREE.Vector3(0, -0.1, 0)), endPt, 0xffd60a);

  if (hitBot) {
    hitBot.hp -= isHead ? w.dmg * 2.5 : w.dmg;
    if (hitBot.hp <= 0) {
      hitBot.alive = false; hitBot.mesh.rotation.x = Math.PI / 2; hitBot.mesh.position.y = 0.2;
      addKillFeed("Вы [" + w.name + (isHead ? " 🎯HS" : "") + "] " + hitBot.name);
      state.gold += 15; saveState();
    }
  }
  if (!w.auto) firing = false;
}

function startC4Action() { c4Acting = true; }
function stopC4Action() { c4Acting = false; c4Progress = 0; }

let joyVec = { x: 0, y: 0 }, joyTouchId = null, lookTouchId = null, lastLook = { x: 0, y: 0 };
const joyZone = document.getElementById("joyZone"), joyStick = document.getElementById("joyStick");

joyZone.addEventListener("touchstart", e => { e.stopPropagation(); joyTouchId = e.changedTouches[0].identifier; });
joyZone.addEventListener("touchmove", e => {
  e.stopPropagation();
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      const r = joyZone.getBoundingClientRect();
      const dx = Math.max(-40, Math.min(40, t.clientX - (r.left + 60)));
      const dy = Math.max(-40, Math.min(40, t.clientY - (r.top + 60)));
      joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
      joyVec.x = dx / 40; joyVec.y = dy / 40;
    }
  }
});
joyZone.addEventListener("touchend", e => {
  for (const t of e.changedTouches) if (t.identifier === joyTouchId) { joyTouchId = null; joyVec = { x: 0, y: 0 }; joyStick.style.transform = "translate(0,0)"; }
});

document.getElementById("c").addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  if (lookTouchId === null) { lookTouchId = t.identifier; lastLook = { x: t.clientX, y: t.clientY }; }
});
document.getElementById("c").addEventListener("touchmove", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      const sens = scoped ? 0.002 : 0.0055;
      yaw -= (t.clientX - lastLook.x) * sens;
      pitch = Math.max(-1.3, Math.min(1.3, pitch - (t.clientY - lastLook.y) * sens));
      lastLook = { x: t.clientX, y: t.clientY };
    }
  }
});
document.getElementById("c").addEventListener("touchend", e => {
  for (const t of e.changedTouches) if (t.identifier === lookTouchId) lookTouchId = null;
});

function jump() { if (onGround) { playerVelY = 7.5; onGround = false; } }

function rewardWin(winTeam) {
  if (winTeam === playerTeam) {
    const bonus = 50 + (state.clan ? 20 : 0);
    state.gold += bonus; saveState();
    addChatMessage("Система", "SYS", "Победа! Начислено +" + bonus + " G");
  }
}

setInterval(() => {
  if (!gameActive || document.getElementById("lobby").style.display !== "none") return;
  if (!c4Planted) {
    roundTime--;
    if (roundTime <= 0) { scoreCT++; rewardWin("CT"); addKillFeed("⏱️ Время вышло! Победа CT"); startRound(); return; }
  } else {
    c4Timer--; c4Led.visible = !c4Led.visible;
    document.getElementById("c4Alert").innerText = "💣 БОМБА C4 УСТАНОВЛЕНА! (" + c4Timer + "с)";
    if (c4Timer <= 0) { scoreT++; rewardWin("T"); playGunSound(90, 0.8, 0.4); addKillFeed("💥 ВЗРЫВ C4! Победа T"); startRound(); return; }
  }
  document.getElementById("timer").innerText = c4Planted ? ("💣 " + c4Timer + "с") : (String(Math.floor(roundTime / 60)).padStart(2, "0") + ":" + String(roundTime % 60).padStart(2, "0"));

  const aliveCT = bots.filter(b => b.team === "CT" && b.alive).length + (playerTeam === "CT" && playerHP > 0 ? 1 : 0);
  const aliveT = bots.filter(b => b.team === "T" && b.alive).length + (playerTeam === "T" && playerHP > 0 ? 1 : 0);
  if (aliveT === 0 && !c4Planted) { scoreCT++; rewardWin("CT"); addKillFeed("🛡️ Все террористы уничтожены!"); startRound(); }
  else if (aliveCT === 0) { scoreT++; rewardWin("T"); addKillFeed("💣 Спецназ уничтожен!"); startRound(); }
}, 1000);

let prevTime = performance.now(), lastNetSend = 0;
function animate(now) {
  requestAnimationFrame(animate);
  if (document.getElementById("lobby").style.display !== "none") return;
  const dt = Math.min(0.05, (now - prevTime) / 1000); prevTime = now;

  if (wMesh && wMesh.position.z < -0.45) wMesh.position.z += dt * 0.8;
  if (firing) tryPlayerFire(now);

  if (playerHP > 0) {
    camera.rotation.order = "YXZ"; camera.rotation.y = yaw; camera.rotation.x = pitch;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3().addScaledVector(forward, -joyVec.y).addScaledVector(right, joyVec.x);
    if (move.length() > 0) move.normalize().multiplyScalar(8.5 * dt);

    const nextX = playerPos.clone(); nextX.x += move.x;
    if (!checkBoxCollision(nextX, 0.5)) playerPos.x = nextX.x;
    const nextZ = playerPos.clone(); nextZ.z += move.z;
    if (!checkBoxCollision(nextZ, 0.5)) playerPos.z = nextZ.z;

    playerVelY -= 18 * dt; playerPos.y += playerVelY * dt;
    if (playerPos.y <= 1.7) { playerPos.y = 1.7; playerVelY = 0; onGround = true; }
    camera.position.copy(playerPos);

    if (netChannel && onlineMode && now - lastNetSend > 80) {
      lastNetSend = now;
      netChannel.send({ type: "broadcast", event: "pos", payload: { id: state.customId, nick: state.nick, team: playerTeam, x: playerPos.x, y: playerPos.y, z: playerPos.z, yaw, hp: playerHP } });
    }
  }

  const c4Btn = document.getElementById("c4Btn");
  const nearSite = playerPos.distanceTo(siteA) < 3.5 || playerPos.distanceTo(siteB) < 3.5;
  if (playerTeam === "T" && !c4Planted && nearSite && playerHP > 0) {
    c4Btn.style.display = "block";
    c4Btn.innerText = c4Acting ? ("💣 ЗАКЛАДКА: " + Math.floor(c4Progress * 33) + "%") : "💣 ЗАЛОЖИТЬ C4";
    if (c4Acting) {
      c4Progress += dt;
      if (c4Progress >= 3) {
        c4Planted = true; c4Acting = false; c4Pos.copy(playerPos); c4Pos.y = 0.1;
        c4Mesh.position.copy(c4Pos); c4Mesh.visible = true;
        document.getElementById("c4Alert").style.display = "block";
        addKillFeed("💣 Вы установили бомбу C4!");
        if (netChannel && onlineMode) netChannel.send({ type: "broadcast", event: "c4", payload: { planted: true, x: c4Pos.x, z: c4Pos.z } });
      }
    }
  } else if (playerTeam === "CT" && c4Planted && playerPos.distanceTo(c4Pos) < 3.5 && playerHP > 0) {
    c4Btn.style.display = "block";
    c4Btn.innerText = c4Acting ? ("🔧 РАЗМИНИРОВАНИЕ: " + Math.floor(c4Progress * 25) + "%") : "🔧 РАЗМИНИРОВАТЬ C4";
    if (c4Acting) {

  
