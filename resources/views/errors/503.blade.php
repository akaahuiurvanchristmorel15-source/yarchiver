<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Serveur indisponible — ARCHIVAL X</title>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap" rel="stylesheet"/>
    <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
            height: 100%;
            background: #080808;
            color: #fafafa;
            font-family: 'DM Mono', monospace;
            overflow-x: hidden;
        }
        a { text-decoration: none; color: inherit; }
        button { cursor: pointer; font-family: 'DM Mono', monospace; }

        /* ── Canvas ── */
        #canvas { position: fixed; inset: 0; pointer-events: none; z-index: 0; }

        /* ── Overlays ── */
        .glow {
            position: fixed; inset: 0; pointer-events: none; z-index: 0;
            background: radial-gradient(ellipse 50% 45% at 50% 50%, rgba(224,80,80,.05) 0%, transparent 70%);
        }
        .grain {
            position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: .5;
            background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E");
        }
        .scanlines {
            position: fixed; inset: 0; pointer-events: none; z-index: 0;
            background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,.06) 2px, rgba(0,0,0,.06) 4px);
        }
        .bottom-line {
            position: fixed; bottom: 0; left: 0; right: 0; height: 1px; z-index: 20;
            background: linear-gradient(90deg, transparent, rgba(224,80,80,.3), transparent);
        }

        /* ── Layout ── */
        #app { display: flex; flex-direction: column; min-height: 100vh; position: relative; z-index: 10; }

        /* ── Nav ── */
        nav {
            display: flex; justify-content: space-between; align-items: center;
            padding: 22px 56px; border-bottom: 1px solid #222;
        }
        .nav-logo { display: flex; align-items: center; gap: 12px; }
        .nav-logo-icon { font-size: 20px; color: #C8A97E; }
        .nav-logo-text { font-size: 16px; letter-spacing: .22em; color: #fafafa; }
        .nav-status {
            display: flex; align-items: center; gap: 8px;
            font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: #555;
        }
        .dot-red {
            width: 6px; height: 6px; border-radius: 50%; background: #e05050;
            animation: blink 1.2s ease-in-out infinite;
        }

        /* ── Main ── */
        main {
            flex: 1; display: flex; align-items: center; justify-content: center;
            padding: 48px 16px;
        }
        .container { width: 100%; max-width: 480px; display: flex; flex-direction: column; align-items: center; }

        /* ── 503 number ── */
        .error-num-wrap { position: relative; margin-bottom: 24px; user-select: none; }
        .error-num {
            font-family: 'Playfair Display', serif;
            font-size: clamp(80px, 18vw, 130px);
            font-weight: 700; line-height: 1; letter-spacing: -4px;
            color: transparent; -webkit-text-stroke: 1px #333;
        }
        .error-num.layer-gold {
            position: absolute; inset: 0; -webkit-text-stroke: 1px #C8A97E;
            opacity: .15; animation: glitch1 3.5s infinite;
        }
        .error-num.layer-red {
            position: absolute; inset: 0; -webkit-text-stroke: 1px #e05050;
            opacity: .12; animation: glitch2 3.5s infinite;
        }

        /* ── Eyebrow ── */
        .eyebrow {
            display: flex; align-items: center; gap: 8px;
            color: #e05050; font-size: 10px; letter-spacing: .22em; text-transform: uppercase;
            margin-bottom: 16px;
        }

        /* ── Heading ── */
        h1 {
            font-family: 'Playfair Display', serif;
            font-size: clamp(22px, 4vw, 30px); font-weight: 700; line-height: 1.1;
            text-align: center; margin-bottom: 12px; color: #f5f5f0;
        }
        h1 em { font-style: italic; color: #C8A97E; }

        /* ── Description ── */
        .desc {
            font-size: 12px; color: #555; line-height: 1.75; letter-spacing: .04em;
            text-align: center; margin-bottom: 32px; max-width: 360px;
        }

        /* ── Status card ── */
        .status-card {
            width: 100%; background: #0d0d0d; border: 1px solid #222; margin-bottom: 20px;
        }
        .status-card-head {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px 20px; border-bottom: 1px solid #222;
            font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #444;
        }
        .status-rows { padding: 4px 20px 8px; }
        .status-row {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px 0; border-bottom: 1px solid #1f1f1f; font-size: 11px;
        }
        .status-row:last-child { border-bottom: none; }
        .status-row-label { color: #555; letter-spacing: .06em; }
        .status-ok     { color: #4ade80; }
        .status-error  { color: #e05050; }
        .status-check  { color: #444; }

        /* ── Buttons ── */
        .btn-primary {
            width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px;
            background: #C8A97E; color: #080808; font-size: 11px; letter-spacing: .15em;
            padding: 14px; font-family: 'DM Mono', monospace; border: none;
            transition: opacity .2s; margin-bottom: 20px;
        }
        .btn-primary:hover { opacity: .88; }
        .btn-primary:disabled { opacity: .55; cursor: default; }
        .btn-row { display: flex; gap: 12px; width: 100%; margin-top: 4px; }
        .btn-ghost {
            flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
            border: 1px solid #333; color: #888; font-size: 11px; letter-spacing: .12em;
            padding: 12px; font-family: 'DM Mono', monospace; background: none;
            transition: all .2s; text-decoration: none;
        }
        .btn-ghost:hover { border-color: #C8A97E; color: #C8A97E; }

        /* ── Countdown ── */
        .countdown-wrap {
            display: flex; flex-direction: column; align-items: center; gap: 10px;
            margin-bottom: 20px;
        }
        .countdown-ring { position: relative; width: 52px; height: 52px; }
        .countdown-ring svg { transform: rotate(-90deg); }
        .countdown-num {
            position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
            font-size: 13px; color: #C8A97E;
        }
        .countdown-label { font-size: 10px; color: #444; letter-spacing: .18em; text-transform: uppercase; }

        /* ── Incident box ── */
        .incident {
            width: 100%; margin-top: 20px; border: 1px solid #222;
            background: #0d0d0d; padding: 16px 20px;
            display: flex; align-items: flex-start; gap: 12px;
        }
        .incident-icon { font-size: 16px; color: #C8A97E; flex-shrink: 0; margin-top: 2px; }
        .incident-title { font-size: 11px; color: #fafafa; letter-spacing: .06em; margin-bottom: 4px; }
        .incident-body { font-size: 11px; color: #444; line-height: 1.7; letter-spacing: .04em; }
        .incident-body span { color: #555; }

        /* ── Footer ── */
        footer {
            display: flex; align-items: center; justify-content: space-between;
            padding: 18px 56px; border-top: 1px solid #222;
        }
        .footer-logo { font-size: 13px; letter-spacing: .2em; color: #C8A97E; }
        .footer-copy  { font-size: 10px; color: #444; letter-spacing: .08em; }

        /* ── Spinner ── */
        .spinner {
            width: 14px; height: 14px; border: 2px solid #080808;
            border-top-color: transparent; border-radius: 50%;
            animation: spin .7s linear infinite;
        }

        /* ── Glitch text ── */
        .glitch-text { display: inline; }

        /* ── Keyframes ── */
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100%{ opacity:1; } 50%{ opacity:.2; } }
        @keyframes glitch1 {
            0%,90%,100%{ transform:translate(0,0); clip-path:none; }
            91%{ transform:translate(-3px,1px);  clip-path:inset(20% 0 60% 0); }
            93%{ transform:translate(3px,-1px);  clip-path:inset(60% 0 10% 0); }
            95%{ transform:translate(0,0); clip-path:none; }
        }
        @keyframes glitch2 {
            0%,88%,100%{ transform:translate(0,0); clip-path:none; }
            89%{ transform:translate(4px,2px);   clip-path:inset(40% 0 40% 0); }
            91%{ transform:translate(-4px,-2px); clip-path:inset(10% 0 80% 0); }
            93%{ transform:translate(0,0); clip-path:none; }
        }
        @keyframes dash {
            to { stroke-dashoffset: 0; }
        }

        @media (max-width: 640px) {
            nav, footer { padding-left: 24px; padding-right: 24px; }
        }
    </style>
</head>
<body>

<canvas id="canvas"></canvas>
<div class="glow"></div>
<div class="grain"></div>
<div class="scanlines"></div>
<div class="bottom-line"></div>

<div id="app">

    <nav>
        <div class="nav-logo">
            <span class="nav-logo-icon">◈</span>
            <span class="nav-logo-text">ARCHIVAL X</span>
        </div>
        <div class="nav-status">
            <span class="dot-red"></span>
            Serveur indisponible
        </div>
    </nav>

    <main>
        <div class="container">

            <!-- 503 number -->
            <div class="error-num-wrap">
                <div class="error-num">503</div>
                <div class="error-num layer-gold">503</div>
                <div class="error-num layer-red">503</div>
            </div>

            <!-- Eyebrow -->
            <div class="eyebrow">
                <span class="dot-red"></span>
                Connexion interrompue
            </div>

            <!-- Title -->
            <h1>
                Le serveur est
                <em id="glitch-word">indisponible</em>
            </h1>

            <!-- Description -->
            <p class="desc">
                La connexion au serveur ARCHIVAL X a été perdue. Vos données sont en sécurité.
                La plateforme sera de nouveau accessible sous peu.
            </p>

            <!-- Status card -->
            <div class="status-card">
                <div class="status-card-head">
                    <span>Diagnostic système</span>
                    <span id="attempt-label" style="color:#333">Tentative #1</span>
                </div>
                <div class="status-rows">
                    <div class="status-row">
                        <span class="status-row-label">API serveur</span>
                        <span id="status-api" class="status-check">◌ Vérification…</span>
                    </div>
                    <div class="status-row">
                        <span class="status-row-label">Base de données</span>
                        <span id="status-db" class="status-check">◌ Vérification…</span>
                    </div>
                    <div class="status-row">
                        <span class="status-row-label">Réseau / CDN</span>
                        <span id="status-cdn" class="status-check">◌ Vérification…</span>
                    </div>
                </div>
            </div>

            <!-- Retry button -->
            <button class="btn-primary" id="retry-btn" onclick="manualRetry()">
                ↺ Réessayer maintenant
            </button>

            <!-- Countdown -->
            <div class="countdown-wrap" id="countdown-wrap">
                <div class="countdown-ring">
                    <svg viewBox="0 0 52 52" width="52" height="52">
                        <circle cx="26" cy="26" r="22" fill="none" stroke="#222" stroke-width="2"/>
                        <circle id="countdown-arc" cx="26" cy="26" r="22" fill="none"
                            stroke="#C8A97E" stroke-width="2"
                            stroke-dasharray="138.2" stroke-dashoffset="138.2"
                            style="transition: stroke-dashoffset 1s linear"/>
                    </svg>
                    <div class="countdown-num" id="countdown-num">30</div>
                </div>
                <span class="countdown-label" id="countdown-label">Nouvelle tentative dans 30s</span>
            </div>

            <!-- Ghost buttons -->
            <div class="btn-row">
                <a href="/" class="btn-ghost">← Accueil</a>
                <a href="mailto:support@ya-consulting.ci" class="btn-ghost">✉ Support</a>
            </div>

            <!-- Incident box -->
            <div class="incident">
                <span class="incident-icon">◈</span>
                <div>
                    <div class="incident-title">Incident en cours</div>
                    <div class="incident-body" id="incident-time">
                        Détecté · nos équipes travaillent à la résolution.
                    </div>
                </div>
            </div>

        </div>
    </main>

    <footer>
        <span class="footer-logo">◈ ARCHIVAL X</span>
        <span class="footer-copy">© 2026 YA Consulting</span>
    </footer>
</div>

<script>
// ── Date ────────────────────────────────────────────────────────────────────────

const now   = new Date();
const dateF = now.toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' });
const timeF = now.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
document.getElementById('incident-time').innerHTML =
    `Détecté le <span>${dateF}</span> à <span>${timeF}</span>. Nos équipes travaillent à la résolution.`;

// ── Status checks (simulated — replace with real fetch) ─────────────────────────

let attempt = 1;

function runDiagnostic() {
    const api = document.getElementById('status-api');
    const db  = document.getElementById('status-db');
    const cdn = document.getElementById('status-cdn');

    [api, db, cdn].forEach(el => {
        el.className = 'status-check';
        el.textContent = '◌ Vérification…';
    });

    // CDN likely OK even when server is down
    setTimeout(() => {
        cdn.className  = 'status-ok';
        cdn.textContent = '● En ligne';
    }, 700);

    // Real check: try to reach a lightweight endpoint
    // Replace '/api/ping' with your actual health-check endpoint
    setTimeout(() => {
        fetch('/api/ping', { method:'GET', signal: AbortSignal.timeout(3000) })
            .then(r => {
                if (r.ok) {
                    api.className   = 'status-ok';
                    api.textContent = '● En ligne';
                    db.className    = 'status-ok';
                    db.textContent  = '● En ligne';
                    // Server back online — reload
                    setTimeout(() => window.location.reload(), 800);
                } else throw new Error();
            })
            .catch(() => {
                api.className   = 'status-error';
                api.textContent = '✕ Hors ligne';
                setTimeout(() => {
                    db.className   = 'status-error';
                    db.textContent = '✕ Hors ligne';
                }, 400);
            });
    }, 900);
}

runDiagnostic();

// ── Countdown ───────────────────────────────────────────────────────────────────

const TOTAL = 30;
const circumference = 2 * Math.PI * 22; // ≈ 138.2
let remaining = TOTAL;
let countdownInterval;

function startCountdown() {
    remaining = TOTAL;
    const arc   = document.getElementById('countdown-arc');
    const num   = document.getElementById('countdown-num');
    const label = document.getElementById('countdown-label');
    const wrap  = document.getElementById('countdown-wrap');

    wrap.style.display = 'flex';

    clearInterval(countdownInterval);
    countdownInterval = setInterval(() => {
        remaining--;
        const pct = (TOTAL - remaining) / TOTAL;
        arc.style.strokeDashoffset = circumference * (1 - pct);
        num.textContent   = remaining;
        label.textContent = `Nouvelle tentative dans ${remaining}s`;

        if (remaining <= 0) {
            clearInterval(countdownInterval);
            autoRetry();
        }
    }, 1000);
}

startCountdown();

// ── Retry logic ──────────────────────────────────────────────────────────────────

function setRetrying(val) {
    const btn  = document.getElementById('retry-btn');
    const wrap = document.getElementById('countdown-wrap');
    if (val) {
        btn.disabled   = true;
        btn.innerHTML  = '<span class="spinner"></span> Reconnexion en cours…';
        wrap.style.display = 'none';
        clearInterval(countdownInterval);
    } else {
        btn.disabled   = false;
        btn.innerHTML  = '↺ Réessayer maintenant';
        startCountdown();
    }
}

function autoRetry() {
    attempt++;
    document.getElementById('attempt-label').textContent = `Tentative #${attempt}`;
    setRetrying(true);
    setTimeout(() => { runDiagnostic(); setRetrying(false); }, 1500);
}

function manualRetry() {
    attempt++;
    document.getElementById('attempt-label').textContent = `Tentative #${attempt}`;
    setRetrying(true);
    setTimeout(() => { runDiagnostic(); setRetrying(false); }, 1500);
}

// ── Glitch text effect ───────────────────────────────────────────────────────────

const glitchEl   = document.getElementById('glitch-word');
const glitchBase = 'indisponible';
const glitchChars = '█▓▒░⣿◈⬡◉▣✕○◌';

function doGlitch() {
    const idx = Math.floor(Math.random() * glitchBase.length);
    const arr = glitchBase.split('');
    arr[idx]  = glitchChars[Math.floor(Math.random() * glitchChars.length)];
    glitchEl.textContent = arr.join('');
    setTimeout(() => { glitchEl.textContent = glitchBase; }, 80 + Math.random() * 120);
    setTimeout(doGlitch, 900 + Math.random() * 2500);
}
setTimeout(doGlitch, 1200);

// ── Canvas animation ─────────────────────────────────────────────────────────────

const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
let animId;

function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const colors = ['#C8A97E','#7E9BC8','#C87E9B','#555'];
const particles = Array.from({ length: 20 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: 24 + Math.random() * 50,
    opacity: 0.03 + Math.random() * 0.07,
    speedX: (Math.random() - 0.5) * 0.3,
    speedY: (Math.random() - 0.5) * 0.3,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.006,
    color: colors[Math.floor(Math.random() * colors.length)],
    type: Math.floor(Math.random() * 3),
    glitch: 0,
    glitchTimer: Math.random() * 200,
}));

function drawBadge(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha  = p.opacity * (p.glitch > 0 ? 0.4 : 1);
    ctx.strokeStyle  = p.color;
    ctx.lineWidth    = p.glitch > 0 ? 0.5 : 1;
    const s = p.size;

    if (p.type === 0) {
        const w = s * 0.7, h = s;
        ctx.beginPath();
        if (p.glitch > 0) {
            ctx.moveTo(-w/2,-h/2); ctx.lineTo(w/2-8,-h/2);
            ctx.moveTo(w/2,-h/2+8); ctx.lineTo(w/2,h/2);
            ctx.moveTo(w/2,h/2); ctx.lineTo(-w/2,h/2);
        } else {
            ctx.roundRect(-w/2,-h/2,w,h,2);
        }
        ctx.stroke();
        ctx.beginPath(); ctx.arc(0,-h/2+7,4,0,Math.PI*2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-w/2+8,0); ctx.lineTo(p.glitch>0?0:w/2-8,0);
        ctx.globalAlpha = p.opacity * 0.4; ctx.stroke();
    } else if (p.type === 1) {
        ctx.beginPath();
        ctx.moveTo(0,-s/2); ctx.lineTo(s/2,0); ctx.lineTo(0,s/2); ctx.lineTo(-s/2,0);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0,0,s/6,0,p.glitch>0?Math.PI:Math.PI*2); ctx.stroke();
    } else {
        ctx.beginPath();
        for (let i=0;i<6;i++) {
            const skip = p.glitch>0 && i===2;
            const a = (Math.PI/3)*i - Math.PI/6;
            const x = (s/2)*Math.cos(a), y = (s/2)*Math.sin(a);
            if (i===0||skip) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        if (!p.glitch) ctx.closePath();
        ctx.stroke();
    }
    ctx.restore();
}

function animate() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p => {
        p.x += p.speedX; p.y += p.speedY; p.rotation += p.rotSpeed;
        if (p.x < -80) p.x = canvas.width+80;
        if (p.x > canvas.width+80) p.x = -80;
        if (p.y < -80) p.y = canvas.height+80;
        if (p.y > canvas.height+80) p.y = -80;
        p.glitchTimer--;
        if (p.glitchTimer <= 0) {
            p.glitch = p.glitch > 0 ? 0 : Math.random() > 0.6 ? 1 : 0;
            p.glitchTimer = 30 + Math.random() * 180;
        }
        drawBadge(p);
    });
    animId = requestAnimationFrame(animate);
}
animate();
</script>
</body>
</html>
