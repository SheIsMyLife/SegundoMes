const TELEGRAM_BOT_TOKEN = "8938148927:AAEhpIVFzTdKUDV0NpWtz2EsQkwyBiKgKOw";
const TELEGRAM_CHAT_ID   = "9250623646";

async function enviarNotificacionTelegram(texto) {
  if (!texto || !TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return false;
  }

  const mensajeFormateado = `💌 Nuevo mensaje de tu novia:\n\n"${texto}"`;
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: mensajeFormateado
    })
  });

  return res.ok;
}

const cardOverlay = document.getElementById('card-overlay');
const revealBtn = document.getElementById('reveal-btn');
const sceneContainer = document.getElementById('scene-container');
const bgMusic = document.getElementById('bg-music');

const boyfriendNote = document.getElementById('boyfriend-note');
const sendNoteBtn = document.getElementById('send-note-btn');
const copyNoteBtn = document.getElementById('copy-note-btn');
const statusText = document.getElementById('status-text');

const hsYesBtn = document.getElementById('hs-yes-btn');
const hsNoBtn = document.getElementById('hs-no-btn');
const hsGuide = document.getElementById('hs-guide');

const display = document.getElementById('ascii-display');
const openCountEl = document.getElementById('open-count');
const petalCountEl = document.getElementById('petal-count');
const letterCountEl = document.getElementById('letter-count');

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

hsYesBtn.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    hsGuide.className = 'hs-guide show';
    hsGuide.innerHTML = '¡Listo! Revisa el aviso de instalación de tu navegador.';
    return;
  }

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  hsGuide.className = 'hs-guide show';
  if (isIOS) {
    hsGuide.innerHTML = 'En <strong>Safari</strong>: toca el botón <strong>Compartir</strong> (cuadro con flecha arriba) y selecciona <strong>"Agregar a inicio"</strong>.';
  } else {
    hsGuide.innerHTML = 'En tu navegador: abre el menú <strong>⋮</strong> (arriba o abajo) y toca <strong>"Añadir a pantalla de inicio"</strong> o <strong>"Instalar aplicación"</strong>.';
  }
});

hsNoBtn.addEventListener('click', () => {
  hsGuide.className = 'hs-guide show';
  hsGuide.innerHTML = 'Sin problema, puedes seguir directo y tocar <strong>Revelar</strong>.';
});

sendNoteBtn.addEventListener('click', async () => {
  const texto = boyfriendNote.value.trim();
  if (!texto) {
    statusText.style.color = '#ff7b72';
    statusText.textContent = 'Escribe algo primero';
    return;
  }

  sendNoteBtn.disabled = true;
  statusText.style.color = '#79c0ff';
  statusText.textContent = 'Enviando a Telegram...';

  try {
    const ok = await enviarNotificacionTelegram(texto);
    if (ok) {
      statusText.style.color = '#56d364';
      statusText.textContent = '¡Enviado a tu teléfono!';
    } else {
      statusText.style.color = '#ff7b72';
      statusText.textContent = 'No se pudo enviar';
    }
  } catch {
    statusText.style.color = '#ff7b72';
    statusText.textContent = 'Error de conexión';
  } finally {
    sendNoteBtn.disabled = false;
  }
});

copyNoteBtn.addEventListener('click', async () => {
  const text = boyfriendNote.value.trim();
  if (!text) {
    statusText.style.color = '#ff7b72';
    statusText.textContent = 'Escribe algo primero';
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    statusText.style.color = '#56d364';
    statusText.textContent = '¡Mensaje copiado!';
  } catch {
    boyfriendNote.select();
    document.execCommand('copy');
    statusText.style.color = '#56d364';
    statusText.textContent = '¡Mensaje copiado!';
  }
});

boyfriendNote.addEventListener('input', () => {
  statusText.textContent = '';
});

const WIDTH = 114;
const HEIGHT = 50;

const INNER_CHARS = "zzssccoonn8800##@@&&";
const EDGE_CHARS  = "//\\\\||--==++..::;;";
const STEM_CHARS  = "665588%%||[]{}zalec";

const stars = [];
for (let i = 0; i < 150; i++) {
  stars.push({
    x: Math.floor(Math.random() * WIDTH),
    y: Math.floor(Math.random() * HEIGHT),
    isCross: Math.random() > 0.85,
    phase: Math.random() * Math.PI * 2
  });
}

let isStarted = false;
let time = 0;
let growth = 0;
let spinAngle = 0;
let fallingPetals = [];

revealBtn.addEventListener('click', () => {
  const texto = boyfriendNote.value.trim();
  if (texto) {
    enviarNotificacionTelegram(texto).catch(() => {});
  }

  cardOverlay.classList.add('hidden');

  setTimeout(() => {
    sceneContainer.classList.add('visible');
    isStarted = true;

    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {});
  }, 650);
});

function easeOutQuart(x) {
  return 1 - Math.pow(1 - x, 4);
}

function renderFrame() {
  if (!isStarted) return;

  time += 0.032;
  spinAngle += 0.025;

  if (growth < 1) {
    growth = Math.min(1, growth + 0.0045);
  }

  const stemProgress = Math.min(1, growth / 0.25);
  const weaveProgress = Math.max(0, Math.min(1, (growth - 0.15) / 0.65));
  const bloomProgress = easeOutQuart(Math.max(0, Math.min(1, (growth - 0.35) / 0.65)));

  const openDisplay = Math.min(19, Math.floor(weaveProgress * 9 + bloomProgress * 10));
  openCountEl.textContent = `${openDisplay}/19`;

  const charBuf = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(' '));
  const zBuf = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(-999));
  const colorBuf = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(''));

  stars.forEach(s => {
    const wave = (Math.sin(time * 1.6 + s.phase) + 1) / 2;
    if (s.isCross) {
      const cx = s.x, cy = s.y;
      if (cx > 2 && cx < WIDTH - 3 && cy > 2 && cy < HEIGHT - 3) {
        if (charBuf[cy][cx] === ' ') {
          charBuf[cy][cx] = wave > 0.65 ? '+' : '*';
          colorBuf[cy][cx] = wave > 0.65 ? 'c-star-br' : 'c-star-dim';
        }
        if (wave > 0.55) {
          if (charBuf[cy][cx - 1] === ' ') { charBuf[cy][cx - 1] = '-'; colorBuf[cy][cx - 1] = 'c-star-dim'; }
          if (charBuf[cy][cx + 1] === ' ') { charBuf[cy][cx + 1] = '-'; colorBuf[cy][cx + 1] = 'c-star-dim'; }
          if (charBuf[cy - 1][cx] === ' ') { charBuf[cy - 1][cx] = '|'; colorBuf[cy - 1][cx] = 'c-star-dim'; }
          if (charBuf[cy + 1][cx] === ' ') { charBuf[cy + 1][cx] = '|'; colorBuf[cy + 1][cx] = 'c-star-dim'; }
        }
      }
    } else if (charBuf[s.y][s.x] === ' ') {
      charBuf[s.y][s.x] = wave > 0.75 ? '*' : (wave > 0.35 ? '.' : '·');
      colorBuf[s.y][s.x] = wave > 0.75 ? 'c-star-br' : 'c-star-dim';
    }
  });

  const cosR = Math.cos(spinAngle);
  const sinR = Math.sin(spinAngle);

  let activeLetters = 0;

  function plot3D(x, y, z, ch, colorClass) {
    const rx = x * cosR - z * sinR;
    const rz = x * sinR + z * cosR;

    const tilt = 0.42;
    const ry = y * Math.cos(tilt) - rz * Math.sin(tilt);
    const finalZ = y * Math.sin(tilt) + rz * Math.cos(tilt);

    const fov = 46;
    const distance = 37;
    const scale = fov / (distance + finalZ);

    const sx = Math.round(WIDTH / 2 + rx * scale * 1.9);
    const sy = Math.round(HEIGHT / 2 - ry * scale * 0.92 - 2.5);

    if (sx >= 0 && sx < WIDTH && sy >= 0 && sy < HEIGHT) {
      if (finalZ > zBuf[sy][sx]) {
        zBuf[sy][sx] = finalZ;
        if (charBuf[sy][sx] === ' ' || colorBuf[sy][sx].startsWith('c-star')) {
          activeLetters++;
        }
        charBuf[sy][sx] = ch;
        colorBuf[sy][sx] = colorClass;
      }
    }
  }

  const topStemY = -14.5 + stemProgress * 15.5;
  for (let sy = -14.5; sy <= topStemY; sy += 0.32) {
    const isCalyx = sy > -1.5;
    const baseRadius = isCalyx ? 0.65 + (sy + 1.5) * 0.85 : 0.62;

    for (let a = 0; a < Math.PI * 2; a += 0.45) {
      const x = Math.cos(a) * baseRadius;
      const z = Math.sin(a) * baseRadius;
      const idx = Math.floor(Math.abs(sy * 3 + a * 2)) % STEM_CHARS.length;
      const ch = STEM_CHARS[idx];
      const col = isCalyx ? 'c-green-lt' : (Math.cos(a + spinAngle) > 0 ? 'c-green-md' : 'c-green-dk');
      plot3D(x, sy, z, ch, col);
    }
  }

  if (stemProgress > 0.85) {
    for (let s = 0; s < 5; s++) {
      const baseAng = (s / 5) * Math.PI * 2;
      for (let l = 0; l < 4.5; l += 0.35) {
        const r = 1.6 + l * 0.85;
        const y = -0.5 + Math.sin(l * 0.6) * 0.9;
        plot3D(Math.cos(baseAng) * r, y, Math.sin(baseAng) * r, '/', 'c-green-md');
        plot3D(Math.cos(baseAng + 0.15) * r, y, Math.sin(baseAng + 0.15) * r, '\\', 'c-green-lt');
      }
    }
  }

  if (weaveProgress > 0) {
    const maxAngle = 21 * Math.PI * easeOutQuart(weaveProgress);
    const angleStep = 0.11;
    const radialSteps = 14;

    for (let angle = 0; angle < maxAngle; angle += angleStep) {
      const t = angle / (21 * Math.PI);
      const tipGrow = Math.min(1, (maxAngle - angle) / 1.8);
      const petalLobe = 1 + 0.18 * Math.sin(angle * 2.5);

      for (let rStep = 0; rStep <= radialSteps; rStep++) {
        const along = rStep / radialSteps;
        const openFactor = 0.28 + 0.72 * bloomProgress;
        const radius = (0.9 + Math.pow(t, 0.82) * 14.2 * openFactor) *
                       Math.sin(along * Math.PI * 0.62) * petalLobe * tipGrow;

        const cupShape = Math.cos(along * Math.PI * 0.78) * 4.8 * (1 - bloomProgress * 0.25);
        const height = ((1 - t) * 4.2 + cupShape - Math.pow(t, 1.3) * 3.8) * tipGrow;

        const x = radius * Math.cos(angle);
        const z = radius * Math.sin(angle);
        const y = height + 3.8;

        let ch, color;
        if (along > 0.86) {
          ch = EDGE_CHARS[Math.floor((angle * 4 + rStep) % EDGE_CHARS.length)];
          color = along > 0.93 ? 'c-edge-light' : 'c-edge-dim';
        } else if (along > 0.62) {
          ch = INNER_CHARS[Math.floor((angle * 2 + rStep) % INNER_CHARS.length)];
          color = 'c-bright-red';
        } else if (along > 0.32) {
          ch = INNER_CHARS[Math.floor((angle * 3 + rStep) % INNER_CHARS.length)];
          color = 'c-crimson';
        } else {
          ch = INNER_CHARS[Math.floor((angle + rStep) % INNER_CHARS.length)];
          color = along < 0.16 ? 'c-deep-red' : 'c-dark-red';
        }

        plot3D(x, y, z, ch, color);
      }
    }
  }

  if (bloomProgress > 0.9 && Math.random() < 0.06 && fallingPetals.length < 5) {
    fallingPetals.push({
      x: (Math.random() - 0.5) * 15,
      y: 1.5,
      z: (Math.random() - 0.5) * 15,
      vy: -0.14 - Math.random() * 0.08,
      vx: (Math.random() - 0.5) * 0.18
    });
  }

  for (let i = fallingPetals.length - 1; i >= 0; i--) {
    const p = fallingPetals[i];
    p.y += p.vy;
    p.x += p.vx + Math.sin(time * 2.5 + i) * 0.09;
    plot3D(p.x, p.y, p.z, 'z', 'c-bright-red');
    plot3D(p.x + 0.4, p.y - 0.2, p.z, '/', 'c-edge-light');
    if (p.y < -17) fallingPetals.splice(i, 1);
  }

  petalCountEl.textContent = fallingPetals.length;
  letterCountEl.textContent = activeLetters.toLocaleString();

  let outputHTML = '';
  for (let y = 0; y < HEIGHT; y++) {
    let rowStr = '';
    for (let x = 0; x < WIDTH; x++) {
      const ch = charBuf[y][x];
      const cls = colorBuf[y][x];
      if (ch === ' ') {
        rowStr += ' ';
      } else if (cls) {
        rowStr += `<span class="${cls}">${ch}</span>`;
      } else {
        rowStr += ch;
      }
    }
    outputHTML += rowStr + '\n';
  }

  display.innerHTML = outputHTML;
}

setInterval(renderFrame, 1000 / 30);
