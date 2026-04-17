import { Head, Link, useForm } from "@inertiajs/react";
import { LogIn, FolderLock } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ─── Animated Canvas Background ────────────────────────────────────────────────

function BadgeParticlesCanvas() {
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
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener("resize", resize);

        interface Particle {
            x: number;
            y: number;
            size: number;
            opacity: number;
            speedX: number;
            speedY: number;
            rotation: number;
            rotSpeed: number;
            color: string;
            type: number;
        }

        const colors = ["#C8A97E", "#7E9BC8", "#C87E9B", "#9BC87E"];
        const particles: Particle[] = Array.from({ length: 22 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: 30 + Math.random() * 55,
            opacity: 0.04 + Math.random() * 0.09,
            speedX: (Math.random() - 0.5) * 0.35,
            speedY: (Math.random() - 0.5) * 0.35,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.008,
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
            ctx.fillStyle = "transparent";

            const s = p.size;

            if (p.type === 0) {
                const w = s * 0.7;
                const h = s;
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

                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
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

                if (p.x < -80) {
                    p.x = canvas.width + 80;
                }

                if (p.x > canvas.width + 80) {
                    p.x = -80;
                }

                if (p.y < -80) {
                    p.y = canvas.height + 80;
                }

                if (p.y > canvas.height + 80) {
                    p.y = -80;
                }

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

type RegisterForm = {
    name: string;
    last_name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
    agree: boolean;
};

export default function Register() {
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [modalType, setModalType] = useState<"terms" | "privacy" | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: "",
        last_name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role: "employe",
        agree: false,
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!data.agree) {
            return;
        }

        post("/register", {
            preserveScroll: true,
            onSuccess: () => {
                reset("password", "password_confirmation");
            },
        });
    };

    const roles = [
        { id: "administrateur", label: "Administrateur" },
        { id: "employe", label: "Employé" },
        { id: "direction", label: "Direction" },
    ];

    const agreeError = !data.agree ? errors.agree : undefined;

    return (
        <>
            <Head title="Archival-x — Inscription" />

            <div className="relative min-h-screen overflow-hidden bg-[var(--background)] font-mono text-[var(--foreground)] flex flex-col">
                <BadgeParticlesCanvas />

                <div
                    className="fixed inset-0 pointer-events-none z-0"
                    style={{
                        background:
                            "radial-gradient(ellipse 60% 55% at 50% 40%, rgba(200,169,126,0.07) 0%, transparent 70%)",
                    }}
                />

                <div
                    className="fixed inset-0 pointer-events-none z-10 opacity-50"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`,
                    }}
                />

                <nav className="relative z-20 flex items-center justify-between border-b border-[var(--border)] px-6 py-6 md:px-14">
                    <Link href="/" className="flex items-center gap-3 no-underline">
                        <span className="text-2xl text-[#C8A97E]"><FolderLock /></span>
                        <span className="text-lg tracking-[0.25em] text-[var(--foreground)]">ARCHIVAL-X</span>
                    </Link>

                    <div className="text-xs tracking-widest text-[var(--muted-foreground)]">
                        <p>
                            <span className="hidden md:block">
                                Déjà un compte ?{" "}
                                <Link
                                    href="/login"
                                    className="text-[#C8A97E] transition-all duration-100 hover:underline"
                                >
                                    Connexion
                                </Link>
                            </span>
                        </p>

                        <Link
                            href="/login"
                            className="text-[#C8A97E]/60 duration-100 flex items-center gap-1 hover:text-[#C8A97E] md:hidden"
                        >
                            Login <LogIn />
                        </Link>
                    </div>
                </nav>

                <main className="relative z-20 flex flex-1 items-center justify-center px-4 py-12">
                    <div className="w-full max-w-[520px]">
                        <div className="mb-10 text-center">
                            <div className="inline-flex items-center gap-2 text-[#C8A97E] text-[13px] tracking-[0.2em] uppercase mb-5">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#C8A97E]" />
                                Créez votre compte
                            </div>
                            <h1
                                className="mb-7 text-[clamp(40px,5vw,44px)] font-bold leading-[1.1] text-[var(--foreground)]"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Commencez à créer
                            </h1>
                            <div className="flex justify-center mb-7">
                                <div
                                    className="w-14 h-14 border border-[#C8A97E] flex items-center justify-center text-[#C8A97E] text-2xl"
                                    style={{ animation: "badgePulse 3s ease-in-out infinite" }}
                                >
                                    <FolderLock />
                                </div>
                            </div>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="border border-[var(--border)] bg-[var(--card)] p-8 md:p-10"
                            noValidate
                        >
                            <div className="grid grid-cols-1 gap-2 mb-8">
                                <select
                                    id="role"
                                    name="role"
                                    value={data.role}
                                    onChange={(e) => setData("role", e.target.value)}
                                    className={`${inputCls(!!errors.role)} p-6`}
                                >
                                    <option value="">Sélectionnez votre rôle</option>
                                    {roles.map((role) => (
                                        <option key={role.id} value={role.id}>
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="text-[11px] text-[#e05] tracking-wide">{errors.role}</p>
                                )}
                            </div>

                            <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Field label="Nom" error={errors.name}>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="Aka"
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        className={inputCls(!!errors.name)}
                                        autoComplete="given-name"
                                    />
                                </Field>

                                <Field label="Prénom" error={errors.last_name}>
                                    <input
                                        id="last_name"
                                        name="last_name"
                                        type="text"
                                        placeholder="Christ"
                                        value={data.last_name}
                                        onChange={(e) => setData("last_name", e.target.value)}
                                        className={inputCls(!!errors.last_name)}
                                        autoComplete="family-name"
                                    />
                                </Field>
                            </div>

                            <Field label="Adresse e-mail" error={errors.email} className="mb-5">
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="yanis01@gmail.com"
                                    value={data.email}
                                    onChange={(e) => setData("email", e.target.value)}
                                    className={inputCls(!!errors.email)}
                                    autoComplete="email"
                                />
                            </Field>

                            <Field label="Mot de passe" error={errors.password} className="mb-5">
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPass ? "text" : "password"}
                                        name="password"
                                        placeholder="8 caractères minimum"
                                        value={data.password}
                                        onChange={(e) => setData("password", e.target.value)}
                                        className={`${inputCls(!!errors.password)} pr-12`}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass((v) => !v)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-[var(--muted-foreground)] transition-colors hover:text-[#C8A97E]"
                                    >
                                        {showPass ? "◎" : "○"}
                                    </button>
                                </div>

                                {data.password && (
                                    <div className="mt-2 flex gap-1">
                                        {[1, 2, 3, 4].map((i) => (
                                            <div
                                                key={i}
                                                className="h-0.5 flex-1 transition-all duration-300"
                                                style={{
                                                    backgroundColor:
                                                        strength(data.password) >= i
                                                            ? [
                                                                "",
                                                                "#e05",
                                                                "#C8A97E",
                                                                "#C8A97E",
                                                                "#4ade80",
                                                            ][strength(data.password)]
                                                            : "#050404ff",
                                                }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </Field>

                            <Field
                                label="Confirmer le mot de passe"
                                error={errors.password_confirmation}
                                className="mb-7"
                            >
                                <div className="relative">
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type={showConfirm ? "text" : "password"}
                                        placeholder="Répétez le mot de passe"
                                        value={data.password_confirmation}
                                        onChange={(e) =>
                                            setData("password_confirmation", e.target.value)
                                        }
                                        className={`${inputCls(!!errors.password_confirmation)} pr-12`}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm((v) => !v)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-[var(--muted-foreground)] transition-colors hover:text-[#C8A97E]"
                                    >
                                        {showConfirm ? "◎" : "○"}
                                    </button>
                                </div>
                            </Field>

                            <label className="group mb-8 flex cursor-pointer items-start gap-3">
                                <div className="relative mt-0.5 flex-shrink-0">
                                    <input
                                        id="agree"
                                        type="checkbox"
                                        checked={data.agree}
                                        onChange={(e) => setData("agree", e.target.checked)}
                                        className="sr-only"
                                    />
                                    <div
                                        className="flex h-4 w-4 items-center justify-center border transition-all"
                                        style={{
                                            borderColor: agreeError
                                                ? "#e05"
                                                : data.agree
                                                    ? "#C8A97E"
                                                    : "var(--border)",
                                            backgroundColor: data.agree
                                                ? "rgba(200,169,126,0.15)"
                                                : "transparent",
                                        }}
                                        onClick={() => setData("agree", !data.agree)}
                                    >
                                        {data.agree && (
                                            <span className="text-[10px] leading-none text-[#C8A97E]">
                                                ✓
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <span className="text-[14px] leading-relaxed tracking-wide text-[var(--muted-foreground)]">
                                    J'accepte les{" "}
                                    <button
                                        type="button"
                                        onClick={(e) => { e.preventDefault(); setModalType("terms"); }}
                                        className="text-[#C8A97E] hover:underline bg-transparent border-none cursor-pointer font-mono p-0"
                                    >
                                        conditions d'utilisation
                                    </button>{" "}
                                    et la{" "}
                                    <button
                                        type="button"
                                        onClick={(e) => { e.preventDefault(); setModalType("privacy"); }}
                                        className="text-[#C8A97E] hover:underline bg-transparent border-none cursor-pointer font-mono p-0"
                                    >
                                        politique de confidentialité
                                    </button>
                                </span>
                            </label>
                            {agreeError && (
                                <p className="-mt-6 mb-6 text-[13px] tracking-wide text-[#e05]">
                                    {agreeError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-3 bg-[#C8A97E] py-4 font-mono text-[14px] tracking-[0.15em] text-[var(--foreground)] transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60"
                            >
                                {processing ? "Création en cours…" : "Créer mon compte"}
                                {!processing && <span className="text-base">→</span>}
                            </button>

                        </form>

                        <p className="mt-6 text-center text-[11px] tracking-wide text-[var(--foreground)]">
                            © 2026 Archival-x — Gratuit
                        </p>
                    </div>
                </main>

                {modalType && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
                        onClick={() => setModalType(null)}
                    >
                        <div
                            className="relative w-full max-w-[600px] max-h-[80vh] overflow-y-auto border border-[var(--border)] bg-[var(--card)] p-8 md:p-10 text-[var(--foreground)]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                onClick={() => setModalType(null)}
                                className="absolute top-4 right-4 text-[var(--muted-foreground)] hover:text-[#C8A97E] text-xl bg-transparent border-none cursor-pointer"
                            >
                                ✕
                            </button>

                            {modalType === "terms" ? (
                                <>
                                    <h2
                                        className="text-xl font-bold mb-6 text-[#C8A97E]"
                                        style={{ fontFamily: "'Playfair Display', serif" }}
                                    >
                                        Conditions d'utilisation
                                    </h2>
                                    <div className="text-sm leading-relaxed tracking-wide text-[#aaa] space-y-4">
                                        <p>
                                            Bienvenue sur Archival-X. En accédant à cette plateforme et en
                                            créant un compte, vous acceptez les présentes conditions
                                            d'utilisation dans leur intégralité.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">1. Objet</strong><br />
                                            Archival-X est une plateforme de gestion et d'archivage
                                            numérique de documents. Elle permet aux utilisateurs autorisés
                                            de stocker, organiser, consulter et gérer des documents de
                                            manière sécurisée.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">2. Accès et compte</strong><br />
                                            L'accès à la plateforme nécessite la création d'un compte.
                                            Vous êtes responsable de la confidentialité de vos
                                            identifiants de connexion et de toute activité effectuée sous
                                            votre compte.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">3. Utilisation autorisée</strong><br />
                                            Vous vous engagez à utiliser la plateforme uniquement à des
                                            fins légales et conformes à sa destination. Toute utilisation
                                            abusive, frauduleuse ou portant atteinte à la sécurité du
                                            système est strictement interdite.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">4. Propriété intellectuelle</strong><br />
                                            L'ensemble des éléments de la plateforme (design, code,
                                            contenus) sont protégés par le droit de la propriété
                                            intellectuelle. Toute reproduction non autorisée est
                                            interdite.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">5. Limitation de responsabilité</strong><br />
                                            Archival-X s'efforce d'assurer la disponibilité et la
                                            sécurité de la plateforme, mais ne saurait être tenu
                                            responsable en cas d'interruption de service, de perte de
                                            données ou de tout dommage indirect.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">6. Modification des conditions</strong><br />
                                            Ces conditions peuvent être modifiées à tout moment. Les
                                            utilisateurs seront informés des changements significatifs.
                                            L'utilisation continue de la plateforme vaut acceptation des
                                            nouvelles conditions.
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2
                                        className="text-xl font-bold mb-6 text-[#C8A97E]"
                                        style={{ fontFamily: "'Playfair Display', serif" }}
                                    >
                                        Politique de confidentialité
                                    </h2>
                                    <div className="text-sm leading-relaxed tracking-wide text-[#aaa] space-y-4">
                                        <p>
                                            Archival-X s'engage à protéger la vie privée de ses
                                            utilisateurs. Cette politique décrit comment nous collectons,
                                            utilisons et protégeons vos données personnelles.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">1. Données collectées</strong><br />
                                            Nous collectons les informations suivantes : nom, prénom,
                                            adresse e-mail, rôle au sein de l'organisation, ainsi que les
                                            métadonnées liées à votre utilisation de la plateforme
                                            (connexions, actions effectuées).
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">2. Finalité du traitement</strong><br />
                                            Vos données sont utilisées pour : la gestion de votre compte,
                                            l'authentification, le contrôle d'accès aux documents, la
                                            traçabilité des actions et l'amélioration du service.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">3. Stockage et sécurité</strong><br />
                                            Vos données sont stockées de manière sécurisée avec
                                            chiffrement. Les documents archivés bénéficient d'un
                                            chiffrement de bout en bout. L'accès est restreint aux seuls
                                            personnels autorisés.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">4. Durée de conservation</strong><br />
                                            Vos données personnelles sont conservées pendant toute la
                                            durée de votre utilisation du service, et supprimées dans un
                                            délai raisonnable après la clôture de votre compte.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">5. Vos droits</strong><br />
                                            Conformément à la réglementation en vigueur, vous disposez
                                            d'un droit d'accès, de rectification, de suppression et de
                                            portabilité de vos données. Pour exercer ces droits,
                                            contactez l'administrateur de la plateforme.
                                        </p>
                                        <p>
                                            <strong className="text-[var(--foreground)]">6. Cookies</strong><br />
                                            La plateforme utilise des cookies techniques nécessaires à
                                            son fonctionnement (session, authentification). Aucun cookie
                                            publicitaire ou de suivi tiers n'est utilisé.
                                        </p>
                                    </div>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={() => setModalType(null)}
                                className="mt-8 w-full bg-[#C8A97E] py-3 font-mono text-xs tracking-[0.15em] text-[var(--foreground)] transition-opacity hover:opacity-90"
                            >
                                J'ai compris
                            </button>
                        </div>
                    </div>
                )}

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap');
                    @keyframes pulse {
                        0%, 100% { box-shadow: 0 0 0 0 rgba(200,169,126,0.0); }
                        50% { box-shadow: 0 0 0 12px rgba(200,169,126,0.12); }
                    }
                `}</style>

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=DM+Mono:wght@300;400&display=swap');

                    @keyframes badgePulse {
                        0%, 100% { box-shadow: 0 0 0 0 rgba(200,169,126,0); transform: scale(1); }
                        50%       { box-shadow: 0 0 0 10px rgba(200,169,126,0.1); transform: scale(1.04); }
                    }
                    
                `}</style>
            </div>
        </>
    );
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function inputCls(hasError: boolean) {
    return [
        "w-full bg-[var(--background)] text-[var(--foreground)] text-[13px] font-mono",
        "border px-4 py-3 outline-none tracking-wide",
        "placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic transition-colors",
        hasError ? "border-[#e05]" : "border-[var(--border)] focus:border-[#C8A97E]",
    ].join(" ");
}

function Field({
    label,
    error,
    children,
    className = "",
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            <label className="mb-2 block text-[11px] uppercase tracking-[0.18em] text-[var(--muted-foreground)]">
                {label}
            </label>
            {children}
            {error && <p className="mt-1.5 text-[11px] tracking-wide text-[#e05]">{error}</p>}
        </div>
    );
}

function strength(pass: string): number {
    let score = 0;

    if (pass.length >= 8) {
        score++;
    }

    if (/[A-Z]/.test(pass)) {
        score++;
    }

    if (/[0-9]/.test(pass)) {
        score++;
    }

    if (/[^A-Za-z0-9]/.test(pass)) {
        score++;
    }

    return score;
}
