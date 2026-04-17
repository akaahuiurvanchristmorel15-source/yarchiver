import { Head } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";

// ─── Animated Canvas ───────────────────────────────────────────────────────────

function DisconnectedCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
         
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            return;
        }

        let animId: number;

        const resize = () => {
            canvas.width  = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        // Broken / glitching badge particles
        interface Particle {
            x: number; y: number; size: number;
            opacity: number; speedX: number; speedY: number;
            rotation: number; rotSpeed: number;
            color: string; type: number;
            glitch: number; glitchTimer: number;
        }

        const colors = ["#C8A97E", "#7E9BC8", "#C87E9B", "var(--muted-foreground)"];
        const particles: Particle[] = Array.from({ length: 20 }, () => ({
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

        const drawBadge = (p: Particle) => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = p.opacity * (p.glitch > 0 ? 0.4 : 1);
            ctx.strokeStyle = p.color;
            ctx.lineWidth   = p.glitch > 0 ? 0.5 : 1;
            const s = p.size;

            if (p.type === 0) {
                const w = s * 0.7, h = s;
                ctx.beginPath();
                // Broken rectangle — skip one side when glitching

                if (p.glitch > 0) {
                    ctx.moveTo(-w/2, -h/2); ctx.lineTo(w/2-8, -h/2);
                    ctx.moveTo(w/2, -h/2+8); ctx.lineTo(w/2, h/2);
                    ctx.moveTo(w/2, h/2); ctx.lineTo(-w/2, h/2);
                } else {
                    ctx.roundRect(-w/2, -h/2, w, h, 2);
                }

                ctx.stroke();
                ctx.beginPath(); ctx.arc(0, -h/2+7, 4, 0, Math.PI*2); ctx.stroke();
                // Broken line
                ctx.beginPath(); ctx.moveTo(-w/2+8, 0); ctx.lineTo(p.glitch>0 ? 0 : w/2-8, 0);
                ctx.globalAlpha = p.opacity * 0.4; ctx.stroke();
            } else if (p.type === 1) {
                ctx.beginPath();
                ctx.moveTo(0, -s/2); ctx.lineTo(s/2, 0); ctx.lineTo(0, s/2); ctx.lineTo(-s/2, 0);
                ctx.closePath(); ctx.stroke();
                // Broken inner circle (only partial when glitching)
                ctx.beginPath();
                ctx.arc(0, 0, s/6, 0, p.glitch>0 ? Math.PI : Math.PI*2);
                ctx.stroke();
            } else {
                ctx.beginPath();
                
                for (let i = 0; i < 6; i++) {
                    const skip = p.glitch > 0 && i === 2;
                    const a = (Math.PI/3)*i - Math.PI/6;
                    const x = (s/2)*Math.cos(a), y = (s/2)*Math.sin(a);

                    if (i === 0 || skip) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                if (p.glitch === 0) ctx.closePath();

                ctx.stroke();
            }

            ctx.restore();
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.x += p.speedX; p.y += p.speedY; p.rotation += p.rotSpeed;

                if (p.x < -80) p.x = canvas.width+80; if (p.x > canvas.width+80) p.x = -80;

                if (p.y < -80) p.y = canvas.height+80; if (p.y > canvas.height+80) p.y = -80;

                p.glitchTimer--;

                if (p.glitchTimer <= 0) {
                    p.glitch = p.glitch > 0 ? 0 : Math.random() > 0.6 ? 1 : 0;
                    p.glitchTimer = 30 + Math.random() * 180;
                }

                drawBadge(p);
            });
            animId = requestAnimationFrame(animate);
        };
        animate();

        return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
    }, []);

    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

// ─── Glitch text effect ────────────────────────────────────────────────────────

function GlitchText({ text }: { text: string }) {
    const [glitched, setGlitched] = useState(text);

    useEffect(() => {
        const chars = "█▓▒░⣿⠿◈⬡◉▣✕○◌";
        let t: ReturnType<typeof setTimeout>;
        const glitch = () => {
            const idx   = Math.floor(Math.random() * text.length);
            const count = 1 + Math.floor(Math.random() * 2);
            const arr   = text.split("");

            for (let i = 0; i < count; i++) {
                const pos = (idx + i) % text.length;
                arr[pos]  = chars[Math.floor(Math.random() * chars.length)];
            }

            setGlitched(arr.join(""));
            setTimeout(() => setGlitched(text), 80 + Math.random() * 120);
            t = setTimeout(glitch, 800 + Math.random() * 2400);
        };
        t = setTimeout(glitch, 1200);

        return () => clearTimeout(t);
    }, [text]);

    return <span>{glitched}</span>;
}

// ─── Retry countdown ───────────────────────────────────────────────────────────

function RetryCountdown({ seconds, onRetry }: { seconds: number; onRetry: () => void }) {
    const [remaining, setRemaining] = useState(seconds);

    useEffect(() => {

        if (remaining <= 0) { 
            onRetry(); 
            
            return; 
        }

        const t = setTimeout(() => setRemaining(v => v - 1), 1000);
        
        return () => clearTimeout(t);
    }, [remaining]);

    const pct = ((seconds - remaining) / seconds) * 100;

    return (
        <div className="flex flex-col items-center gap-3">
            {/* Arc progress */}
            <div className="relative w-14 h-14">
                <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                    <circle cx="28" cy="28" r="24" fill="none" stroke="var(--border)" strokeWidth="2" />
                    <circle cx="28" cy="28" r="24" fill="none" stroke="#C8A97E" strokeWidth="2"
                        strokeDasharray={`${2 * Math.PI * 24}`}
                        strokeDashoffset={`${2 * Math.PI * 24 * (1 - pct / 100)}`}
                        style={{ transition: "stroke-dashoffset 1s linear" }} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[13px] text-[#C8A97E] font-mono">{remaining}</span>
                </div>
            </div>
            <span className="text-[10px] text-[var(--muted-foreground)] tracking-[0.2em] uppercase">
                Nouvelle tentative dans {remaining}s
            </span>
        </div>
    );
}

// ─── Status indicator ──────────────────────────────────────────────────────────

function StatusRow({ label, ok }: { label: string; ok: boolean | null }) {
    return (
        <div className="flex items-center justify-between py-2.5 border-b border-[var(--border)] last:border-0">
            <span className="text-[11px] text-[var(--muted-foreground)] tracking-wide">{label}</span>
            <span className="text-[10px] tracking-widest flex items-center gap-1.5"
                style={{ color: ok === null ? "var(--muted-foreground)" : ok ? "var(--success)" : "var(--error)" }}>
                {ok === null ? "◌ Vérification…" : ok ? "● En ligne" : "✕ Hors ligne"}
            </span>
        </div>
    );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

export default function ServerDown() {
    const [retrying, setRetrying]   = useState(false);
    const [attempt,  setAttempt]    = useState(1);
    const [autoKey,  setAutoKey]    = useState(0);
    const [statuses, setStatuses]   = useState<{ api: boolean|null; db: boolean|null; cdn: boolean|null }>({
        api: null, db: null, cdn: null,
    });

    // Simulate status checks
    useEffect(() => {
        const t1 = setTimeout(() => setStatuses(s => ({ ...s, api: false })), 900);
        const t2 = setTimeout(() => setStatuses(s => ({ ...s, db:  false })), 1400);
        const t3 = setTimeout(() => setStatuses(s => ({ ...s, cdn: true  })), 700);
        return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }, [attempt]);

    const handleRetry = () => {
        setRetrying(true);
        setStatuses({ api: null, db: null, cdn: null });
        setAttempt(v => v + 1);
        // In real app: window.location.reload() or router.visit(route)
        setTimeout(() => {
            setRetrying(false);
            setAutoKey(v => v + 1); // reset countdown
            setStatuses({ api: false, db: false, cdn: true });
        }, 1800);
    };

    return (
        <>
            <Head title="Serveur indisponible — Archival-x" />



            <div className="relative min-h-screen bg-[var(--background)] text-[var(--foreground)] font-mono overflow-hidden flex flex-col">

                {/* Canvas */}
                <DisconnectedCanvas />

                {/* Radial red glow — center */}
                <div className="fixed inset-0 pointer-events-none z-0"
                    style={{ background: "radial-gradient(ellipse 50% 45% at 50% 50%, rgba(224,80,80,.05) 0%, transparent 70%)" }} />

                {/* Grain */}
                <div className="fixed inset-0 pointer-events-none z-0 opacity-50"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")` }} />

                {/* Scan-line overlay */}
                <div className="fixed inset-0 pointer-events-none z-0"
                    style={{
                        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,.06) 2px, rgba(0,0,0,.06) 4px)",
                        backgroundSize: "100% 4px",
                    }} />

                {/* Nav */}
                <nav className="relative z-10 flex justify-between items-center px-6 md:px-14 py-6 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <span className="text-xl" style={{ color: "#C8A97E" }}>◈</span>
                        <span className="text-base tracking-[0.22em] text-[var(--foreground)]">BADGR</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-[var(--muted-foreground)] tracking-[0.18em] uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--error)]"
                            style={{ animation: "blink 1.2s ease-in-out infinite" }} />
                        Serveur indisponible
                    </div>
                </nav>

                {/* Main */}
                <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
                    <div className="w-full max-w-[480px] flex flex-col items-center">

                        {/* Error code — big glitchy display */}
                        <div className="relative mb-6 select-none">
                            <div
                                className="font-['Playfair_Display'] font-bold leading-none text-center"
                                style={{
                                    fontSize: "clamp(80px, 18vw, 130px)",
                                    color: "transparent",
                                    WebkitTextStroke: "1px var(--textGray)",
                                    letterSpacing: "-4px",
                                }}
                            >
                                503
                            </div>
                            {/* Glitch layers */}
                            <div
                                className="absolute inset-0 font-['Playfair_Display'] font-bold leading-none text-center"
                                style={{
                                    fontSize: "clamp(80px, 18vw, 130px)",
                                    color: "transparent",
                                    WebkitTextStroke: "1px #C8A97E",
                                    opacity: 0.15,
                                    letterSpacing: "-4px",
                                    animation: "glitch1 3.5s infinite",
                                }}
                            >
                                503
                            </div>
                            <div
                                className="absolute inset-0 font-['Playfair_Display'] font-bold leading-none text-center"
                                style={{
                                    fontSize: "clamp(80px, 18vw, 130px)",
                                    color: "transparent",
                                    WebkitTextStroke: "1px var(--error)",
                                    opacity: 0.12,
                                    letterSpacing: "-4px",
                                    animation: "glitch2 3.5s infinite",
                                }}
                            >
                                503
                            </div>
                        </div>

                        {/* Eyebrow */}
                        <div className="flex items-center gap-2 text-[var(--error)] text-[10px] tracking-[0.22em] uppercase mb-4">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--error)]"
                                style={{ animation: "blink 1.2s ease-in-out infinite" }} />
                            Connexion interrompue
                        </div>

                        {/* Title */}
                        <h1
                            className="text-[clamp(22px,4vw,30px)] font-bold leading-tight text-center mb-3"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Le serveur est{" "}
                            <em className="italic text-[#C8A97E]">
                                <GlitchText text="indisponible" />
                            </em>
                        </h1>

                        {/* Description */}
                        <p className="text-[12px] text-[var(--muted-foreground)] leading-relaxed tracking-wide text-center mb-8 max-w-sm">
                            La connexion au serveur BADGR a été perdue. Vos données sont en sécurité.
                            La plateforme sera de nouveau accessible sous peu.
                        </p>

                        {/* Status card */}
                        <div className="w-full bg-[var(--card)] border border-[var(--border)] mb-6">
                            <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)]">
                                <span className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-foreground)]">Diagnostic système</span>
                                <span className="text-[10px] text-[var(--foreground)] tracking-widest">Tentative #{attempt}</span>
                            </div>
                            <div className="px-5 py-2">
                                <StatusRow label="API serveur"       ok={statuses.api} />
                                <StatusRow label="Base de données"   ok={statuses.db}  />
                                <StatusRow label="Réseau / CDN"      ok={statuses.cdn} />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="w-full flex flex-col items-center gap-5">
                            {/* Manual retry */}
                            <button
                                onClick={handleRetry}
                                disabled={retrying}
                                className="w-full flex items-center justify-center gap-3 bg-[#C8A97E] text-[var(--background)] text-[11px] tracking-[0.15em] py-4 font-mono hover:opacity-90 active:opacity-80 transition-opacity disabled:opacity-60"
                            >
                                {retrying ? (
                                    <>
                                        <span className="w-3.5 h-3.5 border-2 border-[var(--background)] border-t-transparent rounded-full"
                                            style={{ animation: "spin .7s linear infinite" }} />
                                        Reconnexion en cours…
                                    </>
                                ) : (
                                    <>↺ Réessayer maintenant</>
                                )}
                            </button>

                            {/* Auto-retry countdown */}
                            {!retrying && (
                                <RetryCountdown
                                    key={autoKey}
                                    seconds={30}
                                    onRetry={handleRetry}
                                />
                            )}

                            {/* Secondary actions */}
                            <div className="flex gap-4 w-full">
                                <a
                                    href="/"
                                    className="flex-1 flex items-center justify-center gap-2 border border-[var(--border)] text-[var(--muted-foreground)] text-[11px] tracking-widest py-3 hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all"
                                >
                                    ← Accueil
                                </a>
                                <a
                                    href="mailto:support@ya-consulting.ci"
                                    className="flex-1 flex items-center justify-center gap-2 border border-[var(--border)] text-[var(--muted-foreground)] text-[11px] tracking-widest py-3 hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all"
                                >
                                    ✉ Contacter le support
                                </a>
                            </div>
                        </div>

                        {/* Incident info */}
                        <div className="w-full mt-6 border border-[var(--border)] bg-[var(--input)] px-5 py-4">
                            <div className="flex items-start gap-3">
                                <span className="text-[#C8A97E] text-lg flex-shrink-0 mt-0.5">◈</span>
                                <div>
                                    <div className="text-[11px] text-[var(--foreground)] tracking-wide mb-1">Incident en cours</div>
                                    <div className="text-[11px] text-[var(--muted-foreground)] leading-relaxed tracking-wide">
                                        Détecté le{" "}
                                        <span className="text-[var(--muted-foreground)]">
                                            {new Date().toLocaleDateString("fr-FR", { day:"numeric", month:"long", year:"numeric" })}
                                        </span>
                                        {" "}à{" "}
                                        <span className="text-[var(--muted-foreground)]">
                                            {new Date().toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" })}
                                        </span>
                                        . Nos équipes travaillent à la résolution.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="relative z-10 flex items-center justify-between px-6 md:px-14 py-5 border-t border-[var(--border)]">
                    <span className="text-[11px] tracking-[0.2em] text-[#C8A97E]">◈ BADGR</span>
                    <span className="text-[10px] text-[var(--foreground)] tracking-wide">© 2025 YA Consulting</span>
                </footer>

                {/* Bottom glow line */}
                <div className="fixed bottom-0 left-0 right-0 h-px z-20"
                    style={{ background: "linear-gradient(90deg, transparent, rgba(224,80,80,.3), transparent)" }} />

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap');

                    @keyframes spin  { to { transform: rotate(360deg); } }
                    @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:.2; } }

                    @keyframes glitch1 {
                        0%,90%,100% { transform: translate(0,0); clip-path: none; }
                        91%  { transform: translate(-3px, 1px); clip-path: inset(20% 0 60% 0); }
                        93%  { transform: translate(3px, -1px); clip-path: inset(60% 0 10% 0); }
                        95%  { transform: translate(0, 0); clip-path: none; }
                    }
                    @keyframes glitch2 {
                        0%,88%,100% { transform: translate(0,0); clip-path: none; }
                        89%  { transform: translate(4px, 2px);  clip-path: inset(40% 0 40% 0); }
                        91%  { transform: translate(-4px,-2px); clip-path: inset(10% 0 80% 0); }
                        93%  { transform: translate(0,0); clip-path: none; }
                    }
                `}</style>
            </div>
        </>
    );
}
