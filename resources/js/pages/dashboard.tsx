import { Head, router, usePage } from "@inertiajs/react";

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
}
`;

// ─── Types ──────────────────────────────────────────────────────────────────────

interface Stat {
    label: string;
    value: string;
    delta: string;
    up: boolean;
    icon: string;
}

interface RecentDoc {
    id: number;
    name: string;
    category: string;
    date: string;
    author: string;
    downloads: number;
    sensitivity: string;
}

interface MostViewedDoc {
    id: number;
    name: string;
    type: string;
    category: string;
    downloads: number;
    sensitivity: string;
}

interface SensitivityStat {
    key: string;
    label: string;
    color: string;
    count: number;
}

interface MonthStat {
    month: string;
    count: number;
}

interface CategoryStat {
    name: string;
    count: number;
}

interface ArchivingStats {
    bySensitivity: SensitivityStat[];
    byMonth: MonthStat[];
    topCategories: CategoryStat[];
}

interface Activity {
    action: string;
    item: string;
    time: string;
    icon: string;
}

interface Props {
    stats: Stat[];
    recentDocuments: RecentDoc[];
    mostViewed: MostViewedDoc[];
    archivingStats: ArchivingStats;
    activity: Activity[];
}

interface PageProps {
    auth?: {
        user?: {
            role?: string;
        };
    };
    [key: string]: unknown;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const sensitivityBadge: Record<string, string> = {
    public: "text-[var(--success)] border-[rgba(74,222,128,0.25)] bg-[rgba(74,222,128,0.06)]",
    interne: "text-[var(--info)] border-[rgba(96,165,250,0.25)] bg-[rgba(96,165,250,0.06)]",
    confidentiel: "text-[var(--warning)] border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.06)]",
    secret: "text-[var(--danger)] border-[rgba(248,113,113,0.25)] bg-[rgba(248,113,113,0.06)]",
};

const getStatConfig = (label: string, defaultIcon: string) => {
    const t = label.toLowerCase();
    if (t.includes('utilisateur') || t.includes('user') || t.includes('compte')) return { icon: '👥', color: '#60a5fa' };
    if (t.includes('document') || t.includes('archive')) return { icon: '📄', color: '#4ade80' };
    if (t.includes('taille') || t.includes('size') || t.includes('stockage')) return { icon: '💾', color: '#a78bfa' };
    if (t.includes('dossier') || t.includes('catégorie') || t.includes('folder')) return { icon: '📁', color: '#fbbf24' };
    if (t.includes('vue') || t.includes('consult') || t.includes('téléchargement') || t.includes('accès')) return { icon: '👁️', color: '#22d3ee' };
    if (t.includes('index') || t.includes('recherche')) return { icon: '🔍', color: '#f472b6' };
    if (t.includes('actif') || t.includes('en ligne')) return { icon: '🟢', color: '#4ade80' };
    if (t.includes('suspendu') || t.includes('inactif')) return { icon: '🔴', color: '#ef4444' };
    return { icon: defaultIcon || '📊', color: '#3b82f6' };
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function Dashboard({ stats, recentDocuments, mostViewed, archivingStats, activity }: Props) {
    const { auth } = usePage<PageProps>().props;
    const role = auth?.user?.role?.toLowerCase() ?? "";
    const isSuperAdmin = role === "super_admin";
    const maxMonth = Math.max(...archivingStats.byMonth.map((m) => m.count), 1);
    const maxCat = Math.max(...archivingStats.topCategories.map((c) => c.count), 1);
    const totalDocs = archivingStats.bySensitivity.reduce((s, v) => s + v.count, 0) || 1;

    return (
        <>
            <Head title="ARCHIVAL-X — Tableau de bord" />
            <style>{styleSheet}</style>

            <div className="relative z-10 min-h-screen max-w-[1300px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8 font-[Inter,sans-serif]">

                {/* ══ Statistiques globales ══════════════════════════════════════ */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                    {stats.map((s, i) => {
                        const config = getStatConfig(s.label, s.icon);
                        return (
                            <div
                                key={s.label}
                                className="rounded-lg border border-[var(--border)] hover:border-[var(--card-hover)] shadow-lg p-3 sm:p-5 transition-all duration-300 group overflow-hidden relative"
                                style={{ 
                                    animationDelay: `${i * 80}ms`, 
                                    '--card-hover': config.color,
                                    background: `linear-gradient(to bottom right, var(--background), ${config.color}15)`
                                } as React.CSSProperties}
                            >
                                <div className="absolute right-2 sm:right-3 bottom-0 sm:bottom-2 text-[45px] sm:text-[60px] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity select-none" style={{ color: config.color }}>{config.icon}</div>
                                <div className="flex items-start justify-between mb-2 sm:mb-4 relative z-10">
                                    <span className="text-base sm:text-xl transition-colors" style={{ color: config.color }}>{config.icon}</span>
                                    <span
                                        className="text-[9px] sm:text-[10px] tracking-widest px-1.5 sm:px-2 py-0.5 border bg-[var(--background)]"
                                        style={{
                                            color: s.up ? "var(--success)" : "var(--error)",
                                            borderColor: s.up ? "rgba(74,222,128,0.3)" : "rgba(238,0,85,0.3)"
                                        }}
                                    >
                                        {s.delta}
                                    </span>
                                </div>
                                <p className="font-bold text-[30px] sm:text-[34px] text-[var(--text)] leading-none mb-1 relative z-10">
                                    {s.value}
                                </p>
                                <p className="text-[12px] sm:text-[11px] tracking-[0.15em] sm:tracking-[0.18em] uppercase relative z-10" style={{ color: config.color }}>{s.label}</p>
                            </div>
                        )
                    })}
                </div>

                {/* ══ Derniers ajoutés + Activité ═══════════════════════════════ */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">

                    {/* Derniers documents ajoutés */}
                    <div>
                        <div className="flex items-center justify-between mb-4 border-b border-[var(--border)] pb-2">
                            <h3 className="text-[12px] text-[black] font-bold tracking-wide uppercase">Derniers documents ajoutés</h3>
                            <button
                                onClick={() => router.visit('/documents')}
                                className="bg-[var(--info)]/20 p-2 rounded-md border-[var(--info)] border-[1px] text-[12px] text-[var(--info)] tracking-widest hover:bg-[var(--info)] hover:text-[var(--white)] transition-colors duration-300 flex items-center gap-1 cursor-pointer font-bold"
                            >
                                Voir tout →
                            </button>
                        </div>

                        {recentDocuments.length === 0 ? (
                            <p className="text-[12px] text-[var(--foreground)] tracking-widest py-8 text-center">Aucun document archivé</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {recentDocuments.map((doc) => (
                                    <button
                                        key={doc.id}
                                        onClick={() => router.visit(`/documents/${doc.id}/viewer`)}
                                        className="rounded-md group flex items-center gap-3 sm:gap-4 p-3 sm:p-4 border border-[var(--border)] hover:border-[var(--primary)] transition-all duration-300 bg-[var(--background)] hover:bg-[var(--card)] text-left w-full"
                                    >
                                        <div className="w-8 sm:w-10 h-10 sm:h-12 flex-shrink-0 flex items-center justify-center border border-[var(--border)] text-lg sm:text-[20px] text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-[var(--foreground)] transition-all">
                                            📄
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[12px] sm:text-[12px] text-[var(--foreground)] tracking-wide truncate mb-0.5 group-hover:text-[var(--primary)] transition-colors font-bold">{doc.name}</p>
                                            <p className="text-[10px] sm:text-[11px] text-[var(--muted-foreground)] tracking-widest uppercase truncate">{doc.category} · <span className="hidden sm:inline">{doc.date} · </span>{doc.author}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                            <span className={`text-[9px] tracking-widest px-1.5 py-0.5 border uppercase ${sensitivityBadge[doc.sensitivity] ?? sensitivityBadge.public}`}>
                                                <span className="hidden sm:inline">{doc.sensitivity}</span>
                                                <span className="sm:hidden">{doc.sensitivity.slice(0, 3)}</span>
                                            </span>
                                            <p className="text-[14px] sm:text-[13px] text-[var(--muted-foreground)] font-mono">{doc.downloads} ↓</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Activité récente */}
                    <div className="flex flex-col gap-6">
                        <div className="bg-[#4FACFE] rounded-lg shadow-md border border-[var(--border)] p-5">
                            <p className="text-center text-[16px] text-white tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-5 font-bold">Activité récente</p>
                            {activity.length === 0 ? (
                                <p className="text-[13px] text-white tracking-widest">Aucune activité</p>
                            ) : (
                                <div className="flex flex-col">
                                    {activity.map((a, i) => (
                                        <div key={i} className="flex bg-white mb-2 rounded-md p-2 items-start gap-3 py-3 border-b border-[var(--border)] last:border-0">
                                            <div className="w-9 h-9 flex-shrink-0 border border-[var(--border)] flex items-center justify-center text-[19px] text-black mt-0.5">
                                                {a.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[11px] text-black tracking-wide mb-0.5 font-medium">{a.action}</p>
                                                <p className="text-[12px] text-black tracking-wide truncate font-bold">{a.item}</p>
                                            </div>
                                            <p className="text-[12px] text-black font-bold tracking-wide flex-shrink-0 mt-0.5">{a.time}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Raccourcis */}
                        <div className="bg-[#43e97b] rounded-md shadow-md border border-[var(--border)] p-5">
                            <p className="text-[16px] font-bold text-center tracking-[0.2em] uppercase text-white mb-4">Raccourcis</p>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { icon: "⬡", label: "Archives", href: "/documents" },
                                    { icon: "✎", label: "Rédiger", href: "/documents/compose" },
                                    { icon: "◉", label: "Recherche", href: "/search" },
                                    ...(isSuperAdmin
                                        ? [{ icon: "▣", label: "Accès", href: "/super-admin/users" }]
                                        : [{ icon: "▣", label: "Utilisateurs", href: "/users" }]),
                                ].map((a) => (
                                    <button
                                        key={a.label}
                                        onClick={() => router.visit(a.href)}
                                        className="flex flex-col items-center gap-2 py-4 px-2 border border-white text-white rounded-md hover:bg-white hover:border-[#43e97b] transition-all group"
                                    >
                                        <span className="text-xl text-white group-hover:text-[#43e97b] transition-colors">{a.icon}</span>
                                        <span className="font-bold text-[11px] text-white tracking-widest group-hover:text-[#43e97b] transition-colors text-center leading-tight">{a.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ══ Documents les plus consultés + Statistiques d'archivage ══ */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">

                    {/* Documents les plus consultés */}
                    <div className="bg-[var(--background)] rounded-md shadow-md border border-[var(--border)] p-5">
                        <div className="flex items-center justify-between mb-5 border-b border-[var(--border)] pb-3">
                            <h3 className="text-[11px] tracking-[0.2em] uppercase text-[var(--muted-foreground)]">Documents les plus consultés</h3>
                            <span className="text-[10px] text-[var(--foreground)] tracking-widest font-mono">↓ Téléchargements</span>
                        </div>

                        {mostViewed.length === 0 ? (
                            <p className="text-[12px] text-[var(--foreground)] tracking-widest py-6 text-center">Aucune consultation enregistrée</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {mostViewed.map((doc, idx) => (
                                    <button
                                        key={doc.id}
                                        onClick={() => router.visit(`/documents/${doc.id}/viewer`)}
                                        className="group flex items-center gap-3 py-3 px-3 hover:bg-[var(--card)] border border-transparent hover:border-[var(--primary)] transition-all text-left w-full"
                                    >
                                        {/* Rang */}
                                        <span className="text-[13px] font-mono text-[var(--foreground)] w-5 flex-shrink-0 group-hover:text-[var(--primary)] transition-colors">
                                            {idx + 1}
                                        </span>
                                        {/* Type badge */}
                                        <span className="text-[9px] font-mono tracking-widest border border-[var(--border)] px-1.5 py-0.5 text-[var(--muted-foreground)] flex-shrink-0 w-10 text-center">
                                            {doc.type}
                                        </span>
                                        {/* Titre + catégorie */}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[11px] text-[var(--muted-foreground)] truncate group-hover:text-[var(--primary)] transition-colors font-bold">{doc.name}</p>
                                            <p className="text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase truncate">{doc.category}</p>
                                        </div>
                                        {/* Compteur + niveau */}
                                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                            <span className="text-[14px] font-mono text-[var(--primary)]">{doc.downloads}</span>
                                            <span className={`text-[9px] tracking-widest px-1 py-0.5 border uppercase ${sensitivityBadge[doc.sensitivity] ?? sensitivityBadge.public}`}>
                                                {doc.sensitivity}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Statistiques d'archivage */}
                    <div className="flex flex-col gap-4">

                        {/* Tendance mensuelle (6 mois) */}
                        <div className="bg-[var(--background)] rounded-md shadow-md border border-[var(--border)] p-5">
                            <p className="text-[12px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-4 font-bold">Archives par mois</p>
                            <div className="flex items-end gap-1.5 h-20">
                                {archivingStats.byMonth.map((m) => {
                                    const pct = maxMonth > 0 ? (m.count / maxMonth) * 100 : 0;

                                    return (
                                        <div key={m.month} className="flex flex-col items-center flex-1 gap-1">
                                            <span className="text-[9px] font-mono text-[var(--muted-foreground)]">{m.count > 0 ? m.count : ''}</span>
                                            <div className="w-full relative" style={{ height: '52px' }}>
                                                <div
                                                    className="absolute bottom-0 left-0 right-0 transition-all duration-500"
                                                    style={{
                                                        height: `${Math.max(pct, m.count > 0 ? 8 : 2)}%`,
                                                        backgroundColor: pct > 0 ? 'var(--primary)' : 'var(--border)',
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[9px] text-[var(--muted-foreground)] tracking-widest uppercase">{m.month}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Répartition par niveau de sensibilité */}
                        <div className="bg-[var(--background)] rounded-md shadow-md border border-[var(--border)] p-5">
                            <p className="text-[12px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-4 font-bold">Répartition par sensibilité</p>
                            <div className="flex flex-col gap-2.5">
                                {archivingStats.bySensitivity.map((s) => {
                                    const pct = totalDocs > 0 ? Math.round((s.count / totalDocs) * 100) : 0;

                                    return (
                                        <div key={s.key}>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-[11px] text-[var(--muted-foreground)] tracking-widest uppercase font-bold">{s.label}</span>
                                                <span className="text-[11px] font-mono font-bold" style={{ color: s.color }}>{s.count} <span className="text-[var(--foreground)]">({pct}%)</span></span>
                                            </div>
                                            <div className="h-1 w-full bg-[var(--border)]">
                                                <div
                                                    className="h-full transition-all duration-700"
                                                    style={{ width: `${pct}%`, backgroundColor: s.color }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Top catégories */}
                        {archivingStats.topCategories.length > 0 && (
                            <div className="bg-[var(--background)] rounded-md shadow-md border border-[var(--border)] p-5">
                                <p className="text-[12px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-4 font-bold">Top catégories</p>
                                <div className="flex flex-col gap-2">
                                    {archivingStats.topCategories.map((c) => {
                                        const pct = maxCat > 0 ? Math.round((c.count / maxCat) * 100) : 0;

                                        return (
                                            <div key={c.name} className="flex items-center gap-3">
                                                <span className="text-[11px] text-[var(--muted-foreground)] tracking-wide w-20 sm:w-28 truncate flex-shrink-0 font-bold">{c.name}</span>
                                                <div className="flex-1 h-1 bg-[var(--border)]">
                                                    <div
                                                        className="h-full bg-[var(--primary)] transition-all duration-700"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                                <span className="text-[11px] font-mono text-[var(--muted-foreground)] w-5 text-right font-bold">{c.count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </>
    );
}
