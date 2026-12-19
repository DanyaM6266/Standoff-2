const tg = window.Telegram && window.Telegram.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 25, 95);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 150);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;

// Освещение
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.9);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xfff5e4, 0.9);
dir.position.set(25, 45, 20);
dir.castShadow = true;
scene.add(dir);

// Генератор процедурных текстур (кирпич, ящики, пол, камуфляж оружия)
function makeTex(c1, c2, pattern) {
  const cv = document.createElement("canvas");
  cv.width = 128; cv.height = 128;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = c2;
  if (pattern === "grid") {
    ctx.fillRect(0, 0, 128, 4); ctx.fillRect(0, 0, 4, 128);
    ctx.fillRect(0, 64, 128, 3); ctx.fillRect(64, 0, 3, 128);
  } else if (pattern === "crate") {
    ctx.strokeStyle = c2; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 120, 120);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(128, 128); ctx.stroke();
  } else if (pattern === "camo") {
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
const camoGold = makeTex("#1e293b", "#ffd60a", "camo");
const camoNeon = makeTex("#0f172a", "#00f5d4", "camo");

// Пол и стены (с сохранением AABB-коллизий)
const colliders = [];
function addBox(x, y, z, w, h, d, mat, isCover = true) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  scene.add(mesh);
  if (isCover) {
    colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  }
  return mesh;
}

const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
const crateMat = new THREE.MeshLambertMaterial({ map: crateTex });

// Периметр карты Sandstone
addBox(0, 3, -40, 80, 6, 2, wallMat);
addBox(0, 3, 40, 80, 6, 2, wallMat);
addBox(-40, 3, 0, 2, 6, 80, wallMat);
addBox(40, 3, 0, 2, 6, 80, wallMat);

// Здания, мид и укрытия на точках A и B
addBox(-14, 2.5, -10, 10, 5, 14, wallMat); // Дом у A
addBox(14, 2.5, 10, 10, 5, 14, wallMat);   // Дом у B
addBox(0, 2, 0, 6, 4, 6, wallMat);         // Центральная колонна (Мид)
addBox(-24, 1.2, -22, 3, 2.4, 3, crateMat); // Ящики на пленте A
addBox(24, 1.2, 22, 3, 2.4, 3, crateMat);   // Ящики на пленте B
addBox(-6, 1.1, 16, 2.5, 2.2, 2.5, crateMat);
addBox(6, 1.1, -16, 2.5, 2.2, 2.5, crateMat);

// Зоны закладки бомбы A и B
const siteA = new THREE.Vector3(-26, 0.1, -24);
const siteB = new THREE.Vector3(26, 0.1, 24);
function drawSiteZone(pos, col) {
  const m = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.2, 24), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.copy(pos); scene.add(m);
}
drawSiteZone(siteA, 0xff2a5f);
drawSiteZone(siteB, 0xff9e00);

// 3D-модель бомбы C4
const c4Mesh = new THREE.Group();
const c4Body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.3), new THREE.MeshLambertMaterial({ color: 0x334155 }));
const c4Led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
c4Led.position.set(0, 0.09, 0);
c4Mesh.add(c4Body, c4Led);
c4Mesh.visible = false;
scene.add(c4Mesh);

// Детализированные 3D-модели оружия (составные меши: ствол, приклад, магазин, прицел, глушитель)
const weaponHolder = new THREE.Group();
camera.add(weaponHolder);
scene.add(camera);

function buildWeaponModel(type) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
  const wood = new THREE.MeshLambertMaterial({ color: 0x7c3f1d });
  const skinGold = new THREE.MeshStandardMaterial({ map: camoGold, metalness: 0.5, roughness: 0.3 });
  const skinNeon = new THREE.MeshStandardMaterial({ map: camoNeon, metalness: 0.5, roughness: 0.3 });

  if (type === "AKR") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.45), skinGold);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), metal);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.38);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.25), wood);
    stock.position.set(0, -0.03, 0.32);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.09), wood);
    mag.position.set(0, -0.14, -0.06); mag.rotation.x = 0.28;
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.02), metal);
    sight.position.set(0, 0.07, -0.52);
    g.add(body, barrel, stock, mag, sight);
  } else if (type === "M4A1-S") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.44), skinNeon);
    const silencer = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), metal);
    silencer.rotation.x = Math.PI / 2; silencer.position.set(0, 0.015, -0.42);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.08), metal);
    mag.position.set(0, -0.13, -0.05); mag.rotation.x = 0.15;
    const holo = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.09), metal);
    holo.position.set(0, 0.085, 0.02);
    g.add(body, silencer, mag, holo);
  } else if (type === "AWM") {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.65), new THREE.MeshLambertMaterial({ color: 0x2d4a22 }));
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.55, 8), metal);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.55);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.32, 12), metal);
    scopeTube.rotation.x = Math.PI / 2; scopeTube.position.set(0, 0.11, -0.05);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 12), new THREE.MeshBasicMaterial({ color: 0x00f5d4 }));
    lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.11, -0.21);
    g.add(body, barrel, scopeTube, lens);
  } else if (type === "G22") {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.24), metal);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.065), new THREE.MeshLambertMaterial({ color: 0x111111 }));
    grip.position.set(0, -0.08, 0.06); grip.rotation.x = -0.2;
    g.add(slide, grip);
  } else {
    // Нож Karambit с кольцом и изогнутым лезвием
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.14), new THREE.MeshLambertMaterial({ color: 0x111111 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), metal);
    ring.position.set(0, 0, 0.09);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 4), skinGold);
    blade.rotation.x = -Math.PI / 2.4; blade.position.set(0, -0.03, -0.13);
    g.add(handle, ring, blade);
  }
  g.position.set(0.28, -0.24, -0.45);
  return g;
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
  curW = idx;
  if (scoped) toggleScope();
  if (wMesh) weaponHolder.remove(wMesh);
  wMesh = buildWeaponModel(WEAPONS[idx].name);
  weaponHolder.add(wMesh);
  document.querySelectorAll(".w-btn").forEach((b, i) => b.classList.toggle("act", i === idx));
  updateHud();
}

function toggleScope() {
  if (!WEAPONS[curW].sniper) return;
  scoped = !scoped;
  camera.fov = scoped ? 24 : 72;
  camera.updateProjectionMatrix();
  document.getElementById("scope").style.display = scoped ? "block" : "none";
  if (wMesh) wMesh.visible = !scoped;
}

function reloadWeapon() {
  const w = WEAPONS[curW];
  if (w.melee || reloading || w.clip === w.maxClip || w.res <= 0) return;
  reloading = true;
  document.getElementById("ammoTxt").innerText = "🔄 ПЕРЕЗАРЯДКА...";
  setTimeout(() => {
    const need = w.maxClip - w.clip;
    const take = Math.min(need, w.res);
    w.clip += take; w.res -= take;
    reloading = false;
    updateHud();
  }, 1100);
}

// Звуки выстрелов и взрывов (Web Audio)
let ac = null;
function playGunSound(freq, dur, vol) {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(freq, ac.currentTime);
    o.frequency.exponentialRampToValueAtTime(35, ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch (e) {}
}

// Состояние матча, игрока и ботов
let playerTeam = "CT", playerHP = 100, playerPos = new THREE.Vector3(0, 1.7, 32), playerVelY = 0, onGround = true;
let yaw = 0, pitch = 0, scoreCT = 0, scoreT = 0, roundTime = 90, c4Planted = false, c4Timer = 35, c4Pos = new THREE.Vector3();
let c4Progress = 0, c4Acting = false, gameActive = false;
let bots = [], tracers = [];

function checkBoxCollision(pos, radius) {
  for (const b of colliders) {
    if (pos.x + radius > b.minX && pos.x - radius < b.maxX &&
        pos.z + radius > b.minZ && pos.z - radius < b.maxZ &&
        pos.y > b.minY && pos.y - 1.6 < b.maxY) {
      return true;
    }
  }
  return false;
}

// Честная проверка попадания луча пули в стены (чтобы пули не простреливали дома)
function rayHitsWall(origin, dir, maxDist) {
  const ray = new THREE.Ray(origin, dir);
  let closest = maxDist;
  for (const b of colliders) {
    const box = new THREE.Box3(new THREE.Vector3(b.minX, b.minY, b.minZ), new THREE.Vector3(b.maxX, b.maxY, b.maxZ));
    const hit = ray.intersectBox(box, new THREE.Vector3());
    if (hit) {
      const d = origin.distanceTo(hit);
      if (d < closest) closest = d;
    }
  }
  return closest;
}

function addTracer(p1, p2, col) {
  const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col }));
  scene.add(line);
  tracers.push({ mesh: line, life: 5 });
}

function addKillFeed(text) {
  const kf = document.getElementById("killfeed");
  const el = document.createElement("div");
  el.style.background = "#0009"; el.style.padding = "3px 8px"; el.style.borderRadius = "5px";
  el.innerText = text;
  kf.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Создание 3D-модели бота с головой (для хэдшотов!) и телом
function createBot(team, name, spawnPos) {
  const group = new THREE.Group();
  const bodyCol = team === "CT" ? 0x1d4ed8 : 0xb45309;
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.45), new THREE.MeshLambertMaterial({ color: bodyCol }));
  body.position.y = 0.65; body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshLambertMaterial({ color: 0xf1c27d }));
  head.position.y = 1.55; head.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.2), new THREE.MeshBasicMaterial({ color: team === "CT" ? 0x00f5d4 : 0xff2a5f }));
  visor.position.set(0, 1.58, -0.14);
  group.add(body, head, visor);
  group.position.copy(spawnPos);
  scene.add(group);
  return { team, name, mesh: group, hp: 100, alive: true, targetPos: spawnPos.clone(), nextThink: 0, lastFire: 0 };
}

function startGame(team) {
  playerTeam = team;
  document.getElementById("menu").style.display = "none";
  document.getElementById("hud").style.display = "block";
  WEAPONS.forEach(w => { w.clip = w.maxClip; });
  equip(0);
  startRound();
  if (!gameActive) { gameActive = true; requestAnimationFrame(animate); }
}

function startRound() {
  bots.forEach(b => scene.remove(b.mesh));
  bots = [];
  c4Planted = false; c4Timer = 35; roundTime = 90; c4Progress = 0; c4Mesh.visible = false;
  document.getElementById("c4Alert").style.display = "none";

  playerHP = 100;
  playerPos.set(playerTeam === "CT" ? -28 : 28, 1.7, playerTeam === "CT" ? 28 : -28);
  yaw = playerTeam === "CT" ? -Math.PI / 4 : (3 * Math.PI) / 4;
  pitch = 0;

  // Спавним по 4 умных бота в каждую команду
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

// Стрельба игрока с проверкой коллизии стен и хэдшотов
function tryPlayerFire(now) {
  const w = WEAPONS[curW];
  if (reloading || now - lastShot < w.rate) return;
  if (!w.melee && w.clip <= 0) { reloadWeapon(); return; }

  lastShot = now;
  if (!w.melee) { w.clip--; updateHud(); }
  playGunSound(w.sniper ? 180 : 320, w.sniper ? 0.25 : 0.1, 0.18);

  // Отдача оружия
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

  const endPt = origin.clone().add(dir.clone().multiplyScalar(bestDist));
  if (!w.melee) addTracer(origin.clone().add(new THREE.Vector3(0, -0.1, 0)), endPt, 0xffd60a);

  if (hitBot) {
    const finalDmg = isHead ? w.dmg * 2.5 : w.dmg;
    hitBot.hp -= finalDmg;
    if (hitBot.hp <= 0) {
      hitBot.alive = false;
      hitBot.mesh.rotation.x = Math.PI / 2;
      hitBot.mesh.position.y = 0.2;
      addKillFeed("Вы [" + w.name + (isHead ? " 🎯HS" : "") + "] " + hitBot.name);
    }
  }
  if (!w.auto) firing = false;
}

// Логика C4
function startC4Action() { c4Acting = true; }
function stopC4Action() { c4Acting = false; c4Progress = 0; }

// Сенсорный джойстик и обзор
let joyVec = { x: 0, y: 0 }, joyTouchId = null, lookTouchId = null, lastLook = { x: 0, y: 0 };
const joyZone = document.getElementById("joyZone"), joyStick = document.getElementById("joyStick");

joyZone.addEventListener("touchstart", e => {
  e.stopPropagation();
  const t = e.changedTouches[0]; joyTouchId = t.identifier;
});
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
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null; joyVec = { x: 0, y: 0 }; joyStick.style.transform = "translate(0,0)";
    }
  }
});

document.getElementById("c").addEventListener("touchstart", e => {
  const t = e.changedTouches[0];
