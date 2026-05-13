import { Link, usePage, router } from "@inertiajs/react";
import { LogOut, Bell, X, Menu, FolderLock } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useRole } from "@/hooks/useRole";

// ─── CSS Variables ───────────────────────────────────────────────────────────────

const styleSheet = `
:root {
  --primary: #3b82f6;
  --secondary: #60a5fa;
  --accent: #8b5cf6;
  --background: #fff;
  --text: #111827;
  --textLight: #374151;
  --textGray: #6b7280;
  --textDark: #9ca3af;
  --backgroundDark: #f9fafb;
  --backgroundDarker: #f3f4f6;
  --backgroundDarkest: #e5e7eb;
  --border: #e5e7eb;
  --hover: #d1d5db;
  --offWhite: #f9fafb;
  --black: #000;
  --brown: #3b82f6;
  --gray: #6b7280;
  --grayLight: #d1d5db;
  --grayDark: #374151;
  --success: #22c55e;
  --info: #3b82f6;
  --warning: #f59e0b;
  --error: #ef4444;
  --danger: #dc2626;
  --foreground: #111827;
  --muted-foreground: #6b7280;
  --white: #fff;
  --card: #ffffff;
  --input: #f9fafb;
}
`;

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
            x: number; y: number; size: number; opacity: number;
            speedX: number; speedY: number; rotation: number; rotSpeed: number;
            color: string; type: number;
        }

        const colors = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--accent-alt)"];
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

interface User {
    name: string;
    last_name?: string;
    email: string;
    role?: string;
}

interface AppNotification {
    id: string;
    data: {
        title: string;
        message: string;
        author_name: string;
    };
    created_at: string;
    read_at: string | null;
}

interface PageProps {
    auth: {
        user: User;
        notifications?: AppNotification[];
    };
    pending_users_count?: number;
    [key: string]: unknown;
}

const navLinks = [
    { icon: "◈", label: "Tableau de bord", href: "/dashboard" },
    { icon: "⬡", label: "Archives", href: "/documents" },
    { icon: "◉", label: "Recherche", href: "/search" },
    { icon: "▣", label: "Utilisateurs", href: "/users" },
    { icon: "盾", label: "Accès", href: "/super-admin/users", superAdminOnly: true },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user ?? { name: "Utilisateur", last_name: "", email: "" };
    const { isAdmin, isGestionnaire } = useRole();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showPendingPopup, setShowPendingPopup] = useState(false);
    const notifRef = useRef<HTMLDivElement>(null);

    const sideW = collapsed ? 64 : 220;
    const pendingCount = (usePage().props as any).pending_users_count ?? 0;
    const dbNotifications = auth?.notifications ?? [];
    
    // Notifications réelles + notification virtuelle pour Super Admin
    const notifications = [...dbNotifications];
    if (user.role === 'super_admin' && pendingCount > 0) {
        notifications.unshift({
            id: 'pending-users-virtual',
            data: {
                title: 'Utilisateurs en attente',
                message: `Il y a ${pendingCount} utilisateur(s) en attente d'activation.`,
                author_name: 'Système'
            },
            created_at: new Date().toISOString(),
            read_at: null,
            isVirtual: true
        } as any);
    }
    
    const unreadCount = notifications.filter(n => !n.read_at).length;

    // Fermer le popover si on clique en dehors
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Notification périodique pour les utilisateurs en attente (Super Admin uniquement)
    useEffect(() => {
        if (user.role !== 'super_admin') return;

        const checkPending = () => {
            const count = (usePage().props as any).pending_users_count ?? 0;
            if (count > 0) {
                setShowPendingPopup(true);
                setTimeout(() => setShowPendingPopup(false), 6000); // Disparaît après 6 secondes
            }
        };

        // Premier check après 5 secondes pour ne pas spammer au chargement immédiat
        const initialTimeout = setTimeout(checkPending, 5000);

        // Intervalle de 5 minutes (300 000 ms)
        const interval = setInterval(checkPending, 300000);

        return () => {
            clearTimeout(initialTimeout);
            clearInterval(interval);
        };
    }, [user.role]);


    const markAsRead = (id: string) => {
        router.post(`/notifications/${id}/read`, {}, { preserveScroll: true });
    };

    const markAllAsRead = () => {
        router.post(`/notifications/read-all`, {}, { preserveScroll: true, onSuccess: () => setShowNotifications(false) });
    };

    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";
    const initials = `${user.name?.[0] ?? "?"}${user.last_name?.[0] ?? ""}`;
    const url = usePage().url;

    return (
        <div className="min-h-screen bg-[var(--background)] text-[var(--text)] font-[Inter,sans-serif] flex">
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-20 sm:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-full bg-[var(--offWhite)] border-r border-[var(--border)] flex flex-col z-35 transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'
                    }`}
                style={{ width: `${sideW}px` }}
            >
                {/* Logo */}
                <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--border)] min-h-[65px]">
                    <span className="text-xl text-[var(--primary)] flex-shrink-0"><FolderLock /></span>
                    {!collapsed && (
                        <span className="text-lg tracking-[0.22em] text-[var(--text)] font-bold whitespace-nowrap">ARCHIVAL-X</span>
                    )}
                </div>

                {/* Nav */}
                <nav className="flex-1 py-6 flex flex-col gap-1 px-2">
                    {navLinks.map((l) => {
                        // Exact match for /documents to avoid matching /documents/compose
                        const active =
                            (l.href === '/documents' ? url === '/documents' || (url.startsWith('/documents/') && !url.startsWith('/documents/compose')) : url.startsWith(l.href)) ||
                            (url === '/' && l.href === '/dashboard');
                        const isAdminRoute = l.href === '/users';
                        const isSuperAdminOnly = (l as any).superAdminOnly;

                        if (isAdminRoute && !isAdmin) {
                            return null;
                        }

                        if (isSuperAdminOnly && user.role !== 'super_admin') {
                            return null;
                        }

                        return (
                            <Link
                                key={l.label}
                                href={l.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center rounded-md shadow-lg gap-3 px-3 py-2.5 transition-all group no-underline"
                                style={{
                                    backgroundColor: active ? "rgba(59, 130, 246, 0.1)" : "transparent",
                                    borderLeft: active ? "2px solid var(--primary)" : "2px solid transparent",
                                }}
                            >
                                <span className="text-base flex-shrink-0 transition-colors" style={{ color: active ? "var(--primary)" : "var(--textDark)" }}>
                                    {l.icon}
                                </span>
                                {!collapsed && (
                                    <span className="text-[12px] tracking-widest whitespace-nowrap transition-colors font-bold" style={{ color: active ? "var(--primary)" : "var(--textGray)" }}>
                                        {l.label}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
                {/* Bouton deconnexion */}
                <div className="px-2 mb-2">
                    <button
                        onClick={() => router.post('/logout')}
                        className="w-full border border-[var(--primary)] text-[var(--primary)] text-[11px] tracking-[0.15em] px-3 py-2 font-mono flex items-center justify-center gap-2 hover:bg-[var(--primary)] hover:text-[var(--offWhite)] transition-all duration-300 cursor-pointer group"
                    >
                        <LogOut className="h-[16px] w-[16px] flex-shrink-0" />
                        {!collapsed && <span className="text-[12px] font-bold">Déconnexion</span>}
                    </button>
                </div>
                {/* Info Utilisateur (Bas de page Sidebar) */}
                <div className="border-t border-[var(--border)] p-3">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[var(--primary)] flex items-center justify-center text-[11px] font-bold text-[var(--offWhite)] uppercase rounded-sm flex-shrink-0">
                            {initials}
                        </div>
                        {!collapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-[12px] text-[var(--text)] tracking-wide truncate capitalize font-bold">{user.name} {user.last_name}</p>
                                <p className="text-[10px] tracking-widest text-[var(--primary)] uppercase font-bold">{user.role}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Toggle / Réduction */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-16 w-6 h-6 bg-[var(--backgroundDark)] border border-[var(--border)] flex items-center justify-center text-[var(--textGray)] text-xs hover:text-[var(--primary)] hover:border-[var(--primary)] transition-all"
                    style={{ borderRadius: "2px" }}
                >
                    {collapsed ? "›" : "‹"}
                </button>
            </aside>

            {/* Main content wrapper */}
            <main
                className="flex-1 min-h-screen transition-all duration-300 flex flex-col sm:ml-[var(--sw)]"
                style={{ '--sw': `${sideW}px` } as React.CSSProperties}
            >
                <BadgeParticlesCanvas />
                {/* Header (Topbar) */}
                <header className="sticky top-0 z-14 bg-blur-sm bg-[var(--background)]  border-b border-[var(--border)] flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4 gap-3">
                    <div className="flex items-center gap-3">
                        {/* Burger — mobile only */}
                        <button
                            className="sm:hidden w-9 h-9 border border-[var(--border)] flex items-center justify-center text-[var(--textGray)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all flex-shrink-0"
                            onClick={() => setMobileOpen(v => !v)}
                        >
                            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                        </button>
                        <div>
                            <p className="text-[11px] text-[var(--textGray)] tracking-[0.2em] uppercase mb-0.5">{greeting},</p>
                            <h2 className="text-[13px] sm:text-[14px] text-[var(--text)] tracking-wide capitalize font-bold">{user.name} {user.last_name}</h2>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Notifications Bell */}
                        <div className="relative" ref={notifRef}>
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="w-9 h-9 border border-[var(--border)] relative flex items-center justify-center text-[var(--textGray)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all duration-200"
                            >
                                <Bell className="h-4 w-4" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[var(--primary)] rounded-full text-[var(--offWhite)] text-[8px] font-bold flex items-center justify-center border border-[var(--offWhite)]">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>

                            {/* Notifications Popover */}
                            {showNotifications && (
                                <div className="fixed sm:absolute left-1/2 sm:left-auto -translate-x-1/2 sm:translate-x-0 top-16 sm:top-auto sm:right-0 sm:mt-2 w-[92vw] sm:w-80 bg-[var(--background)] border border-[var(--border)] shadow-2xl z-50 rounded-sm overflow-hidden flex flex-col font-[Inter,sans-serif]">
                                    <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]">
                                        <span className="text-[12px] text-[var(--primary)] tracking-widest uppercase font-bold">Notifications</span>
                                        {unreadCount > 0 && (
                                            <button onClick={markAllAsRead} className="text-[11px] text-[var(--textGray)] hover:text-[var(--text)] transition-colors font-medium">
                                                Tout marquer lu
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-80 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <div className="p-6 text-center text-[var(--textGray)] text-[11px]">Aucune notification</div>
                                        ) : (
                                            notifications.map((n: any) => (
                                                <div key={n.id} className={`p-4 border-b border-[var(--border)] last:border-0 relative group transition-colors ${n.read_at ? 'opacity-60' : 'bg-[var(--backgroundDark)] hover:bg-[var(--backgroundDarker)]'} ${n.isVirtual ? 'border-l-2 border-[var(--primary)]' : ''}`}>
                                                    <p className={`text-[12px] mb-1 leading-relaxed pr-6 ${n.isVirtual ? 'text-[var(--primary)] font-bold' : 'text-[var(--text)]'}`}>
                                                        {n.data?.message}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-[11px] text-[var(--textGray)]">
                                                            {n.isVirtual ? 'À l\'instant' : new Date(n.created_at).toLocaleString('fr-FR')}
                                                        </p>
                                                        {n.isVirtual && (
                                                            <Link 
                                                                href="/super-admin/users" 
                                                                onClick={() => setShowNotifications(false)}
                                                                className="text-[11px] uppercase tracking-tighter text-[var(--primary)] hover:underline font-bold"
                                                            >
                                                                Gérer →
                                                            </Link>
                                                        )}
                                                    </div>

                                                    {!n.read_at && !n.isVirtual && (
                                                        <button
                                                            onClick={() => markAsRead(n.id)}
                                                            className="absolute top-4 right-4 text-[var(--textGray)] opacity-0 group-hover:opacity-100 transition-all hover:text-[var(--primary)]"
                                                            title="Marquer comme lu"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                        </button>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Logout button in topbar */}
                        <button
                            onClick={() => router.post('/logout')}
                            title="Déconnexion"
                            className="w-9 h-9 border border-[var(--border)] flex items-center justify-center text-[var(--textGray)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all duration-200"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                        {/* Avatar */}
                        <Link href="/settings/profile" className="w-9 h-9 bg-[var(--primary)] flex items-center justify-center text-[11px] font-bold text-[var(--offWhite)] hover:opacity-90 transition-opacity no-underline uppercase">
                            {initials}
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1">
                    <div className="min-h-full border border-[var(--primary)] bg-[var(--background)] p-4 sm:p-8">
                        <div className="fixed inset-0 pointer-events-none z-0 opacity-40"
                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")` }} />
                        <div className="relative z-10">
                            {children}
                        </div>
                    </div>
                </div>

                {/* Popup de notification pour utilisateurs en attente */}
                {showPendingPopup && (
                    <div className="fixed bottom-8 right-8 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-[var(--offWhite)] border-2 border-[var(--primary)] p-5 shadow-2xl flex items-center gap-4 max-w-sm">
                            <div className="w-10 h-10 bg-[var(--primary)] flex items-center justify-center text-white shrink-0">
                                <Bell className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-[11px] uppercase tracking-widest text-[var(--primary)] font-bold mb-1">Attention Super Admin</p>
                                <p className="text-[13px] text-[var(--text)] leading-tight font-medium">
                                    Il y a des utilisateurs en attente d'activation.
                                </p>
                                <Link 
                                    href="/super-admin/users" 
                                    onClick={() => setShowPendingPopup(false)}
                                    className="inline-block mt-2 text-[10px] uppercase tracking-tighter text-[var(--primary)] hover:underline font-bold"
                                >
                                    Gérer les accès →
                                </Link>
                            </div>
                            <button 
                                onClick={() => setShowPendingPopup(false)}
                                className="text-[var(--textDark)] hover:text-[var(--primary)] transition-colors"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Injections globales de polices si absentes */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                ${styleSheet}
            `}</style>
        </div>
    );
}
