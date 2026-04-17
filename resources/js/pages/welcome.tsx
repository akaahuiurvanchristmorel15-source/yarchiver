import { Head, Link } from "@inertiajs/react";
import { Folder, FileArchive, LogIn, UserPlus, ShieldCheck, Archive, Search, Activity, FolderLock } from "lucide-react";
import { useState, useEffect, useRef } from "react";

// ─── Animations ────────────────────────────────────────────────────────────────

function useScrollReveal(options = {}) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                if (ref.current) observer.unobserve(ref.current);
            }
        }, { threshold: 0.1, ...options });

        if (ref.current) observer.observe(ref.current);

        return () => { if (ref.current) { observer.unobserve(ref.current); } };
    }, [options]);

    return { ref, isVisible };
}

function Reveal({ children, delay = 0, className = "", direction = "up" }: { children: React.ReactNode, delay?: number, className?: string, direction?: "up" | "left" | "right" | "none" | "3d" | "scale" }) {
    const { ref, isVisible } = useScrollReveal();

    let hiddenClass = "opacity-0 translate-y-16 scale-95 blur-[8px]"; // Default ultra
    let visibleClass = "opacity-100 translate-y-0 translate-x-0 scale-100 blur-0";

    if (direction === "left") hiddenClass = "opacity-0 translate-x-16 scale-95 blur-[4px]";
    if (direction === "right") hiddenClass = "opacity-0 -translate-x-16 scale-95 blur-[4px]";
    if (direction === "scale") hiddenClass = "opacity-0 scale-90 blur-[10px]";
    if (direction === "none") hiddenClass = "opacity-0 blur-[4px]";
    if (direction === "3d") hiddenClass = "opacity-0"; // handled in style

    return (
        <div
            ref={ref}
            className={`transition-all duration-[1200ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${isVisible ? visibleClass : hiddenClass} ${className}`}
            style={{
                transitionDelay: `${delay}ms`,
                perspective: direction === '3d' ? '1200px' : 'none',
                transformStyle: 'preserve-3d',
                ...(direction === '3d' && !isVisible ? { transform: 'translateY(100px) rotateX(25deg) scale(0.9)', filter: 'blur(10px)' } : {}),
                ...(direction === '3d' && isVisible ? { transform: 'translateY(0) rotateX(0) scale(1)', filter: 'blur(0)' } : {})
            }}
        >
            {children}
        </div>
    );
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const features = [
    {
        icon: ShieldCheck,
        glyph: "◈",
        title: "Sécurité et contrôle d'accès",
        desc: "Organisez facilement tous vos documents numériques dans un espace centralisé.",
    },
    {
        icon: Archive,
        glyph: "⬡",
        title: "Gestion intelligente des archives",
        desc: "Organisez facilement tous vos documents numériques dans un espace centralisé.",
    },
    {
        icon: Search,
        glyph: "◉",
        title: "Recherche rapide et efficace",
        desc: "Retrouvez vos fichiers en quelques secondes grâce à un moteur de recherche performant.",
    },
    {
        icon: Activity,
        glyph: "▣",
        title: "Suivi et journal des activités",
        desc: "Gardez un contrôle total sur toutes les actions effectuées dans le système.",
    },
];

const Docs = [
    { name: "PDF - DOC", role: "Documents", color: "var(--secondary)", accent: "var(--text)" },
    { name: "CSV - Excel - Powerpoint", role: "Tableurs", color: "var(--secondary)", accent: "var(--offWhite)" },
    { name: `TXT ${features[1].glyph} PNG ${features[1].glyph} SVG ${features[1].glyph} JPG ${features[1].glyph} ZIP ${features[1].glyph} RAR`, role: "Images et archives", color: "var(--accent)", accent: "var(--offWhite)" },
];

const marqueeItems = [
    "Pourquoi utiliser notre solution ?", features[0].glyph,
    "Notre logiciel de gestion des archives permet aux entreprises de centraliser tous leurs documents numériques, d’assurer leur sécurité et de faciliter leur accès à tout moment.",
    features[0].glyph
];

const modalsContent: Record<string, { title: string; content: React.ReactNode }> = {
    "Confidentialité": {
        title: "Politique de Confidentialité",
        content: (
            <>
                <p><strong>1. Collecte des données :</strong> Nous collectons uniquement les informations nécessaires au fonctionnement d'ARCHIVAL-X (nom, email, rôle administratif).</p>
                <p><strong>2. Protection :</strong> Vos documents stockés sont cryptés et inaccessibles sans une habilitation formelle correspondante. Vos données ne sont jamais vendues à des tiers.</p>
                <p><strong>3. Conservation :</strong> Les journaux d'activité sont conservés à des fins d'audit de sécurité pendant une durée déterminée par votre administrateur système.</p>
            </>
        )
    },
    "Conditions": {
        title: "Conditions d'utilisation",
        content: (
            <>
                <p>En utilisant ARCHIVAL-X, vous vous engagez à respecter les conditions suivantes :</p>
                <p><strong>- Usage professionnel :</strong> La plateforme est strictement réservée à l'archivage de documents dans un cadre professionnel.</p>
                <p><strong>- Sécurité :</strong> Le partage de vos identifiants est interdit et chaque action est journalisée sous votre responsabilité.</p>
                <p><strong>- Disponibilité :</strong> Nous nous efforçons d'assurer une disponibilité de 99.9%, cependant YA Consulting ne saurait être tenu responsable des pertes liées à l'indisponibilité du réseau.</p>
            </>
        )
    },
    "Contact": {
        title: "Nous contacter",
        content: (
            <>
                <p>Pour toute question technique, demande d'habilitation supplémentaire ou signalement d'un dysfonctionnement, notre centre de support est à votre écoute.</p>
                <div className="bg-[var(--backgroundDarker)] p-4 border border-[var(--border)] mt-4">
                    <p className="font-bold mb-2">Support Technique :</p>
                    <p className="text-[var(--primary)] font-mono mb-1">support@ya-consulting.ci</p>
                    <p className="font-mono">+225 00 00 00 00</p>
                </div>
            </>
        )
    },
    "À propos": {
        title: "À propos d'ARCHIVAL-X",
        content: (
            <>
                <p>ARCHIVAL-X est la solution moderne et sécurisée pour gérer le patrimoine documentaire de votre organisation.</p>
                <p>Développé par <strong>YA Consulting</strong>, ce système garantit la pérennité, la sécurité et la consultation ultra-rapide de vos documents, grâce à un puissant moteur d'indexation et à une hiérarchie stricte des habilitations.</p>
                <p className="text-[11px] text-[var(--gray)] mt-4 uppercase tracking-widest font-mono">Version 1.0.0 — Build 2026</p>
            </>
        )
    }
};

// ─── Interactive Background ──────────────────────────────────────────────────────
function InteractiveBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animId: number;
        let particles: any[] = [];
        const mouse = { x: -1000, y: -1000 };

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        };

        const initParticles = () => {
            particles = [];
            const numParticles = Math.floor((canvas.width * canvas.height) / 10000); // Slightly more particles

            // Palette colors (Primary, Secondary, Accent)
            const colors = [
                { r: 200, g: 169, b: 126 }, // #C8A97E
                { r: 126, g: 155, b: 200 }, // #7E9BC8
                { r: 200, g: 126, b: 155 }  // #C87E9B
            ];

            for (let i = 0; i < numParticles; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    size: Math.random() * 3 + 1.5, // Bigger particles
                    color: colors[i % colors.length]
                });
            }
        };

        const handleMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };

        const handleMouseLeave = () => {
            mouse.x = -1000;
            mouse.y = -1000;
        };

        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", handleMouseMove);
        document.body.addEventListener("mouseleave", handleMouseLeave);

        resize();

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, index) => {
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around edges
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                // Repel from mouse slightly
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    p.x -= dx * 0.015;
                    p.y -= dy * 0.015;
                }

                // Interaction lines
                for (let j = index + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx2 = p.x - p2.x;
                    const dy2 = p.y - p2.y;
                    const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

                    if (dist2 < 150) { // Connect from further away to see more lines
                        ctx.beginPath();
                        const grad = ctx.createLinearGradient(p.x, p.y, p2.x, p2.y);
                        // Increase opacity to 0.7 max
                        grad.addColorStop(0, `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${(1 - dist2 / 150) * 0.7})`);
                        grad.addColorStop(1, `rgba(${p2.color.r}, ${p2.color.g}, ${p2.color.b}, ${(1 - dist2 / 150) * 0.7})`);
                        ctx.strokeStyle = grad;
                        ctx.lineWidth = 1.5; // Thicker lines
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                        ctx.lineWidth = 1; // Reset
                    }
                }

                // Lines connecting to mouse
                if (dist < 200) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, ${(1 - dist / 200) * 0.9})`;
                    ctx.lineWidth = 2; // Thicker mouse lines
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                    ctx.lineWidth = 1;
                }

                // Draw dots (fully opaque)
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.color.r}, ${p.color.g}, ${p.color.b}, 1)`;
                ctx.fill();
            });

            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", handleMouseMove);
            document.body.removeEventListener("mouseleave", handleMouseLeave);
        };
    }, []);

    return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-100 mix-blend-multiply" />;
}

// ─── Component ─────────────────────────────────────────────────────────────────

function MouseGlow() {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const move = (e: MouseEvent) => {
            if (ref.current) {
                ref.current.style.transform = `translate3d(${e.clientX - 300}px, ${e.clientY - 300}px, 0)`;
            }
        };
        window.addEventListener('mousemove', move, { passive: true });

        return () => window.removeEventListener('mousemove', move);
    }, []);

    return (
        <div
            ref={ref}
            className="fixed top-0 left-0 w-[600px] h-[600px] bg-[var(--primary)]/10 rounded-full pointer-events-none blur-[100px] z-0 mix-blend-multiply transition-none ease-out"
        />
    );
}

export default function Welcome() {
    const [activeDocs, setActiveDocs] = useState(0);
    const [activeModal, setActiveModal] = useState<string | null>(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveDocs((prev) => (prev + 1) % Docs.length);
        }, 2800);

        return () => clearInterval(interval);
    }, []);

    // Parallax & Mouse Global Listener
    useEffect(() => {
        const handleScroll = () => {
            document.documentElement.style.setProperty('--scroll', `${window.scrollY}px`);
        };
        const handleMouseMove = (e: MouseEvent) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;
            document.documentElement.style.setProperty('--mouse-x', `${x}`);
            document.documentElement.style.setProperty('--mouse-y', `${y}`);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    return (
        <>
            <Head title="ARCHIVAL-X — Gestion des archives" />

            <style>
                {`
:root {
  --primary: #C8A97E;
  --secondary: #7E9BC8;
  --accent: #C87E9B;
  --background: #fff;
  --text: #000;
  --textLight: #333;
  --textGray: #666;
  --textDark: #999;
  --backgroundDark: #f5f5f0;
  --backgroundDarker: #e5e5e5;
  --backgroundDarkest: #d5d5d5;
  --border: #ccc;
  --hover: #aaa;
  --offWhite: #f5f5f0;
  --black: #000;
  --brown: #5a4a35;
  --gray: #666;
  --grayLight: #999;
  --grayDark: #333;
}

@keyframes growUp {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}

@keyframes drawLine {
  to { stroke-dashoffset: 0; }
}

.animate-drawLine {
  animation: drawLine 3s ease-in-out forwards 0.5s;
}

@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}

.text-shimmer {
  background: linear-gradient(90deg, var(--black) 0%, var(--primary) 50%, var(--black) 100%);
  background-size: 200% auto;
  color: transparent;
  -webkit-background-clip: text;
  background-clip: text;
  animation: shimmer 5s cubic-bezier(0.25, 1, 0.5, 1) infinite;
}

@keyframes glossSweep {
  0% { transform: translateX(-200%) skewX(-20deg); }
  100% { transform: translateX(300%) skewX(-20deg); }
}

.animate-gloss {
  position: absolute;
  top: 0; left: 0; width: 40%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent);
  animation: glossSweep 3.5s infinite 1s;
}
`}
            </style>

            <div className="relative min-h-screen bg-[var(--background)] text-[var(--textLight)] font-mono overflow-x-hidden">
                <MouseGlow />
                <InteractiveBackground />


                {/* Grain overlay */}
                <div
                    className="fixed inset-0 pointer-events-none z-50 opacity-60"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
                    }}
                />

                {/* ── Nav ──────────────────────────────────────────────────── */}
                <nav className="flex justify-between items-center px-6 md:px-16 py-6 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl text-[var(--primary)]"><FolderLock /></span>
                        <span className="text-lg tracking-[0.25em] text-[var(--primary)] font-bold">ARCHIVAL-X</span>
                    </div>
                    <div className="flex items-center gap-1 md:gap-6">
                        <Link href="/login" className="text-[15px] font-bold border border-[2px] border-[var(--primary)] text-[var(--primary)] text-xs tracking-widest px-5 py-2 rounded-md hover:bg-[var(--primary)] hover:text-[var(--background)] transition-all duration-200 cursor-pointer">
                            <span className="hidden md:block">Connexion</span>
                            <span className="md:hidden"><LogIn /></span>
                        </Link>
                        <Link href="/register" className="text-[15px] font-bold bg-[var(--primary)] text-[var(--background)] text-xs tracking-widest px-5 py-2 rounded-md hover:bg-[var(--background)] hover:text-[var(--primary)] hover:border-[var(--primary)] hover:border-[2px] hover:border-solid transition-all duration-200 cursor-pointer">
                            <span className="hidden md:block">Inscription</span>
                            <span className="md:hidden"><UserPlus /></span>
                        </Link>
                    </div>
                </nav>

                {/* ── Hero ─────────────────────────────────────────────────── */}
                <section className="flex flex-col lg:flex-row items-center justify-between gap-16 px-6 md:px-16 py-20 md:py-28 max-w-[1400px] mx-auto">

                    {/* Left */}
                    <Reveal direction="3d" className="flex-1 max-w-xl">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-3 text-[var(--primary)] text-[11px] tracking-[.18em] uppercase mb-7">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] inline-block" />
                            Gestion des archives
                        </div>

                        {/* Headline */}
                        <h1 className="font-display text-[clamp(40px,6vw,80px)] leading-[1.05] font-bold text-shimmer mb-7 w-fit">
                            Gérez vos archives
                            <br />
                            <em className="italic text-[var(--primary)] not-italic font-bold" style={{ fontStyle: "italic" }}>
                                en toute simplicité
                            </em>
                            <br />
                            et sécurité
                        </h1>

                        {/* Sub */}
                        <p className="text-[15px] leading-relaxed text-[var(--black)]/80 max-w-md mb-11 tracking-wide">
                            Une solution intelligente pour organiser, sécuriser et retrouver vos documents en quelques secondes.
                        </p>

                        {/* CTA Row */}
                        <div className="flex flex-wrap gap-4 items-center mb-14">
                            <Link href="/register" className="relative overflow-hidden group bg-[var(--primary)] rounded-lg font-bold text-[var(--background)] text-sm tracking-widest px-8 py-4 flex items-center gap-3 transition-transform hover:scale-[1.02] active:scale-95 font-mono shadow-[0_10px_30px_rgba(200,169,126,0.25)] hover:shadow-[0_15px_40px_rgba(200,169,126,0.35)]">
                                <div className="animate-gloss pointer-events-none" />
                                <span className="relative z-10 transition-transform group-hover:translate-x-1">Créer un compte</span>
                                <span className="text-base relative z-10 transform group-hover:translate-x-2 transition-transform">→</span>
                            </Link>
                            <Link href="/demo" className="bg-transparent text-[var(--textGray)] border border-[var(--border)] text-sm tracking-widest px-7 py-4 hover:border-[var(--hover)] hover:text-[var(--offWhite)] transition-all font-mono group">
                                <span className="relative z-10">demo gratuite</span>
                            </Link>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-10 border-t border-[var(--border)] pt-8">
                            {[
                                { val: "100+ ", label: "Documents archivés" },
                                { val: "50+ ", label: "Utilisateurs" },
                                { val: "< 1s", label: "Temps moyen" },
                            ].map((s) => (
                                <div key={s.label} className="flex flex-col gap-1">
                                    <span className="font-display  text-[28px] text-[var(--black)]">{s.val}</span>
                                    <span className="text-[11px] text-[var(--textDark)] tracking-[0.12em] uppercase">{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </Reveal>

                    {/* Right — archive Stage */}
                    <Reveal delay={200} direction="left" className="flex-1 flex flex-col items-center gap-8 perspective-[1200px]">
                        <div
                            className="relative w-[280px] h-[400px]"
                            style={{
                                transformStyle: 'preserve-3d',
                                transform: 'rotateY(calc(var(--mouse-x, 0) * 20deg)) rotateX(calc(var(--mouse-y, 0) * -20deg))',
                                transition: 'transform 0.1s ease-out'
                            }}
                        >
                            {Docs.map((b, i) => {
                                const isActive = i === activeDocs;
                                const isPrev = i === (activeDocs - 1 + Docs.length) % Docs.length;

                                return (
                                    <div
                                        key={i}
                                        className="absolute left-[10px] top-[10px] w-[260px] h-[380px] rounded-[4px] p-7 flex flex-col justify-between shadow-[0_40px_80px_rgba(225,225,225,0.6)] cursor-pointer"
                                        style={{
                                            backgroundColor: b.color,
                                            opacity: isActive ? 1 : isPrev ? 0.35 : 0.15,
                                            transform: isActive
                                                ? "translateY(0) scale(1) rotate(-2deg)"
                                                : isPrev
                                                    ? "translateY(60px) scale(0.92) rotate(3deg)"
                                                    : "translateY(100px) scale(0.85) rotate(6deg)",
                                            zIndex: isActive ? 10 : isPrev ? 5 : 1,
                                            transition: "all 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)",
                                        }}
                                    >
                                        {/* Badge Header */}
                                        <div className="flex justify-between items-start">
                                            <span
                                                className="text-[13px] tracking-[0.2em] font-mono"
                                                style={{ color: b.accent }}
                                            >
                                                ◈ Document
                                            </span>
                                            <span
                                                className="text-3xl border-none p-1 leading-none opacity-60"
                                                style={{ color: b.accent, borderColor: b.accent }}
                                            >
                                                <Folder />
                                            </span>
                                        </div>

                                        {/* Avatar */}
                                        <div className="flex justify-center py-3">
                                            <div
                                                className="w-20 h-20 border-none flex items-center justify-center font-display text-[32px] font-bold"
                                                style={{ color: b.accent, borderColor: b.accent }}
                                            >
                                                <FolderLock className="w-[100px] h-[100px]" />
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="flex flex-col gap-1">
                                            <div
                                                className="text-[14px] tracking-[0.18em] font-mono"
                                                style={{ color: b.accent }}
                                            >
                                                {b.name}
                                            </div>
                                            <div
                                                className="text-[12px] tracking-wide opacity-75"
                                                style={{ color: b.accent }}
                                            >
                                                {b.role}
                                            </div>
                                            <div
                                                className="text-[10px] tracking-[0.15em] opacity-45 mt-1"
                                                style={{ color: b.accent }}
                                            >
                                                #2025–{String(i + 1).padStart(3, "0")}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Dots */}
                        <div className="flex gap-1.5 items-center">
                            {Docs.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveDocs(i)}
                                    className="h-2 rounded-full border-none cursor-pointer transition-all duration-400 p-0"
                                    style={{
                                        width: i === activeDocs ? "28px" : "8px",
                                        backgroundColor: i === activeDocs ? "var(--primary)" : "var(--grayLight)",
                                    }}
                                />
                            ))}
                        </div>
                    </Reveal>
                </section>

                {/* ── Marquee ──────────────────────────────────────────────── */}
                <div className="border-t border-b border-[var(--border)] py-4 overflow-hidden bg-[var(--backgroundDark)]">
                    <div
                        style={{
                            display: "flex",
                            whiteSpace: "nowrap",
                            animation: "marquee 28s linear infinite",
                        }}
                    >
                        {[...Array(4)].flatMap((_, rep) =>
                            marqueeItems.map((t, i) => (
                                <span
                                    key={`${rep}-${i}`}
                                    style={{
                                        fontSize: "11px",
                                        letterSpacing: "0.2em",
                                        color: "var(--textDark)",
                                        textTransform: "uppercase",
                                        padding: "0 28px",
                                        flexShrink: 0,
                                    }}
                                >
                                    {t}
                                </span>
                            ))
                        )}
                    </div>

                    <section className="px-6 md:px-16 py-24 max-w-[1400px] mx-auto">
                        <Reveal>
                            <div className="text-[15px] tracking-[0.25em] uppercase text-[var(--primary)] mb-5">
                                Ce que ARCHIVAL-X fait pour vous
                            </div>
                            <h2 className="font-display text-[clamp(32px,4vw,52px)] font-bold text-[var(--black)] leading-[1.1] mb-16">
                                Tout ce dont vous avez
                                <br />
                                besoin. Rien de plus.
                            </h2>
                        </Reveal>

                        {/* ── Graphique de statistiques ── */}
                        <Reveal direction="3d" delay={100} className="w-full bg-[var(--backgroundDarker)] border border-[var(--border)] p-6 sm:p-10 mb-16 relative overflow-hidden group rounded-xl shadow-sm">
                            {/* Color glows */}
                            <div className="absolute -top-32 -left-32 w-80 h-80 bg-[var(--primary)]/20 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '4s' }} />
                            <div className="absolute top-10 right-10 w-64 h-64 bg-[var(--secondary)]/20 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
                            <div className="absolute -bottom-32 left-1/2 w-80 h-80 bg-[var(--accent)]/20 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />

                            <div className="relative z-10 w-full">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
                                    <h3 className="text-xl font-display font-bold text-[var(--black)] flex items-center gap-3 relative inline-block">
                                        <Activity className="w-6 h-6 text-[var(--primary)] animate-bounce" style={{ animationDuration: '2s' }} />
                                        Activité Serveur & Traitement
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono tracking-widest uppercase bg-[var(--background)]/80 px-5 py-2.5 rounded-full border border-[var(--border)] shadow-sm backdrop-blur-sm">
                                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[var(--primary)] animate-pulse"></span> Uploads</span>
                                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[var(--secondary)] animate-pulse" style={{ animationDelay: '0.3s' }}></span> Requêtes</span>
                                        <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" style={{ animationDelay: '0.6s' }}></span> Sécurité</span>
                                    </div>
                                </div>

                                <div className="h-64 w-full bg-[var(--background)]/40 backdrop-blur-[2px] p-4 sm:p-6 border border-[var(--border)] relative mt-4 rounded-xl shadow-inner flex items-end gap-1 sm:gap-2">
                                    {/* Horizontal Grid lines */}
                                    <div className="absolute inset-0 flex flex-col justify-between py-6 pointer-events-none opacity-20 z-0">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="w-full border-t border-dashed border-[var(--grayDark)]"></div>
                                        ))}
                                    </div>

                                    {/* SVG Curved Lines overlay */}
                                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-70" preserveAspectRatio="none" viewBox="0 0 1000 200">
                                        <path
                                            d="M 0,180 Q 200,100 400,150 T 800,80 T 1000,20"
                                            fill="none"
                                            stroke="var(--secondary)"
                                            strokeWidth="3"
                                            strokeLinecap="round"
                                            className="animate-drawLine drop-shadow-md"
                                            style={{ strokeDasharray: 1500, strokeDashoffset: 1500 }}
                                        />
                                        <path
                                            d="M 0,190 Q 250,180 500,100 T 900,120 T 1000,50"
                                            fill="none"
                                            stroke="var(--accent)"
                                            strokeWidth="2"
                                            strokeDasharray="6 6"
                                            strokeLinecap="round"
                                            className="animate-drawLine drop-shadow-sm"
                                            style={{ strokeDasharray: 1500, strokeDashoffset: 1500, animationDelay: '0.5s' }}
                                        />
                                    </svg>

                                    {/* Animated Colorful Bars */}
                                    {[20, 35, 25, 45, 60, 50, 75, 40, 65, 90, 85, 100].map((val, i) => {
                                        const colors = ['var(--primary)', 'var(--secondary)', 'var(--accent)'];
                                        const color = colors[i % 3];
                                        return (
                                            <div key={i} className="flex-1 flex flex-col justify-end items-center group/bar h-full relative z-20 cursor-crosshair">
                                                {/* Tooltip */}
                                                <div className="absolute -top-12 bg-[var(--black)] text-[var(--offWhite)] text-[11px] font-mono px-3 py-1.5 rounded opacity-0 group-hover/bar:opacity-100 transition-all transform group-hover/bar:-translate-y-2 whitespace-nowrap pointer-events-none z-30 shadow-xl border border-[var(--grayDark)]">
                                                    Valeur: <span style={{ color }}>{val * 14}</span>
                                                </div>

                                                {/* Bar */}
                                                <div
                                                    className="w-full sm:w-4/5 max-w-[28px] rounded-t-sm transition-all duration-300 origin-bottom relative shadow-[0_0_10px_rgba(0,0,0,0.1)] hover:brightness-110 group-hover/bar:scale-x-110"
                                                    style={{
                                                        height: `${val}%`,
                                                        backgroundColor: color,
                                                        animation: `growUp 1.5s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.05 + 0.2}s forwards`,
                                                        transform: 'scaleY(0)',
                                                        opacity: 0.85
                                                    }}
                                                >
                                                    <div className="absolute top-0 left-0 w-full h-1 bg-[var(--offWhite)]/50 rounded-t-sm" />
                                                </div>

                                                <div className="w-1.5 h-1.5 rounded-full mt-3 opacity-30 group-hover/bar:opacity-100 transition-opacity animate-pulse" style={{ backgroundColor: color }} />
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </Reveal>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
                            {features.map((f, i) => (
                                <Reveal direction="scale" delay={i * 150} key={f.title} className="bg-[var(--background)]/60 backdrop-blur-xl p-10 rounded-2xl border border-[var(--border)] shadow-[0_15px_40px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(200,169,126,0.15)] hover:border-[var(--primary)]/50 transition-all duration-500 overflow-hidden relative group/card">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)]/10 rounded-full blur-[40px] group-hover/card:bg-[var(--secondary)]/20 transition-colors duration-700 pointer-events-none" />

                                    <span className="block text-[28px] text-[var(--primary)] mb-6 transform group-hover/card:scale-110 group-hover/card:rotate-6 transition-transform duration-500 origin-left">
                                        {(() => {
                                            const Icon = f.icon;

                                            return <Icon className="w-8 h-8" />;
                                        })()}
                                    </span>
                                    <h3 className="text-[17px] tracking-wide text-[var(--black)] font-bold mb-3 font-display relative z-10">
                                        {f.title}
                                    </h3>
                                    <p className="text-[13px] text-[var(--gray)] leading-relaxed relative z-10">{f.desc}</p>
                                </Reveal>
                            ))}
                        </div>
                    </section>

                    {/* ── CTA Banner ───────────────────────────────────────────── */}
                    <section className="bg-[var(--primary)] px-6 md:px-16 py-20 relative overflow-hidden">
                        <div className="absolute inset-0 bg-black/10 mix-blend-multiply" style={{ transform: 'translateY(calc(var(--scroll) * 0.15))' }}></div>
                        <Reveal direction="3d" className="max-w-[700px] mx-auto text-center relative z-10" delay={100}>
                            <h2 className="font-display text-[clamp(28px,4vw,44px)] font-bold text-[var(--background)] mb-4 leading-[1.15]">
                                Prêt à simplifier la gestion de vos archives &nbsp;?
                            </h2>
                            <p className="text-sm text-[var(--black)] mb-9 tracking-wide">
                                Rejoignez dès aujourd’hui une solution sécurisée et performante pour organiser, protéger et accéder à vos documents en toute simplicité.
                            </p>
                            <Link href="/register" className="bg-[var(--background)] rounded-md text-[var(--primary)] tracking-[0.12em] font-mono px-10 py-4 hover:opacity-90 transition-opacity inline-block">
                                Commencer →
                            </Link>
                        </Reveal>
                    </section>

                    {/* ── Footer ───────────────────────────────────────────────── */}
                    <footer className="bg-white flex flex-wrap items-center justify-between gap-5 px-6 md:px-16 py-10 border-t border-[var(--border)]">
                        <div className="text-[15px] tracking-[0.2em] text-[var(--primary)]">◈ ARCHIVAL-X</div>
                        <div className="flex gap-7">
                            {["Confidentialité", "Conditions", "Contact", "À propos"].map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setActiveModal(l)}
                                    className="text-xs text-[var(--textDark)] tracking-wide hover:text-[var(--textGray)] transition-colors"
                                >
                                    {l}
                                </button>
                            ))}
                        </div>
                        <div className="text-[11px] text-[var(--grayDark)] tracking-wide">
                            © 2026 ARCHIVAL-X. Tous droits réservés.
                        </div>
                    </footer>
                </div>
            </div>

            {/* Modals Footer */}
            {activeModal && modalsContent[activeModal] && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(0,0,0,0.6)] backdrop-blur-sm p-4"
                    onClick={() => setActiveModal(null)}
                >
                    <div
                        className="bg-[var(--background)] border border-[var(--border)] max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl transition-all"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center px-6 py-5 border-b border-[var(--border)]">
                            <h3 className="text-xl font-display font-bold text-[var(--black)]">{modalsContent[activeModal].title}</h3>
                            <button onClick={() => setActiveModal(null)} className="text-[var(--textDark)] hover:text-[var(--primary)] text-3xl leading-none">&times;</button>
                        </div>
                        <div className="p-6 text-[14px] text-[var(--textLight)] leading-relaxed flex flex-col gap-4 font-mono">
                            {modalsContent[activeModal].content}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
