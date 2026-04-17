import { Head, Link, useForm } from "@inertiajs/react";
import { Shield, ArrowLeft, Lock } from "lucide-react";
import { useState, useEffect, useRef } from "react";

// ─── Animated Background ────────────────────────────────────────────────────────

function SuperAdminCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        interface Node {
            x: number; y: number;
            vx: number; vy: number;
            radius: number;
            opacity: number;
        }

        const nodes: Node[] = Array.from({ length: 24 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            radius: 1.5 + Math.random() * 2,
            opacity: 0.15 + Math.random() * 0.3,
        }));

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw connections
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 160) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(180,40,40,${0.06 * (1 - dist / 160)})`;
                        ctx.lineWidth = 0.8;
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();
                    }
                }
            }

            // Draw nodes
            nodes.forEach((n) => {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
                if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

                ctx.beginPath();
                ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(200,50,50,${n.opacity})`;
                ctx.fill();
            });

            animId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

// ─── Super Admin Login Page ──────────────────────────────────────────────────────

export default function SuperAdminLogin() {
    const [showPass, setShowPass] = useState(false);
    const [showKey, setShowKey] = useState(false);
    const [shake, setShake] = useState(false);
    const [scanLine, setScanLine] = useState(0);

    const { data, setData, post, processing, errors } = useForm({
        secret_key: "",
        password: "",
    });

    // Scanline animation
    useEffect(() => {
        const interval = setInterval(() => {
            setScanLine((v) => (v >= 100 ? 0 : v + 0.5));
        }, 16);
        
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!data.secret_key || !data.password) {
            setShake(true);
            setTimeout(() => setShake(false), 500);

            return;
        }

        post("/super-admin/login", {
            onError: () => {
                setShake(true);
                setTimeout(() => setShake(false), 500);
            },
        });
    };

    return (
        <>
            <Head title="ARCHIVAL-X — Accès Super Admin" />

            <div className="sa-page relative min-h-screen text-[var(--foreground)] font-mono overflow-hidden flex flex-col">

                    {/* Page background */}
                    <div className="fixed inset-0 z-0" style={{
                        background: "linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(245,245,240,1) 40%, rgba(255,255,255,1) 100%)",
                    }} />

                    {/* Animated canvas */}
                    <SuperAdminCanvas />

                    {/* Radial glow */}
                    <div className="fixed inset-0 pointer-events-none z-0" style={{
                        background: "radial-gradient(ellipse 60% 55% at 50% 45%, rgba(200,169,126,0.12) 0%, transparent 70%)",
                    }} />

                    {/* Scanline effect */}
                    <div
                        className="fixed inset-0 pointer-events-none z-10"
                        style={{
                            background: `linear-gradient(to bottom, transparent ${scanLine - 1}%, rgba(0,0,0,0.025) ${scanLine}%, transparent ${scanLine + 1}%)`,
                        }}
                    />

                    {/* Grain */}
                <div className="fixed inset-0 pointer-events-none z-10 opacity-40" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E")`,
                }} />

                {/* Top security bar */}
                <div className="relative z-20 w-full border-b border-[var(--border)] bg-white/80 backdrop-blur-sm">
                    <div className="flex items-center justify-between px-6 md:px-14 py-4">
                        <Link href="/login" className="flex items-center gap-2 text-[#C8A97E]/70 hover:text-[#C8A97E] text-xs tracking-widest transition-colors group">
                            <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                            RETOUR
                        </Link>

                        <div className="flex items-center gap-3">
                            <span className="text-2xl" style={{ color: "#C8A97E" }}>◈</span>
                            <span className="text-sm tracking-[0.3em] text-[var(--foreground)]/60">ARCHIVAL-X</span>
                        </div>

                        {/* Security indicator */}
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#C8A97E] sa-blink" />
                            <span className="text-[10px] text-[#C8A97E]/60 tracking-widest uppercase hidden md:block">Accès Restreint</span>
                        </div>
                    </div>
                </div>

                {/* Main */}
                <main className="relative z-20 flex-1 flex items-center justify-center px-4 py-12">
                    <div className="w-full max-w-[420px]">

                        {/* Header */}
                        <div className="text-center mb-10">
                            {/* Shield icon */}
                            <div className="flex justify-center mb-7">
                                <div className="relative">
                                    <div
                                        className="w-16 h-16 border border-[#C8A97E]/60 flex items-center justify-center sa-shield-pulse"
                                        style={{ background: "rgba(200,169,126,0.08)" }}
                                    >
                                        <Shield className="w-7 h-7 text-[#C8A97E]" />
                                    </div>
                                    {/* Corner accents */}
                                    <div className="absolute -top-1 -left-1 w-3 h-3 border-t border-l border-[#C8A97E]/40" />
                                    <div className="absolute -top-1 -right-1 w-3 h-3 border-t border-r border-[#C8A97E]/40" />
                                    <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b border-l border-[#C8A97E]/40" />
                                    <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b border-r border-[#C8A97E]/40" />
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2 text-[#C8A97E] text-[11px] tracking-[0.2em] uppercase mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A97E] sa-blink" />
                                Zone d'accès ultra-restreint
                            </div>

                            <h1
                                className="text-[clamp(30px,4vw,34px)] font-bold leading-[1.15] text-[var(--foreground)]"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Connexion
                                <br />
                                <em className="text-[#C8A97E]" style={{ fontStyle: "italic" }}>
                                    Super Admin
                                </em>
                            </h1>

                            <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide mt-3">
                                Accès unique et exclusif — un seul administrateur système
                            </p>
                        </div>

                        {/* Card */}
                        <div
                            className="border border-[var(--border)] p-8 md:p-10 relative"
                            style={{
                                background: "rgba(255,255,255,0.92)",
                                animation: shake ? "saShake 0.45s ease" : "none",
                            }}
                        >
                            {/* Top accent bar */}
                            <div className="absolute top-0 left-0 right-0 h-px" style={{
                                background: "linear-gradient(90deg, transparent, rgba(200,169,126,0.38), transparent)",
                            }} />

                            {/* Warning banner */}
                            <div className="flex items-center gap-2 border border-[#C8A97E]/20 bg-[#C8A97E]/5 px-3 py-2.5 mb-7">
                                <Lock className="w-3 h-3 text-[#C8A97E]/60 flex-shrink-0" />
                                <p className="text-[15px] text-[#C8A97E] tracking-wide leading-relaxed">
                                    Cette interface est réservée au super administrateur système.
                                    Toute tentative non autorisée est enregistrée.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} noValidate>

                                {/* Secret Key */}
                                <div className="mb-5">
                                    <label className="block text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase mb-2">
                                        Clé d'identification secrète
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="secret_key"
                                            type={showKey ? "text" : "password"}
                                            placeholder="XXXX-XXXX-XXXX-XXXX"
                                            value={data.secret_key}
                                            onChange={(e) => setData("secret_key", e.target.value)}
                                            autoComplete="off"
                                            className={[
                                                "w-full bg-[var(--input)] text-[var(--foreground)] text-[12px] font-mono",
                                                "border px-4 py-3 pr-12 outline-none tracking-widest",
                                                "placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic transition-colors",
                                                errors.secret_key
                                                    ? "border-[#C8A97E]"
                                                    : "border-[var(--border)] focus:border-[#C8A97E]/60",
                                            ].join(" ")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowKey((v) => !v)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] text-lg hover:text-[#C8A97E] transition-colors"
                                        >
                                            {showKey ? "◎" : "○"}
                                        </button>
                                    </div>
                                    {errors.secret_key && (
                                        <p className="text-[11px] text-[#C8A97E] mt-1.5 tracking-wide flex items-center gap-1">
                                            <span>⚠</span> {errors.secret_key}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="mb-8">
                                    <label className="block text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase mb-2">
                                        Mot de passe administrateur
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="sa_password"
                                            type={showPass ? "text" : "password"}
                                            placeholder="••••••••••••"
                                            value={data.password}
                                            onChange={(e) => setData("password", e.target.value)}
                                            autoComplete="off"
                                            className={[
                                                "w-full bg-[var(--input)] text-[var(--foreground)] text-[12px] font-mono",
                                                "border px-4 py-3 pr-12 outline-none tracking-widest",
                                                "placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic placeholder:tracking-widest transition-colors",
                                                errors.password
                                                    ? "border-[#C8A97E]"
                                                    : "border-[var(--border)] focus:border-[#C8A97E]/60",
                                            ].join(" ")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass((v) => !v)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] text-lg hover:text-[#C8A97E] transition-colors"
                                        >
                                            {showPass ? "◎" : "○"}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-[11px] text-[#C8A97E] mt-1.5 tracking-wide flex items-center gap-1">
                                            <span>⚠</span> {errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    id="sa-login-btn"
                                    type="submit"
                                    disabled={processing}
                                    className="w-full text-[var(--foreground)] text-xs tracking-[0.15em] py-4 font-mono transition-all flex items-center justify-center gap-3 disabled:opacity-60 relative overflow-hidden group"
                                    style={{
                                        background: "linear-gradient(135deg, rgba(200,169,126,1), rgba(200,169,126,0.95), rgba(200,169,126,1))",
                                        backgroundSize: "200% 100%",
                                    }}
                                >
                                    {/* Hover shimmer */}
                                    <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{
                                        background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.08), transparent)",
                                    }} />

                                    {processing ? (
                                        <>
                                            <span
                                                className="w-4 h-4 border border-[#f5f5f0] border-t-transparent rounded-full relative z-10"
                                                style={{ animation: "spin 0.8s linear infinite" }}
                                            />
                                            <span className="relative z-10">Vérification en cours…</span>
                                        </>
                                    ) : (
                                        <>
                                            <Shield className="w-4 h-4 relative z-10" />
                                            <span className="relative z-10">ACCÉDER AU SYSTÈME</span>
                                            <span className="text-base relative z-10">→</span>
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Bottom accent */}
                            <div className="absolute bottom-0 left-0 right-0 h-px" style={{
                                background: "linear-gradient(90deg, transparent, rgba(200,169,126,0.18), transparent)",
                            }} />
                        </div>

                        {/* Footer */}
                        <p className="text-center text-[10px] text-[var(--muted-foreground)] mt-6 tracking-widest uppercase">
                            Archival-X — Accès Niveau Système — {new Date().getFullYear()}
                        </p>
                    </div>
                </main>

                {/* Bottom security line */}
                <div className="fixed bottom-0 left-0 right-0 h-px z-20" style={{
                    background: "linear-gradient(90deg, transparent, rgba(200,169,126,0.25), transparent)",
                }} />

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap');

                    .sa-page {
                        font-family: 'DM Mono', monospace;
                    }

                    @keyframes saBlink {
                        0%, 100% { opacity: 1; }
                        50%       { opacity: 0.2; }
                    }
                    .sa-blink {
                        animation: saBlink 1.8s ease-in-out infinite;
                    }

                    @keyframes saShieldPulse {
                        0%, 100% { box-shadow: 0 0 0 0 rgba(200,169,126,0); }
                        50%       { box-shadow: 0 0 0 12px rgba(200,169,126,0.08); }
                    }
                    .sa-shield-pulse {
                        animation: saShieldPulse 2.5s ease-in-out infinite;
                    }

                    @keyframes saShake {
                        0%, 100% { transform: translateX(0); }
                        15%      { transform: translateX(-6px); }
                        30%      { transform: translateX(6px); }
                        45%      { transform: translateX(-4px); }
                        60%      { transform: translateX(4px); }
                        75%      { transform: translateX(-2px); }
                        90%      { transform: translateX(2px); }
                    }

                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </div>
        </>
    );
}
