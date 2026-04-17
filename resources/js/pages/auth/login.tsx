import { Head, Link, useForm } from "@inertiajs/react";
import { LogIn, UserPlus, User, AlertTriangle, ShieldAlert, FolderLock } from "lucide-react";
import { useState, useEffect, useRef } from "react";

// ─── Animated Canvas Background ────────────────────────────────────────────────

function BadgeParticlesCanvas() {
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

        interface Particle {
            x: number; y: number;
            size: number; opacity: number;
            speedX: number; speedY: number;
            rotation: number; rotSpeed: number;
            color: string; type: number;
        }

        const colors = ["#C8A97E", "#7E9BC8", "#C87E9B", "#9BC87E"];
        const particles: Particle[] = Array.from({ length: 18 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: 28 + Math.random() * 50,
            opacity: 0.04 + Math.random() * 0.08,
            speedX: (Math.random() - 0.5) * 0.3,
            speedY: (Math.random() - 0.5) * 0.3,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.007,
            color: colors[Math.floor(Math.random() * colors.length)],
            type: Math.floor(Math.random() * 3),
        }));

        const drawBadge = (p: Particle) => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.globalAlpha = p.opacity;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.2;

            const s = p.size;
            if (p.type === 0) {
                const w = s * 0.7, h = s;
                ctx.beginPath();
                ctx.roundRect(-w / 2, -h / 2, w, h, 3);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, -h / 2 + 8, 4, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(-w / 2 + 8, 0);
                ctx.lineTo(w / 2 - 8, 0);
                ctx.globalAlpha = p.opacity * 0.5;
                ctx.stroke();
            } else if (p.type === 1) {
                ctx.beginPath();
                ctx.moveTo(0, -s / 2);
                ctx.lineTo(s / 2, 0);
                ctx.lineTo(0, s / 2);
                ctx.lineTo(-s / 2, 0);
                ctx.closePath();
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, s / 6, 0, Math.PI * 2);
                ctx.stroke();
            } else {
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 3) * i - Math.PI / 6;
                    const x = (s / 2) * Math.cos(angle);
                    const y = (s / 2) * Math.sin(angle);
                    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.stroke();
            }
            ctx.restore();
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p) => {
                p.x += p.speedX;
                p.y += p.speedY;
                p.rotation += p.rotSpeed;
                if (p.x < -80) p.x = canvas.width + 80;
                if (p.x > canvas.width + 80) p.x = -80;
                if (p.y < -80) p.y = canvas.height + 80;
                if (p.y > canvas.height + 80) p.y = -80;
                drawBadge(p);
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

// ─── Login Page ─────────────────────────────────────────────────────────────────

export default function Login() {
    const [showPass, setShowPass] = useState(false);
    const [shake, setShake] = useState(false);
    const [blockedModal, setBlockedModal] = useState<{ isOpen: boolean, type: 'en_attente' | 'inactif', message: string }>({ isOpen: false, type: 'en_attente', message: '' });

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    useEffect(() => {
        if (errors.email) {
            const isPending = errors.email.includes("en attente");
            const isInactive = errors.email.includes("désactivé");
            if (isPending || isInactive) {
                setBlockedModal({
                    isOpen: true,
                    type: isPending ? 'en_attente' : 'inactif',
                    message: errors.email
                });
                clearErrors('email'); // On efface l'erreur inline puisqu'on montre le modal
            }
        }
    }, [errors.email]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setBlockedModal((prev) => ({ ...prev, isOpen: false }));

        if (!data.email || !data.password) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
            return;
        }
        post("/login", {
            onError: (err) => {
                if (!err.email || (!err.email.includes("en attente") && !err.email.includes("désactivé"))) {
                    setShake(true);
                    setTimeout(() => setShake(false), 500);
                }
            },
        });
    };

    return (
        <>
            <Head title="ARCHIVAL-X — Connexion" />

            <div className="relative min-h-screen bg-[var(--background)] text-[var(--foreground)] font-mono overflow-hidden flex flex-col">

                {/* Canvas animation */}
                <BadgeParticlesCanvas />

                {/* Radial glow */}
                <div
                    className="fixed inset-0 pointer-events-none z-0"
                    style={{
                        background:
                            "radial-gradient(ellipse 55% 50% at 50% 45%, rgba(200,169,126,0.06) 0%, transparent 70%)",
                    }}
                />

                {/* Grain */}
                <div
                    className="fixed inset-0 pointer-events-none z-10 opacity-50"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`,
                    }}
                />

                {/* Nav */}
                <nav className="relative z-20 flex justify-between items-center px-6 md:px-14 py-6 border-b border-[var(--border)]">
                    <Link href="/" className="flex items-center gap-3 no-underline">
                        <span className="text-2xl text-[#C8A97E]"><FolderLock /></span>
                        <span className="text-lg tracking-[0.25em] text-[var(--foreground)]">ARCHIVAL-X</span>
                    </Link>
                    <div className="text-xs text-[var(--muted-foreground)] tracking-widest">
                        <p>
                            {/* non-responsive */}
                            <span className="hidden md:block flex items-center gap-1">Pas encore de compte ?{"  "}
                                <Link href="/register">
                                    <span className="hidden md:block text-[#C8A97E] hover:underline transition-all cursor-pointer duration-100" >S'inscrire</span>
                                </Link>
                            </span>
                        </p>
                        <Link href="/register">
                            {/* responsive */}
                            <span className="md:hidden text-[#C8A97E]/60 hover:text-[#C8A97E] cursor-pointer duration-100 flex items-center gap-2">S'inscrire <UserPlus /></span>
                        </Link>
                    </div>
                </nav>

                {/* Main */}
                <main className="relative z-20 flex-1 flex items-center justify-center px-4 py-12">
                    <div className="w-full max-w-[440px]">

                        {/* Header */}
                        <div className="text-center mb-10">
                            {/* Animated logo badge */}
                            <div className="flex justify-center mb-7">
                                <div
                                    className="w-14 h-14 border border-[#C8A97E] flex items-center justify-center text-[#C8A97E] text-2xl"
                                    style={{ animation: "badgePulse 3s ease-in-out infinite" }}
                                >
                                    <FolderLock />
                                </div>
                            </div>

                            <div className="inline-flex items-center gap-2 text-[#C8A97E] text-[11px] tracking-[0.2em] uppercase mb-4">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A97E]" />
                                Accès à votre espace
                            </div>

                            <h1
                                className="text-[clamp(40px,5vw,40px)] font-bold leading-[1.1] text-[var(--foreground)]"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Bon retour
                                <br />
                                <em className="text-[#C8A97E]" style={{ fontStyle: "italic" }}>
                                    parmi nous.
                                </em>
                            </h1>
                        </div>

                        {/* Card */}
                        <div
                            className="bg-[var(--card)] border border-[var(--border)] p-8 md:p-10"
                            style={{
                                animation: shake ? "shake 0.45s ease" : "none",
                            }}
                        >
                            <form onSubmit={handleSubmit} noValidate>

                                {/* Super Admin Access */}
                                <div className="grid grid-cols-1 gap-3 mb-8">
                                    {/* connexion super admin */}
                                    <Link
                                        href="/super-admin/login"
                                        className="bg-[#e05050] rounded-lg flex items-center justify-center gap-2 border border-[var(--border)] py-3 text-xs font-bold text-white tracking-widest hover:border-[#C8A97E]/60 hover:text-[#e05050] hover:bg-[#e05050]/50 transition-all group no-underline"
                                    >
                                        CONNEXION SUPER ADMIN
                                        <span className="w-4 h-4 flex items-center justify-center text-[16px] font-bold text-white group-hover:text-[#e05050]/50 transition-colors">
                                            <User />
                                        </span>
                                    </Link>
                                </div>

                                {/* Divider */}
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="flex-1 h-px bg-[var(--border)]" />
                                    <span className="text-[11px] text-[var(--foreground)] tracking-widest uppercase">ou</span>
                                    <div className="flex-1 h-px bg-[var(--border)]" />
                                </div>

                                {/* Email */}
                                <div className="mb-5">
                                    <label className="block text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase mb-2">
                                        Adresse e-mail
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="sophie@exemple.com"
                                        value={data.email}
                                        onChange={(e) => setData("email", e.target.value)}
                                        autoComplete="email"
                                        className={[
                                            "w-full bg-[var(--background)] text-[var(--foreground)] text-[13px] font-mono",
                                            "border px-4 py-3 outline-none tracking-wide",
                                            "placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic transition-colors",
                                            errors.email
                                                ? "border-[#e05]"
                                                : "border-[var(--border)] focus:border-[#C8A97E]",
                                        ].join(" ")}
                                    />
                                    {errors.email && (
                                        <p className="text-[12px] text-[#e05] mt-1.5 tracking-wide">{errors.email}</p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="mb-3">
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="text-[13px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase">
                                            Mot de passe
                                        </label>
                                        <Link
                                            href="/forgot-password"
                                            className="text-[13px] text-[#C8A97E] tracking-wide hover:underline"
                                        >
                                            Mot de passe oublié ?
                                        </Link>
                                    </div>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            type={showPass ? "text" : "password"}
                                            placeholder="••••••••"
                                            value={data.password}
                                            onChange={(e) => setData("password", e.target.value)}
                                            autoComplete="current-password"
                                            className={[
                                                "w-full bg-[var(--background)] text-[var(--foreground)] text-[13px] font-mono",
                                                "border px-4 py-3 pr-12 outline-none tracking-widest",
                                                "placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic placeholder:tracking-widest transition-colors",
                                                errors.password
                                                    ? "border-[#e05]"
                                                    : "border-[var(--border)] focus:border-[#C8A97E]",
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
                                        <p className="text-[13px] text-[#e05] mt-1.5 tracking-wide">{errors.password}</p>
                                    )}
                                </div>

                                {/* Remember me */}
                                <label className="flex items-center gap-3 mb-8 cursor-pointer group select-none">
                                    <div
                                        className="w-4 h-4 border flex items-center justify-center transition-all flex-shrink-0"
                                        style={{
                                            borderColor: data.remember ? "#C8A97E" : "var(--border)",
                                            backgroundColor: data.remember ? "rgba(200,169,126,0.15)" : "transparent",
                                        }}
                                        onClick={() => setData("remember", !data.remember)}
                                    >
                                        {data.remember && (
                                            <span className="text-[#C8A97E] text-[10px] leading-none">✓</span>
                                        )}
                                    </div>
                                    <span className="text-[13px] text-[var(--muted-foreground)] tracking-wide">
                                        Se souvenir de moi
                                    </span>
                                </label>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#C8A97E] text-[var(--foreground)] text-[13px] tracking-[0.15em] py-4 font-mono hover:bg-[#fff] hover:text-[#C8A97E] hover:border hover:border-[#C8A97E] transition-all duration-200 flex items-center justify-center"
                                >
                                    {processing ? (
                                        <>
                                            <span
                                                className="w-4 h-4 border border-[var(--foreground)] border-t-transparent rounded-full"
                                                style={{ animation: "spin 0.8s linear infinite" }}
                                            />
                                            Connexion en cours…
                                        </>
                                    ) : (
                                        <>
                                            Se connecter
                                            <span className="text-base">→</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* Footer */}
                        <p className="text-center text-[11px] text-[var(--foreground)] mt-7 tracking-wide">
                            © 2026 Archival-x — Vos données sont protégées
                        </p>
                    </div>
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <svg className="w-64 h-64" viewBox="0 0 100 100" fill="none" stroke="#C8A97E" strokeWidth="0.5">
                            <circle cx="50" cy="50" r="40" />
                            <circle cx="50" cy="50" r="30" strokeDasharray="2 4" />
                            <path d="M50 0 L50 100 M0 50 L100 50" strokeOpacity="0.2" />
                        </svg>
                    </div>
                </main>

                {/* --- Blocked Account Modal --- */}
                {blockedModal.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setBlockedModal(prev => ({ ...prev, isOpen: false }))}></div>
                        <div className="relative w-full max-w-md bg-[var(--card)] border border-[var(--border)] p-8 font-mono overflow-hidden">
                            {/* Decorative modal elements */}
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#C8A97E] to-transparent"></div>

                            <div className="flex flex-col items-center text-center">
                                <div className="w-16 h-16 rounded-full border border-[#C8A97E]/30 bg-[#C8A97E]/10 flex items-center justify-center mb-6 text-[#C8A97E]">
                                    {blockedModal.type === 'en_attente' ? <AlertTriangle className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8" />}
                                </div>
                                <h3 className="text-xl text-[var(--foreground)] mb-2 font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                                    Accès restreint
                                </h3>
                                <p className="text-[13px] text-[#aaa] leading-relaxed mb-8 tracking-wide">
                                    {blockedModal.message}
                                </p>

                                <button
                                    onClick={() => setBlockedModal(prev => ({ ...prev, isOpen: false }))}
                                    className="px-8 py-2.5 border border-[#C8A97E]/50 text-[#C8A97E] text-[11px] tracking-[0.2em] uppercase hover:bg-[#C8A97E]/10 transition-all focus:outline-none"
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer line */}
                <div
                    className="h-1 w-full relative z-20"
                    style={{
                        background: "linear-gradient(90deg, transparent, #C8A97E40, transparent)",
                    }}
                />

                {/* Decorative bottom line */}
                <div
                    className="fixed bottom-0 left-0 right-0 h-px z-20"
                    style={{
                        background: "linear-gradient(90deg, transparent, #C8A97E40, transparent)",
                    }}
                />

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap');

                    @keyframes badgePulse {
                        0%, 100% { box-shadow: 0 0 0 0 rgba(200,169,126,0); transform: scale(1); }
                        50%       { box-shadow: 0 0 0 10px rgba(200,169,126,0.1); transform: scale(1.04); }
                    }
                    @keyframes shake {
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
