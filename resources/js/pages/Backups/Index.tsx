import { Head, router, usePage } from "@inertiajs/react";
import { useState } from "react";
import { Archive, Database, FileArchive, HardDrive, RotateCcw, ShieldAlert, Trash2, X } from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────────

interface Backup {
    id: string;
    date: string | null;
    date_human: string;
    type: string;
    size: string;
    contents: string[];
}

interface TrashedDoc {
    id: number;
    title: string;
    file_type: string;
    category: string;
    author: string;
    deleted_at: string;
}

interface LongTermDoc {
    id: number;
    title: string;
    file_type: string;
    category: string;
    author: string;
    archived_at: string;
    archive_reason: string;
    expires_at: string;
}

interface Props {
    backups: Backup[];
    trashed: TrashedDoc[];
    longTermArchived: LongTermDoc[];
}

interface PageProps {
    flash?: { success?: string; error?: string };
    [key: string]: unknown;
}

// ─── Modal confirmation suppression définitive ────────────────────────────────

function ForceDeleteModal({
    doc,
    onClose,
}: {
    doc: TrashedDoc;
    onClose: () => void;
}) {
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        router.delete(`/documents/${doc.id}/force`, {
            data: { confirm },
            onFinish: () => { setLoading(false); onClose(); },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-[var(--background)] border border-[#e05050] w-full max-w-md mx-4 p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-[#e05050]">
                        <ShieldAlert className="w-4 h-4" />
                        <span className="text-[12px] tracking-widest uppercase">Suppression définitive</span>
                    </div>
                    <button onClick={onClose} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <p className="text-[13px] text-[var(--foreground)] mb-1 tracking-wide">
                    Vous êtes sur le point de supprimer définitivement&nbsp;:
                </p>
                <p className="text-[13px] text-[#C8A97E] font-mono mb-4">«&nbsp;{doc.title}&nbsp;»</p>
                <p className="text-[11px] text-[var(--muted-foreground)] mb-5 leading-relaxed">
                    Cette action est <strong className="text-[#e05050]">irréversible</strong>. Le fichier physique sera effacé du serveur.
                    Tapez <span className="font-mono text-[#e05050]">SUPPRIMER</span> pour confirmer.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="SUPPRIMER"
                        className="w-full bg-[var(--input)] border border-[var(--border)] focus:border-[#e05050] text-[var(--foreground)] px-3 py-2 text-[13px] font-mono tracking-widest outline-none"
                    />
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 border border-[var(--border)] text-[var(--muted-foreground)] text-[11px] tracking-widest hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={confirm !== "SUPPRIMER" || loading}
                            className="flex-1 py-2 bg-[#e05050] text-white text-[11px] tracking-widest disabled:opacity-40 hover:opacity-90 transition-opacity"
                        >
                            {loading ? "..." : "Supprimer définitivement"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function BackupsIndex({ backups, trashed, longTermArchived }: Props) {
    const { flash } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<"backups" | "trashed" | "longterm">("backups");
    const [forceDeleteTarget, setForceDeleteTarget] = useState<TrashedDoc | null>(null);
    const [launchingBackup, setLaunchingBackup] = useState(false);

    const handleLaunchBackup = () => {
        setLaunchingBackup(true);
        router.post("/backups", {}, { onFinish: () => setLaunchingBackup(false) });
    };

    const handleRestore = (doc: TrashedDoc) => {
        router.post(`/documents/${doc.id}/restore`);
    };

    const handleDeleteBackup = (backupId: string) => {
        if (!window.confirm(`Supprimer la sauvegarde ${backupId} ?`)) return;
        router.delete(`/backups/${backupId}`);
    };

    const tabs = [
        { key: "backups",  label: "Sauvegardes",        icon: <Database className="w-3.5 h-3.5" />,    count: backups.length },
        { key: "trashed",  label: "Corbeille",           icon: <Trash2 className="w-3.5 h-3.5" />,      count: trashed.length },
        { key: "longterm", label: "Archivage long terme",icon: <Archive className="w-3.5 h-3.5" />,     count: longTermArchived.length },
    ] as const;

    return (
        <>
            <Head title="ARCHIVAL-X — Sauvegardes & Sécurité" />

            {/* Flash */}
            {flash?.success && (
                <div className="max-w-[1300px] mx-auto px-6 pt-4">
                    <div className="bg-[rgba(74,222,128,.08)] border border-[rgba(74,222,128,.3)] px-4 py-3 text-[12px] text-[#4ade80] tracking-wide">
                        {flash.success}
                    </div>
                </div>
            )}

            <div className="relative z-10 min-h-screen max-w-[1300px] mx-auto px-6 py-8">

                {/* En-tête */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-[18px] text-[var(--foreground)] tracking-wider font-mono mb-1">Sauvegardes & Sécurité</h1>
                        <p className="text-[11px] text-[var(--muted-foreground)] tracking-widest uppercase">
                            Sauvegarde automatique quotidienne · Protection contre suppression accidentelle · Archivage longue durée
                        </p>
                    </div>
                    <button
                        onClick={handleLaunchBackup}
                        disabled={launchingBackup}
                        className="flex items-center gap-2 bg-[#C8A97E] text-[var(--foreground)] px-4 py-2.5 text-[11px] tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                        <HardDrive className="w-4 h-4" />
                        {launchingBackup ? "En cours..." : "Sauvegarder maintenant"}
                    </button>
                </div>

                {/* Info banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                    {[
                        {
                            icon: <Database className="w-4 h-4" />,
                            title: "Sauvegarde automatique",
                            desc: "Chaque nuit à 02h00 — base de données + fichiers archivés (ZIP)",
                            color: "#4ade80",
                        },
                        {
                            icon: <RotateCcw className="w-4 h-4" />,
                            title: "Protection accidentelle",
                            desc: "Les suppressions passent par la corbeille. Restauration possible par un admin.",
                            color: "#60a5fa",
                        },
                        {
                            icon: <Archive className="w-4 h-4" />,
                            title: "Archivage longue durée",
                            desc: "Documents expirés depuis > 90 jours automatiquement archivés à 03h00.",
                            color: "#C8A97E",
                        },
                    ].map((item) => (
                        <div key={item.title} className="bg-[var(--background)] border border-[var(--border)] p-4 flex items-start gap-3">
                            <span style={{ color: item.color }}>{item.icon}</span>
                            <div>
                                <p className="text-[12px] text-[var(--foreground)] tracking-wide mb-1">{item.title}</p>
                                <p className="text-[10px] text-[var(--muted-foreground)] leading-relaxed">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Onglets */}
                <div className="flex border-b border-[var(--border)] mb-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className="flex items-center gap-2 px-5 py-3 text-[11px] tracking-widest uppercase transition-all"
                            style={{
                                color: activeTab === tab.key ? "#C8A97E" : "var(--muted-foreground)",
                                borderBottom: activeTab === tab.key ? "2px solid #C8A97E" : "2px solid transparent",
                                background: activeTab === tab.key ? "rgba(200,169,126,0.04)" : "transparent",
                            }}
                        >
                            {tab.icon}
                            {tab.label}
                            {tab.count > 0 && (
                                <span className="text-[9px] font-mono px-1.5 py-0.5 border border-[var(--border)] text-[var(--muted-foreground)]">
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Tab : Sauvegardes ── */}
                {activeTab === "backups" && (
                    <div>
                        {backups.length === 0 ? (
                            <div className="text-center py-16 text-[var(--foreground)] text-[13px] tracking-widest">
                                Aucune sauvegarde disponible. Cliquez sur « Sauvegarder maintenant ».
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {backups.map((backup) => (
                                    <div
                                        key={backup.id}
                                        className="flex items-center gap-4 p-4 bg-[var(--background)] border border-[var(--border)] hover:border-[#C8A97E] transition-all group"
                                    >
                                        <HardDrive className="w-5 h-5 text-[var(--foreground)] group-hover:text-[#C8A97E] flex-shrink-0 transition-colors" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[13px] text-[var(--foreground)] font-mono tracking-wide mb-0.5">{backup.date_human}</p>
                                            <div className="flex items-center gap-3 text-[10px] text-[var(--muted-foreground)]">
                                                <span>{backup.size}</span>
                                                <span>·</span>
                                                <span className="uppercase tracking-widest">{backup.type}</span>
                                                <span>·</span>
                                                <span>{backup.contents.length} fichier(s)</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            {backup.contents.map((f) => (
                                                <span key={f} className="text-[9px] border border-[var(--border)] px-1.5 py-0.5 text-[var(--muted-foreground)] font-mono">
                                                    {f.includes('sqlite') ? 'DB' : f.includes('zip') ? 'ZIP' : 'JSON'}
                                                </span>
                                            ))}
                                            <button
                                                onClick={() => handleDeleteBackup(backup.id)}
                                                className="ml-2 w-7 h-7 flex items-center justify-center border border-[var(--border)] text-[var(--foreground)] hover:border-[#e05050] hover:text-[#e05050] transition-all"
                                                title="Supprimer cette sauvegarde"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ── Tab : Corbeille ── */}
                {activeTab === "trashed" && (
                    <div>
                        {trashed.length === 0 ? (
                            <div className="text-center py-16 text-[var(--foreground)] text-[13px] tracking-widest">
                                La corbeille est vide.
                            </div>
                        ) : (
                            <>
                                <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide mb-4">
                                    Ces documents ont été supprimés et peuvent être restaurés. Utilisez la suppression définitive avec précaution — elle est irréversible.
                                </p>
                                <div className="flex flex-col gap-2">
                                    {trashed.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="flex items-center gap-4 p-4 bg-[var(--background)] border border-[var(--border)] hover:border-[#C8A97E] transition-all group"
                                        >
                                            <FileArchive className="w-5 h-5 text-[var(--foreground)] group-hover:text-[#C8A97E] flex-shrink-0 transition-colors" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[13px] text-[var(--foreground)] tracking-wide truncate mb-0.5 group-hover:text-[#C8A97E] transition-colors">
                                                    {doc.title}
                                                    <span className="text-[10px] text-[var(--muted-foreground)] font-mono ml-2">.{doc.file_type}</span>
                                                </p>
                                                <p className="text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase">
                                                    {doc.category} · {doc.author} · Supprimé le {doc.deleted_at}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                <button
                                                    onClick={() => handleRestore(doc)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[#4ade80] hover:text-[#4ade80] transition-all text-[10px] tracking-widest"
                                                >
                                                    <RotateCcw className="w-3 h-3" />
                                                    Restaurer
                                                </button>
                                                <button
                                                    onClick={() => setForceDeleteTarget(doc)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[#e05050] hover:text-[#e05050] transition-all text-[10px] tracking-widest"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                    Supprimer définitivement
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* ── Tab : Archivage long terme ── */}
                {activeTab === "longterm" && (
                    <div>
                        {longTermArchived.length === 0 ? (
                            <div className="text-center py-16 text-[var(--foreground)] text-[13px] tracking-widest">
                                Aucun document en archivage longue durée.
                            </div>
                        ) : (
                            <>
                                <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide mb-4">
                                    Ces documents ont expiré depuis plus de 90 jours et ont été transférés en archivage longue durée automatiquement.
                                </p>
                                <div className="flex flex-col gap-2">
                                    {longTermArchived.map((doc) => (
                                        <div
                                            key={doc.id}
                                            className="flex items-center gap-4 p-4 bg-[var(--background)] border border-[var(--border)] hover:border-[#C8A97E] transition-all group"
                                        >
                                            <Archive className="w-5 h-5 text-[var(--foreground)] group-hover:text-[#C8A97E] flex-shrink-0 transition-colors" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[13px] text-[var(--foreground)] tracking-wide truncate mb-0.5 group-hover:text-[#C8A97E] transition-colors">
                                                    {doc.title}
                                                    <span className="text-[10px] text-[var(--muted-foreground)] font-mono ml-2">.{doc.file_type}</span>
                                                </p>
                                                <p className="text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase">
                                                    {doc.category} · {doc.author} · Expiré le {doc.expires_at}
                                                </p>
                                                <p className="text-[10px] text-[var(--foreground)] tracking-wide mt-0.5">{doc.archive_reason}</p>
                                            </div>
                                            <div className="flex-shrink-0 text-right">
                                                <p className="text-[10px] font-mono text-[#C8A97E]">{doc.archived_at}</p>
                                                <p className="text-[9px] text-[var(--foreground)] tracking-widest uppercase mt-0.5">Archivé le</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Modal suppression définitive */}
            {forceDeleteTarget && (
                <ForceDeleteModal
                    doc={forceDeleteTarget}
                    onClose={() => setForceDeleteTarget(null)}
                />
            )}
        </>
    );
}
