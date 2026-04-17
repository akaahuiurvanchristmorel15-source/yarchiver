<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Accès refusé — ARCHIVAL X</title>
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

        /* ── Canvas / overlays ── */
        #canvas { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
        .glow {
            position: fixed; inset: 0; pointer-events: none; z-index: 0;
            background: radial-gradient(ellipse 50% 45% at 50% 50%, rgba(200,169,126,.05) 0%, transparent 70%);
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
            background: linear-gradient(90deg, transparent, rgba(200,169,126,.25), transparent);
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
        .dot-amber {
            width: 6px; height: 6px; border-radius: 50%; background: #C8A97E;
            animation: blink 1.4s ease-in-out infinite;
        }

        /* ── Main ── */
        main {
            flex: 1; display: flex; align-items: center; justify-content: center;
            padding: 48px 16px;
        }
        .container { width: 100%; max-width: 500px; display: flex; flex-direction: column; align-items: center; }

        /* ── 403 number ── */
        .error-num-wrap { position: relative; margin-bottom: 24px; user-select: none; }
        .error-num {
            font-family: 'Playfair Display', serif;
            font-size: clamp(80px, 18vw, 130px);
            font-weight: 700; line-height: 1; letter-spacing: -4px;
            color: transparent; -webkit-text-stroke: 1px #333;
        }
        .error-num.layer-gold {
            position: absolute; inset: 0; -webkit-text-stroke: 1px #C8A97E;
            opacity: .18; animation: glitch1 4s infinite;
        }
        .error-num.layer-amber {
            position: absolute; inset: 0; -webkit-text-stroke: 1px #fbbf24;
            opacity: .1; animation: glitch2 4s infinite;
        }

        /* ── Eyebrow ── */
        .eyebrow {
            display: flex; align-items: center; gap: 8px;
            color: #C8A97E; font-size: 10px; letter-spacing: .22em; text-transform: uppercase;
            margin-bottom: 16px;
        }

        /* ── Heading ── */
        h1 {
            font-family: 'Playfair Display', serif;
            font-size: clamp(22px, 4vw, 30px); font-weight: 700; line-height: 1.15;
            text-align: center; margin-bottom: 12px; color: #f5f5f0;
        }
        h1 em { font-style: italic; color: #C8A97E; }

        /* ── Description ── */
        .desc {
            font-size: 12px; color: #555; line-height: 1.75; letter-spacing: .04em;
            text-align: center; margin-bottom: 32px; max-width: 380px;
        }

        /* ── Clearance card ── */
        .clearance-card {
            width: 100%; background: #0d0d0d; border: 1px solid #222; margin-bottom: 20px;
        }
        .clearance-card-head {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px 20px; border-bottom: 1px solid #222;
            font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #444;
        }
        .clearance-rows { padding: 4px 20px 8px; }
        .clearance-row {
            display: flex; justify-content: space-between; align-items: center;
            padding: 10px 0; border-bottom: 1px solid #1f1f1f; font-size: 11px;
        }
        .clearance-row:last-child { border-bottom: none; }
        .row-label  { color: #555; letter-spacing: .06em; }
        .row-ok     { color: #4ade80; }
        .row-denied { color: #e05050; }
        .row-amber  { color: #C8A97E; }

        /* ── Buttons ── */
        .btn-primary {
            width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px;
            background: #C8A97E; color: #080808; font-size: 11px; letter-spacing: .15em;
            padding: 14px; font-family: 'DM Mono', monospace; border: none;
            transition: opacity .2s; margin-bottom: 12px; text-decoration: none;
        }
        .btn-primary:hover { opacity: .88; }
        .btn-row { display: flex; gap: 12px; width: 100%; }
        .btn-ghost {
            flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
            border: 1px solid #333; color: #888; font-size: 11px; letter-spacing: .12em;
            padding: 12px; font-family: 'DM Mono', monospace; background: none;
            transition: all .2s; text-decoration: none;
        }
        .btn-ghost:hover { border-color: #C8A97E; color: #C8A97E; }

        /* ── Notice box ── */
        .notice {
            width: 100%; margin-top: 20px; border: 1px solid #222;
            background: #0d0d0d; padding: 16px 20px;
            display: flex; align-items: flex-start; gap: 12px;
        }
        .notice-icon { font-size: 16px; color: #C8A97E; flex-shrink: 0; margin-top: 2px; }
        .notice-title { font-size: 11px; color: #fafafa; letter-spacing: .06em; margin-bottom: 4px; }
        .notice-body  { font-size: 11px; color: #444; line-height: 1.7; letter-spacing: .04em; }
        .notice-body span { color: #555; }

        /* ── Stamp ── */
        .stamp {
            margin: 24px 0 8px;
            border: 2px solid rgba(200,169,126,.2);
            padding: 10px 28px;
            font-size: 11px; letter-spacing: .3em; text-transform: uppercase;
            color: rgba(200,169,126,.35);
            transform: rotate(-2deg);
            display: inline-block;
        }

        /* ── Footer ── */
        footer {
            display: flex; align-items: center; justify-content: space-between;
            padding: 18px 56px; border-top: 1px solid #222;
        }
        .footer-logo { font-size: 13px; letter-spacing: .2em; color: #C8A97E; }
        .footer-copy  { font-size: 10px; color: #444; letter-spacing: .08em; }

        /* ── Keyframes ── */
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
    </nav>

    <main>
        <div class="container">

            <!-- 403 number -->
            <div class="error-num-wrap">
                <div class="error-num">403</div>
                <div class="error-num layer-gold">403</div>
                <div class="error-num layer-amber">403</div>
            </div>

            <!-- Eyebrow -->
            <div class="eyebrow">
                <span class="dot-amber"></span>
                Autorisation insuffisante
            </div>

            <!-- Title -->
            <h1>
                Document <em>confidentiel</em>
            </h1>

            <!-- Description -->
            <p class="desc">
                {{ $exception->getMessage() ?: 'Ce document est classé confidentiel ou stratégique. Votre niveau d\'habilitation ne permet pas d\'y accéder.' }}
            </p>

            <!-- Clearance card -->
            <div class="clearance-card">
                <div class="clearance-card-head">
                    <span>Vérification des habilitations</span>
                    <span style="color:#444;font-size:9px">{{ now()->format('d/m/Y · H:i') }}</span>
                </div>
                <div class="clearance-rows">
                    <div class="clearance-row">
                        <span class="row-label">Identité vérifiée</span>
                        <span class="row-ok">● Confirmée</span>
                    </div>
                    <div class="clearance-row">
                        <span class="row-label">Niveau d'accès</span>
                        <span class="row-amber">◈ Employe</span>
                    </div>
                    <div class="clearance-row">
                        <span class="row-label">Habilitation requise</span>
                        <span class="row-denied">✕ Direction / Admin</span>
                    </div>
                    <div class="clearance-row">
                        <span class="row-label">Accès au document</span>
                        <span class="row-denied">✕ Refusé</span>
                    </div>
                </div>
            </div>

            <!-- Stamp -->
            <div class="stamp">Confidentiel — accès restreint</div>

            <!-- Actions -->
            <div style="width:100%;margin-top:24px;">
                <a href="javascript:history.back()" class="btn-primary">
                    ← Retour à la page précédente
                </a>
                <div class="btn-row">
                    <a href="/dashboard" class="btn-ghost">⬡ Tableau de bord</a>
                    <a href="/documents" class="btn-ghost">◈ Archives</a>
                </div>
            </div>

            <!-- Notice -->
            <div class="notice">
                <span class="notice-icon">◈</span>
                <div>
                    <div class="notice-title">Besoin d'accéder à ce document&nbsp;?</div>
                    <div class="notice-body">
                        Contactez votre <span>administrateur système</span> ou la
                        <span>Direction</span> pour demander une élévation de vos droits d'accès.
                        Toute tentative d'accès non autorisée est enregistrée.
                    </div>
                </div>
            </div>

        </div>
    </main>

    <footer>
        <span class="footer-copy">© 2026 YA Consulting</span>
    </footer>
</div>

<script>
// ── Particle canvas ──────────────────────────────────────────────────────────────
(function () {
    const canvas = document.getElementById('canvas');
    const ctx    = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    function init() {
        particles = Array.from({ length: 30 }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            r: Math.random() * 1.2 + .3,
            dx: (Math.random() - .5) * .18,
            dy: (Math.random() - .5) * .18,
            a: Math.random() * .25 + .04,
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200,169,126,${p.a})`;
            ctx.fill();
            p.x += p.dx; p.y += p.dy;
            if (p.x < 0 || p.x > W) p.dx *= -1;
            if (p.y < 0 || p.y > H) p.dy *= -1;
        });
        requestAnimationFrame(draw);
    }

    resize(); init(); draw();
    window.addEventListener('resize', () => { resize(); init(); });
})();
</script>

</body>
</html>
