const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 25, 95);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.9));
const dir = new THREE.DirectionalLight(0xfff5e4, 0.9);
dir.position.set(25, 45, 20);
dir.castShadow = true;
scene.add(dir);

function makeTex(c1, c2, pattern) {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c2;
  if (pattern === "grid") {
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 0, 4, 128);
    ctx.fillRect(0, 64, 128, 3);
    ctx.fillRect(64, 0, 3, 128);
  } else if (pattern === "crate") {
    ctx.strokeStyle = c2;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(128, 128);
    ctx.stroke();
  } else {
    for (let i = 0; i < 18; i++) {
      ctx.fillRect((i * 37) % 110, (i * 53) % 110, 24, 14);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const floorTex = makeTex("#9c8c74", "#7d6e58", "grid");
floorTex.repeat.set(24, 24);
const wallTex = makeTex("#c2a878", "#9e8356", "grid");
const crateTex = makeTex("#8d5b2c", "#5c3816", "crate");

const colliders = new Array();
function addBox(x, y, z, w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2 });
}

const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
const crateMat = new THREE.MeshLambertMaterial({ map: crateTex });
addBox(0, 3, -40, 80, 6, 2, wallMat);
addBox(0, 3, 40, 80, 6, 2, wallMat);
addBox(-40, 3, 0, 2, 6, 80, wallMat);
addBox(40, 3, 0, 2, 6, 80, wallMat);
addBox(-14, 2.5, -10, 10, 5, 14, wallMat);
addBox(14, 2.5, 10, 10, 5, 14, wallMat);
addBox(0, 2, 0, 6, 4, 6, wallMat);
addBox(-24, 1.2, -22, 3, 2.4, 3, crateMat);
addBox(24, 1.2, 22, 3, 2.4, 3, crateMat);
addBox(-6, 1.1, 16, 2.5, 2.2, 2.5, crateMat);
addBox(6, 1.1, -16, 2.5, 2.2, 2.5, crateMat);

const siteA = new THREE.Vector3(-26, 0.1, -24);
const siteB = new THREE.Vector3(26, 0.1, 24);
Array.of(siteA, siteB).forEach((pos, i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.2, 24), new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff2a5f : 0xff9e00, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  m.position.copy(pos);
  scene.add(m);
});

const c4Mesh = new THREE.Group();
c4Mesh.add(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.3), new THREE.MeshLambertMaterial({ color: 0x334155 })));
const c4Led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
c4Led.position.set(0, 0.09, 0);
c4Mesh.add(c4Led);
c4Mesh.visible = false;
scene.add(c4Mesh);

const weaponHolder = new THREE.Group();
camera.add(weaponHolder);
scene.add(camera);

function buildWeaponModel(type) {
  const g = new THREE.Group();
  const eqSkinId = Reflect.get(state.eq, type);
  const sk = SKINS_DB.find(x => x.id === eqSkinId) || SKINS_DB.at(0);
  const skinMat = new THREE.MeshStandardMaterial({ map: makeTex(sk.c1, sk.c2, "camo"), metalness: 0.55, roughness: 0.3 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });

  if (type === "AKR") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.45), skinMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.38);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.25), skinMat);
    stock.position.set(0, -0.03, 0.32);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.09), metal);
    mag.position.set(0, -0.14, -0.06);
    mag.rotation.x = 0.28;
    g.add(body, barrel, stock, mag);
  } else if (type === "M4A1-S") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.44), skinMat);
    const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), metal);
    silencer.rotation.x = Math.PI / 2;
    silencer.position.set(0, 0.015, -0.42);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.08), metal);
    mag.position.set(0, -0.13, -0.05);
    mag.rotation.x = 0.15;
    const holo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.09), metal);
    holo.position.set(0, 0.085, 0.02);
    g.add(body, silencer, mag, holo);
  } else if (type === "AWM") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.65), skinMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.55, 8), metal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.55);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.32, 12), metal);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.11, -0.05);
    g.add(body, barrel, scopeTube);
  } else if (type === "G22") {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.24), skinMat);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.065), metal);
    grip.position.set(0, -0.08, 0.06);
    grip.rotation.x = -0.2;
    g.add(slide, grip);
  } else {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), metal);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), metal);
    ring.position.set(0, 0, 0.09);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 4), skinMat);
    blade.rotation.x = -Math.PI / 2.4;
    blade.position.set(0, -0.03, -0.13);
    g.add(handle, ring, blade);
  }
  g.position.set(0.28, -0.24, -0.45);
  return g;
}
let netChannel = null, onlineMode = false, remotePlayers = {};

function initNetwork() {
  if (!sbClient || !onlineMode) return;
  if (netChannel) sbClient.removeChannel(netChannel);
  netChannel = sbClient.channel("so2-room-main", { config: { broadcast: { self: false } } });

  netChannel
    .on("broadcast", { event: "pos" }, ({ payload }) => {
      if (!payload || payload.id === state.customId) return;
      let rp = Reflect.get(remotePlayers, payload.id);
      if (!rp) {
        const mesh = createBotMesh(payload.team);
        rp = { id: payload.id, nick: payload.nick, team: payload.team, mesh, hp: 100 };
        Reflect.set(remotePlayers, payload.id, rp);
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
        c4Planted = true;
        c4Pos.set(payload.x, 0.1, payload.z);
        c4Mesh.position.copy(c4Pos);
        c4Mesh.visible = true;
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
    const ally = aliveBots.find(b => b.team === playerTeam) || aliveBots.at(0);
    const enemy = aliveBots.find(b => b.team !== playerTeam) || aliveBots.at(0);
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
      const replies = Array.of("Понял тебя!", "Осторожно, мид простреливают!", "Красава, продолжаем!", "Нужен хелп на пленте!");
      addChatMessage(ally.name, ally.team, replies.at(Math.floor(Math.random() * replies.length)));
    }
  }, 850);
}

const WEAPONS = Array.of(
  { name: "AKR", dmg: 34, rate: 110, clip: 30, maxClip: 30, res: 90, auto: true, range: 85, melee: false },
  { name: "M4A1-S", dmg: 29, rate: 95, clip: 25, maxClip: 25, res: 75, auto: true, range: 85, melee: false },
  { name: "AWM", dmg: 115, rate: 1100, clip: 5, maxClip: 5, res: 20, auto: false, range: 130, melee: false, sniper: true },
  { name: "G22", dmg: 22, rate: 180, clip: 20, maxClip: 20, res: 60, auto: false, range: 60, melee: false },
  { name: "Karambit", dmg: 65, rate: 450, clip: 1, maxClip: 1, res: 0, auto: false, range: 2.8, melee: true }
);

let curW = 0, wMesh = null, scoped = false, firing = false, lastShot = 0, reloading = false;
function equip(idx) {
  if (reloading) return;
  curW = idx;
  if (scoped) toggleScope();
  if (wMesh) weaponHolder.remove(wMesh);
  wMesh = buildWeaponModel(WEAPONS.at(idx).name);
  weaponHolder.add(wMesh);
  document.querySelectorAll(".w-btn").forEach((b, i) => b.classList.toggle("act", i === idx));
  updateHud();
}

function toggleScope() {
  if (!WEAPONS.at(curW).sniper) return;
  scoped = !scoped;
  camera.fov = scoped ? 24 : 72;
  camera.updateProjectionMatrix();
  document.getElementById("scope").style.display = scoped ? "block" : "none";
  if (wMesh) wMesh.visible = !scoped;
}

function reloadWeapon() {
  const w = WEAPONS.at(curW);
  if (w.melee || reloading || w.clip === w.maxClip || w.res <= 0) return;
  reloading = true;
  document.getElementById("ammoTxt").innerText = "🔄 ПЕРЕЗАРЯДКА...";
  setTimeout(() => {
    const take = Math.min(w.maxClip - w.clip, w.res);
    w.clip += take;
    w.res -= take;
    reloading = false;
    updateHud();
  }, 1100);
}

let ac = null;
function playGunSound(freq, dur, vol) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(freq, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch (e) {}
}
let playerTeam = "CT", playerHP = 100, playerPos = new THREE.Vector3(0, 1.7, 32), playerVelY = 0, onGround = true;
let yaw = 0, pitch = 0, scoreCT = 0, scoreT = 0, roundTime = 90, c4Planted = false, c4Timer = 35, c4Pos = new THREE.Vector3();
let c4Progress = 0, c4Acting = false, gameActive = false, bots = new Array(), tracers = new Array();

function checkBoxCollision(pos, radius) {
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX && pos.z + radius > b.minZ && pos.z - radius < b.maxZ && pos.y > b.minY && pos.y - 1.6 < b.maxY) return true;
  }
  return false;
}

function rayHitsWall(origin, dir, maxDist) {
  const ray = new THREE.Ray(origin, dir);
  let closest = maxDist;
  for (const b of colliders) {
    const hit = ray.intersectBox(new THREE.Box3(new THREE.Vector3(b.minX, b.minY, b.minZ), new THREE.Vector3(b.maxX, b.maxY, b.maxZ)), new THREE.Vector3());
    if (hit) {
      const d = origin.distanceTo(hit);
      if (d < closest) closest = d;
    }
  }
  return closest;
}

function addTracer(p1, p2, col) {
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.of(p1, p2)), new THREE.LineBasicMaterial({ color: col }));
  scene.add(line);
  tracers.push({ mesh: line, life: 5 });
}

function addKillFeed(text) {
  const kf = document.getElementById("killfeed"), el = document.createElement("div");
  el.style.background = "#0009";
  el.style.padding = "3px 8px";
  el.style.borderRadius = "5px";
  el.innerText = text;
  kf.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function createBotMesh(team) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.45), new THREE.MeshLambertMaterial({ color: team === "CT" ? 0x1d4ed8 : 0xb45309 }));
  body.position.y = 0.65;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshLambertMaterial({ color: 0xf1c27d }));
  head.position.y = 1.55;
  head.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: team === "CT" ? 0x00f5d4 : 0xff2a5f }));
  visor.position.set(0, 1.58, -0.14);
  group.add(body, head, visor);
  scene.add(group);
  return group;
}

function createBot(team, name, spawnPos) {
  const mesh = createBotMesh(team);
  mesh.position.copy(spawnPos);
  return { team, name, mesh, hp: 100, alive: true, targetPos: spawnPos.clone(), nextThink: 0, lastFire: 0 };
}

function startGame(team, isOnline) {
  goFullscreen();
  playerTeam = team;
  onlineMode = !!isOnline;
  scoreCT = 0;
  scoreT = 0;
  document.getElementById("lobby").style.display = "none";
  document.getElementById("hud").style.display = "block";
  document.getElementById("chatMsgs").innerHTML = "";
  addChatMessage("Система", "SYS", "Ваш ID: " + state.customId + ". Пишите ботам в чат: «на А», «на B», «привет»");
  WEAPONS.forEach(w => { w.clip = w.maxClip; });
  equip(0);
  initNetwork();
  startRound();
  if (!gameActive) {
    gameActive = true;
    requestAnimationFrame(animate);
  }
}

function exitToLobby() {
  document.getElementById("hud").style.display = "none";
  document.getElementById("lobby").style.display = "flex";
  if (scoped) toggleScope();
  openTab("play");
}

function startRound() {
  bots.forEach(b => scene.remove(b.mesh));
  bots = new Array();
  c4Planted = false;
  c4Timer = 35;
  roundTime = 90;
  c4Progress = 0;
  c4Mesh.visible = false;
  document.getElementById("c4Alert").style.display = "none";
  playerHP = 100;
  playerPos.set(playerTeam === "CT" ? -28 : 28, 1.7, playerTeam === "CT" ? 28 : -28);
  yaw = playerTeam === "CT" ? -Math.PI / 4 : (3 * Math.PI) / 4;
  pitch = 0;

  const ctSpawns = Array.of(new THREE.Vector3(-25, 0, 30), new THREE.Vector3(-30, 0, 24), new THREE.Vector3(-22, 0, 25), new THREE.Vector3(-28, 0, 20));
  const tSpawns = Array.of(new THREE.Vector3(25, 0, -30), new THREE.Vector3(30, 0, -24), new THREE.Vector3(22, 0, -25), new THREE.Vector3(28, 0, -20));
  for (let i = 0; i < 4; i++) {
    if (!(playerTeam === "CT" && i === 0)) bots.push(createBot("CT", "CT_Bot_" + (i + 1), ctSpawns.at(i)));
    if (!(playerTeam === "T" && i === 0)) bots.push(createBot("T", "T_Bot_" + (i + 1), tSpawns.at(i)));
  }
  updateHud();
}

function updateHud() {
  document.getElementById("hpTxt").innerText = "❤️ " + Math.max(0, playerHP);
  const w = WEAPONS.at(curW);
  document.getElementById("ammoTxt").innerText = w.melee ? "🔪 НОЖ" : ("🔫 " + w.clip + " / " + w.res);
  document.getElementById("scCT").innerText = "CT: " + scoreCT;
  document.getElementById("scT").innerText = "T: " + scoreT;
}

function tryPlayerFire(now) {
  const w = WEAPONS.at(curW);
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
      bestDist = dHead;
      hitBot = b;
      isHead = true;
    } else {
      const dBody = origin.distanceTo(bodyCenter);
      if (dBody < bestDist && new THREE.Ray(origin, dir).distanceSqToPoint(bodyCenter) < 0.25) {
        bestDist = dBody;
        hitBot = b;
        isHead = false;
      }
    }
  }

  if (netChannel && onlineMode) {
    for (const id in remotePlayers) {
      const rp = Reflect.get(remotePlayers, id);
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
      hitBot.alive = false;
      hitBot.mesh.rotation.x = Math.PI / 2;
      hitBot.mesh.position.y = 0.2;
      addKillFeed("Вы [" + w.name + (isHead ? " 🎯HS" : "") + "] " + hitBot.name);
      state.gold += 15;
      saveState();
    }
  }
  if (!w.auto) firing = false;
}

function startC4Action() { c4Acting = true; }
function stopC4Action() { c4Acting = false; c4Progress = 0; }

let joyVec = { x: 0, y: 0 }, joyTouchId = null, lookTouchId = null, lastLook = { x: 0, y: 0 };
const joyZone = document.getElementById("joyZone"), joyStick = document.getElementById("joyStick");

joyZone.addEventListener("touchstart", e => {
  e.stopPropagation();
  const t = e.changedTouches[0];
  if (t) joyTouchId = t.identifier;
});

joyZone.addEventListener("touchmove", e => {
  e.stopPropagation();
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      const r = joyZone.getBoundingClientRect();
      const dx = Math.max(-40, Math.min(40, t.clientX - (r.left + 60)));
      const dy = Math.max(-40, Math.min(40, t.clientY - (r.top + 60)));
      joyStick.style.transform = "translate(" + dx + "px, " + dy + "px)";
      joyVec.x = dx / 40;
      joyVec.y = dy / 40;
    }
  }
});

joyZone.addEventListener("touchend", e => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null;
      joyVec = { x: 0, y: 0 };
      joyStick.style.transform = "translate(0,0)";
    }
  }
});

document.getElementById("c").addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
  if (t && lookTouchId === null) {
    lookTouchId = t.identifier;
    lastLook = { x: t.clientX, y: t.clientY };
  }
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
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) lookTouchId = null;
  }
});

function jump() {
  if (onGround) {
    playerVelY = 7.5;
    onGround = false;
  }
}

function rewardWin(winTeam) {
  if (winTeam === playerTeam) {
    const bonus = 50 + (state.clan ? 20 : 0);
    state.gold += bonus;
    saveState();
    addChatMessage("Система", "SYS", "Победа! Начислено +" + bonus + " G");
  }
}

setInterval(() => {
  if (!gameActive || document.getElementById("lobby").style.display !== "none") return;
  if (!c4Planted) {
    roundTime--;
    if (roundTime <= 0) {
      scoreCT++;
      rewardWin("CT");
      addKillFeed("⏱️ Время вышло! Победа CT");
      startRound();
      return;
    }
  } else {
    c4Timer--;
    c4Led.visible = !c4Led.visible;
    document.getElementById("c4Alert").innerText = "💣 БОМБА C4 УСТАНОВЛЕНА! (" + c4Timer + "с)";
if (c4Timer <= 0) {
scoreT++;
rewardWin("T");
playGunSound(90, 0.8, 0.4);
addKillFeed("💥 ВЗРЫВ C4! Победа T");
startRound();
return;
}
}
document.getElementById("timer").innerText = c4Planted ? ("💣 " + c4Timer + "с") : (String(Math.floor(roundTime / 60)).padStart(2, "0") + ":" + String(roundTime % 60).padStart(2, "0"));
const aliveCT = bots.filter(b => b.team === "CT" && b.alive).length + (playerTeam === "CT" && playerHP > 0 ? 1 : 0);
const aliveT = bots.filter(b => b.team === "T" && b.alive).length + (playerTeam === "T" && playerHP > 0 ? 1 : 0);
if (aliveT === 0 && !c4Planted) {
scoreCT++;
rewardWin("CT");
addKillFeed("🛡️ Все террористы уничтожены!");
startRound();
} else if (aliveCT === 0) {
scoreT++;
rewardWin("T");
addKillFeed("💣 Спецназ уничтожен!");
startRound();
}
}, 1000);
let prevTime = performance.now(), lastNetSend = 0;
function animate(now) {
requestAnimationFrame(animate);
if (document.getElementById("lobby").style.display !== "none") return;
const dt = Math.min(0.05, (now - prevTime) / 1000);
prevTime = now;
if (wMesh && wMesh.position.z < -0.45) wMesh.position.z += dt * 0.8;
if (firing) tryPlayerFire(now);
if (playerHP > 0) {
camera.rotation.order = "YXZ";
camera.rotation.y = yaw;
camera.rotation.x = pitch;
const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
const move = new THREE.Vector3().addScaledVector(forward, -joyVec.y).addScaledVector(right, joyVec.x);
if (move.length() > 0) move.normalize().multiplyScalar(8.5 * dt);
const nextX = playerPos.clone();
nextX.x += move.x;
if (!checkBoxCollision(nextX, 0.5)) playerPos.x = nextX.x;
  const nextZ = playerPos.clone();
nextZ.z += move.z;
if (!checkBoxCollision(nextZ, 0.5)) playerPos.z = nextZ.z;
playerVelY -= 18 * dt;
playerPos.y += playerVelY * dt;
if (playerPos.y <= 1.7) {
playerPos.y = 1.7;
playerVelY = 0;
onGround = true;
}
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
c4Planted = true;
c4Acting = false;
c4Pos.copy(playerPos);
c4Pos.y = 0.1;
c4Mesh.position.copy(c4Pos);
c4Mesh.visible = true;
document.getElementById("c4Alert").style.display = "block";
addKillFeed("💣 Вы установили бомбу C4!");
if (netChannel && onlineMode) netChannel.send({ type: "broadcast", event: "c4", payload: { planted: true, x: c4Pos.x, z: c4Pos.z } });
}
}
} else if (playerTeam === "CT" && c4Planted && playerPos.distanceTo(c4Pos) < 3.5 && playerHP > 0) {
c4Btn.style.display = "block";
c4Btn.innerText = c4Acting ? ("🔧 РАЗМИНИРОВАНИЕ: " + Math.floor(c4Progress * 25) + "%") : "🔧 РАЗМИНИРОВАТЬ C4";
if (c4Acting) {
c4Progress += dt;
if (c4Progress >= 4) {
scoreCT++;
rewardWin("CT");
addKillFeed("🛡️ Бомба разминирована! Победа CT");
startRound();
}
}
} else {
c4Btn.style.display = "none";
}
for (const b of bots) {
if (!b.alive) continue;
let enemyPos = null, enemyBot = null, minDist = 45;
if (b.team !== playerTeam && playerHP > 0) {
const d = b.mesh.position.distanceTo(playerPos);
const bEye = b.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0));
if (d < minDist && rayHitsWall(bEye, playerPos.clone().sub(bEye).normalize(), d) >= d - 0.5) {
minDist = d;
enemyPos = playerPos.clone();
}
}
for (const other of bots) {
if (!other.alive || other.team === b.team) continue;
const d = b.mesh.position.distanceTo(other.mesh.position);
const bEye = b.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0));
const oEye = other.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0));
if (d < minDist && rayHitsWall(bEye, oEye.clone().sub(bEye).normalize(), d) >= d - 0.5) {
minDist = d;
enemyPos = oEye;
enemyBot = other;
}
}
if (enemyPos) {
b.mesh.lookAt(enemyPos.x, b.mesh.position.y, enemyPos.z);
if (now - b.lastFire > 550) {
b.lastFire = now;
addTracer(b.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)), enemyPos, b.team === "CT" ? 0x00bbf9 : 0xff2a5f);
playGunSound(260, 0.08, 0.06);
if (Math.random() < 0.35) {
if (enemyBot) {
enemyBot.hp -= 26;
if (enemyBot.hp <= 0) {
enemyBot.alive = false;
enemyBot.mesh.rotation.x = Math.PI / 2;
enemyBot.mesh.position.y = 0.2;
addKillFeed(b.name + " [AKR] " + enemyBot.name);
}
} else {
playerHP -= 18;
updateHud();
if (playerHP <= 0) addKillFeed(b.name + " убил вас!");
}
}
}
} else {
if (now > b.nextThink || b.mesh.position.distanceTo(b.targetPos) < 1.5) {
b.nextThink = now + 2500 + Math.random() * 1500;
if (b.team === "T" && !c4Planted) b.targetPos = Math.random() < 0.5 ? siteA.clone() : siteB.clone();
else if (b.team === "CT" && c4Planted) b.targetPos = c4Pos.clone();
else b.targetPos = new THREE.Vector3((Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 60);
}
const moveDir = b.targetPos.clone().sub(b.mesh.position);
moveDir.y = 0;
if (moveDir.length() > 0.2) {
moveDir.normalize();
b.mesh.lookAt(b.mesh.position.x + moveDir.x, b.mesh.position.y, b.mesh.position.z + moveDir.z);
const nextPos = b.mesh.position.clone().addScaledVector(moveDir, 5.2 * dt);
nextPos.y = 1.0;
if (!checkBoxCollision(nextPos, 0.55)) {
b.mesh.position.x = nextPos.x;
  b.targetPos.z += (Math.random() - 0.5) * 14;
}
}
if (b.team === "T" && !c4Planted && (b.mesh.position.distanceTo(siteA) < 3 || b.mesh.position.distanceTo(siteB) < 3)) {
c4Planted = true;
c4Pos.copy(b.mesh.position);
c4Pos.y = 0.1;
c4Mesh.position.copy(c4Pos);
c4Mesh.visible = true;
document.getElementById("c4Alert").style.display = "block";
addKillFeed("💣 " + b.name + " установил C4!");
addChatMessage(b.name, "T", "Бомба на пленте, держим!")
  {
    if (b.team === "CT" && c4Planted && b.mesh.position.distanceTo(c4Pos) < 2.5 && Math.random() < 0.01) {
scoreCT++;
rewardWin("CT");
addKillFeed("🛡️ " + b.name + " разминировал C4!");
startRound();
}
}
}
for (let i = tracers.length - 1; i >= 0; i--) {
const trItem = tracers.at(i);
trItem.life--;
if (trItem.life <= 0) {
scene.remove(trItem.mesh);
tracers.splice(i, 1);
}
}
renderer.render(scene, camera);
}
window.addEventListener("resize", () => {
camera.aspect = innerWidth / innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(innerWidth, innerHeight);
});
window.startGame = startGame;
window.exitToLobby = exitToLobby;
window.equip = equip;
window.toggleScope = toggleScope;
window.reloadWeapon = reloadWeapon;
window.jump = jump;
window.sendChat = sendChat;
window.startC4Action = startC4Action;
window.stopC4Action = stopC4Action;
  
