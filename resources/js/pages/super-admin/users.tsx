import { Head, Link, router, usePage } from "@inertiajs/react";
import { Shield, CheckCircle, XCircle, Clock, Users, LogOut, ChevronRight, Search, RefreshCw, FolderLock } from "lucide-react";
import { useState, useMemo } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

type UserStatus = "actif" | "inactif" | "en_attente" | "suspendu";

interface ManagedUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department: string;
    status: UserStatus;
    lastLogin: string;
    createdAt: string;
}

interface Props {
    users: ManagedUser[];
    stats: {
        total: number;
        active: number;
        pending: number;
        inactive: number;
    };
    flash?: { success?: string };
}

// ─── Status config ─────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
    actif: { label: "Actif", color: "var(--success)", bg: "rgba(34,197,94,.1)", icon: <CheckCircle className="w-3.5 h-3.5" /> },
    en_attente: { label: "En attente", color: "var(--primary)", bg: "rgba(59,130,246,.1)", icon: <Clock className="w-3.5 h-3.5" /> },
    inactif: { label: "Inactif", color: "var(--textGray)", bg: "rgba(107,114,128,.1)", icon: <XCircle className="w-3.5 h-3.5" /> },
    suspendu: { label: "Suspendu", color: "var(--textGray)", bg: "rgba(107,114,128,.1)", icon: <XCircle className="w-3.5 h-3.5" /> },
};

// ─── Toggle button ─────────────────────────────────────────────────────────

function ToggleStatusBtn({
    user,
    processing,
    onToggle,
}: {
    user: ManagedUser;
    processing: string | null;
    onToggle: (user: ManagedUser) => void;
}) {
    const isActive = user.status === "actif";
    const isPending = user.status === "en_attente";
    const isLoading = processing === user.id;

    const label = isActive ? "Désactiver" : "Activer";
    const btnColor = isActive ? "var(--primary)" : "var(--success)";
    const bgColor = isActive ? "rgba(59,130,246,.08)" : "rgba(34,197,94,.08)";
    const borderColor = isActive ? "rgba(59,130,246,.35)" : "rgba(34,197,94,.35)";

    return (
        <button
            disabled={isLoading}
            onClick={() => onToggle(user)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] tracking-widest font-mono border transition-all disabled:opacity-40"
            style={{ color: btnColor, background: bgColor, borderColor }}
            title={isPending ? "Activer pour permettre la connexion" : label}
        >
            {isLoading ? (
                <span className="w-3 h-3 border border-current border-t-transparent rounded-full" style={{ animation: "spin .7s linear infinite" }} />
            ) : isActive ? (
                <XCircle className="w-3 h-3" />
            ) : (
                <CheckCircle className="w-3 h-3" />
            )}
            {label}
        </button>
    );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SuperAdminUsers({ users, stats, flash }: Props) {
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState<UserStatus | "all">("all");
    const [processing, setProcessing] = useState<string | null>(null);

    const { props } = usePage<{ auth: { user: { name: string; last_name: string } } }>();
    const superAdmin = props.auth.user;

    const filtered = useMemo(() => {
        return users.filter((u) => {
            const matchSearch =
                !search ||
                `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase());
            const matchStatus = filterStatus === "all" || u.status === filterStatus;
            return matchSearch && matchStatus;
        });
    }, [users, search, filterStatus]);

    const pending = users.filter((u) => u.status === "en_attente");

    const handleToggleStatus = (user: ManagedUser) => {
        setProcessing(user.id);

        const nextStatus = user.status === "actif" ? "inactif" : "actif";

        router.post(
            `/users/${user.id}/set-status`,
            { status: nextStatus },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(null),
            }
        );
    };

    return (
        <>
            <Head title="ARCHIVAL-X — Gestion des accès" />

            <div className="sa-users-page min-h-screen text-[var(--foreground)] font-sans">

                {/* Background */}
                <div className="fixed inset-0 z-0" style={{ background: "rgba(255,255,255,1)" }} />
                <div className="fixed inset-0 z-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(59,130,246,0.06) 0%, transparent 70%)" }} />

                {/* Nav */}
                <nav className="relative z-20 border-b border-[var(--border)] bg-white/90 backdrop-blur-sm">
                    <div className="flex items-center justify-between px-6 md:px-10 py-4">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard" className="flex items-center gap-2 text-[var(--foreground)]/40 hover:text-[var(--foreground)] text-[13px] tracking-widest transition-colors no-underline">
                                <span className="text-xl text-[#3b82f6]"><FolderLock /></span>
                                <span className="hidden md:block">ARCHIVAL-X</span>
                            </Link>
                            <ChevronRight className="w-3 h-3 text-[var(--foreground)]" />
                            <div className="flex items-center gap-2 text-xs tracking-widest text-[#3b82f6]">
                                <Shield className="w-3.5 h-3.5" />
                                GESTION DES ACCÈS
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="text-[13px] text-[var(--muted-foreground)] hidden md:block">
                                {superAdmin.name} {superAdmin.last_name}
                            </span>
                            <span className="text-[13px] border border-[#3b82f6]/30 text-[#3b82f6]/70 px-2 py-1 tracking-widest">
                                SUPER ADMIN
                            </span>
                            <Link
                                href="/dashboard"
                                method="get"
                                as="button"
                                className="flex items-center gap-1.5 text-[13px] text-[var(--muted-foreground)] hover:text-[#3b82f6] tracking-widest transition-colors no-underline"
                            >
                                <LogOut className="w-3 h-3" />
                                <span className="hidden md:block">DASHBOARD</span>
                            </Link>
                        </div>
                    </div>
                </nav>

                <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-8">

                    {/* Flash message */}
                    {flash?.success && (
                        <div className="flex items-center gap-3 border border-[#10b981]/30 bg-[#10b981]/5 px-4 py-3 mb-6 text-[12px] text-[#10b981] tracking-wide">
                            <CheckCircle className="w-4 h-4 flex-shrink-0" />
                            {flash.success}
                        </div>
                    )}

                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 text-[#3b82f6] text-[11px] tracking-[0.2em] uppercase mb-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] sa-blink" />
                            Contrôle des accès utilisateurs
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-[var(--foreground)]" style={{ fontFamily: "'Inter', sans-serif" }}>
                            Gestion des <em className="text-[#3b82f6] not-italic">Connexions</em>
                        </h1>
                        <p className="text-[13px] text-[var(--muted-foreground)] mt-2 tracking-wide">
                            Activez ou désactivez l'accès de chaque utilisateur à la plateforme.
                        </p>
                    </div>

                    {/* Stats cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                        {[
                            { label: "Total", val: stats.total, color: "#0157e2ff", bg: "rgba(59,130,246,0.1)", icon: <Users className="w-8 h-8" /> },
                            { label: "Actifs", val: stats.active, color: "#10b981", bg: "rgba(16,185,129,0.1)", icon: <CheckCircle className="w-8 h-8" /> },
                            { label: "En attente", val: stats.pending, color: "#3b82f6", bg: "rgba(59,130,246,0.1)", icon: <Clock className="w-8 h-8" /> },
                            { label: "Inactifs", val: stats.inactive, color: "#ef4444", bg: "rgba(239,68,68,0.1)", icon: <XCircle className="w-8 h-8" /> },
                        ].map((s) => (
                            <div key={s.label} className="border p-4 rounded-md transition-all hover:-translate-y-0.5" style={{ backgroundColor: s.bg, borderColor: s.color + '40' }}>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[13px] tracking-widest uppercase font-bold" style={{ color: s.color }}>{s.label}</span>
                                    <span style={{ color: s.color }}>{s.icon}</span>
                                </div>
                                <div className="text-4xl font-bold font-sans" style={{ color: s.color }}>{s.val}</div>
                            </div>
                        ))}
                    </div>

                    {/* Pending alert banner */}
                    {pending.length > 0 && (
                        <div className="flex items-center justify-between border border-[#3b82f6]/30 bg-[#3b82f6]/5 px-4 py-3 mb-6">
                            <div className="flex items-center gap-2 text-[12px] text-[#3b82f6] tracking-wide">
                                <Clock className="w-4 h-4 flex-shrink-0" />
                                <strong>{pending.length} compte{pending.length > 1 ? "s" : ""}</strong>&nbsp;
                                en attente d'activation
                            </div>
                            <button
                                onClick={() => setFilterStatus("en_attente")}
                                className="text-[11px] text-[#3b82f6] hover:underline tracking-widest"
                            >
                                VOIR →
                            </button>
                        </div>
                    )}

                    {/* Filters */}
                    <div className="flex flex-col md:flex-row gap-3 mb-5">
                        {/* Search */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--muted-foreground)]" />
                            <input
                                type="text"
                                placeholder="Rechercher un utilisateur…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] text-sm font-sans pl-9 pr-4 py-2.5 outline-none focus:border-[#3b82f6]/40 placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic tracking-wide transition-colors"
                            />
                        </div>

                        {/* Status filter */}
                        <div className="flex flex-wrap gap-2">
                            {(["all", "actif", "en_attente", "inactif", "suspendu"] as const).map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setFilterStatus(s)}
                                    className="px-3 py-2 text-[11px] tracking-widest border transition-all"
                                    style={{
                                        borderColor: filterStatus === s ? "#3b82f6" : "rgba(128,128,128,0.2)",
                                        color: filterStatus === s ? "#3b82f6" : "var(--muted-foreground)",
                                        background: filterStatus === s ? "rgba(59,130,246,.08)" : "transparent",
                                    }}
                                >
                                    {s === "all" ? "TOUS" : s.replace("_", " ").toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="border border-[var(--border)] overflow-hidden">
                        {/* Table header */}
                        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-[var(--background)] border-b border-[var(--border)] text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase">
                            <div className="col-span-4">Utilisateur</div>
                            <div className="col-span-2">Rôle</div>
                            <div className="col-span-2">Département</div>
                            <div className="col-span-2">Statut</div>
                            <div className="col-span-2 text-right">Action</div>
                        </div>

                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-[var(--foreground)]">
                                <Users className="w-8 h-8 mb-3 opacity-30" />
                                <p className="text-[12px] tracking-widest">Aucun utilisateur trouvé</p>
                            </div>
                        ) : (
                            filtered.map((user, i) => {
                                const cfg = STATUS_CONFIG[user.status] ?? STATUS_CONFIG.inactif;
                                return (
                                    <div
                                        key={user.id}
                                        className="flex flex-wrap items-center justify-between md:grid md:grid-cols-12 gap-3 md:gap-4 px-4 md:px-5 py-4 border-b border-[var(--border)] transition-colors hover:bg-[var(--background)]"
                                        style={{ animationDelay: `${i * 30}ms` }}
                                    >
                                        {/* User */}
                                        <div className="w-full md:w-auto md:col-span-4">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="w-8 h-8 flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                                                    style={{ background: "rgba(59,130,246,.1)", border: "1px solid rgba(59,130,246,.2)", color: "#3b82f6" }}
                                                >
                                                    {user.firstName[0]}{user.lastName[0]}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-[13px] text-[var(--foreground)] truncate">{user.firstName} {user.lastName}</div>
                                                    <div className="text-[11px] text-[var(--muted-foreground)] truncate">{user.email}</div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Role */}
                                        <div className="hidden md:block md:col-span-2">
                                            <span className="text-[11px] text-[var(--muted-foreground)] tracking-wide capitalize">{user.role}</span>
                                        </div>

                                        {/* Department */}
                                        <div className="hidden md:block md:col-span-2">
                                            <span className="text-[11px] text-[var(--muted-foreground)]">{user.department || "—"}</span>
                                        </div>

                                        {/* Status badge */}
                                        <div className="md:col-span-2">
                                            <span
                                                className="inline-flex items-center gap-1.5 px-2 py-1 text-[10px] tracking-widest border"
                                                style={{ color: cfg.color, background: cfg.bg, borderColor: `${cfg.color}40` }}
                                            >
                                                {cfg.icon}
                                                <span>{cfg.label}</span>
                                            </span>
                                        </div>

                                        {/* Action */}
                                        <div className="flex-none md:col-span-2 flex justify-end">
                                            <ToggleStatusBtn
                                                user={user}
                                                processing={processing}
                                                onToggle={handleToggleStatus}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Count */}
                    <p className="text-[10px] text-[var(--foreground)] mt-3 tracking-widest text-right">
                        {filtered.length} / {users.length} utilisateur{users.length > 1 ? "s" : ""}
                    </p>
                </div>

                <style>{`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
                    .sa-users-page { font-family: 'Inter', sans-serif; }

                    @keyframes saBlink {
                        0%, 100% { opacity: 1; }
                        50%       { opacity: 0.2; }
                    }
                    .sa-blink { animation: saBlink 1.8s ease-in-out infinite; }

                    @keyframes spin { to { transform: rotate(360deg); } }
                `}</style>
            </div>
        </>
    );
}
