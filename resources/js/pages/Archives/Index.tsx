import { Head, usePage, router } from "@inertiajs/react";
import { useState } from "react";
import UploadModal from "@/components/UploadModal";
import { useRole } from "@/hooks/useRole";



// ─── Types ─────────────────────────────────────────────────────────────────────

interface Archive {
    id: string;
    reference: string;
    title: string;
    category: string;
    department: string;
    author: string;
    createdAt: string;
    updatedAt: string;
    expiresAt: string | null;
    status: "actif" | "archivé" | "confidentiel" | "détruit";
    format: string;
    size: string;
    version: number;
    tags: string[];
    accessLevel: "public" | "interne" | "confidentiel" | "secret";
    isProtected?: boolean;
    downloads: number;
    views: number;
}

interface Folder {
    id: string;
    name: string;
    count: number;
    size: string;
    color: string;
    icon: string;
    lastModified: string;
    parent_id: string | null;
    children: Folder[];
}

interface ArchiveStat {
    val: string;
    label: string;
    delta: string;
    icon: string;
    up: boolean;
}

const statusConfig = {
    actif: { color: "var(--success)", bg: "rgba(34,197,94,.07)", border: "rgba(34,197,94,.3)", dot: "●", label: "Actif" },
    archivé: { color: "var(--primary)", bg: "rgba(59,130,246,.07)", border: "rgba(59,130,246,.3)", dot: "◌", label: "Archivé" },
    confidentiel: { color: "var(--warning)", bg: "rgba(245,158,11,.07)", border: "rgba(245,158,11,.3)", dot: "▲", label: "Confidentiel" },
    détruit: { color: "var(--textDark)", bg: "rgba(148,163,184,.07)", border: "rgba(148,163,184,.3)", dot: "✕", label: "Détruit" },
};

const accessConfig = {
    public: { color: "var(--success)", label: "Pub" },
    interne: { color: "var(--primary)", label: "Int" },
    confidentiel: { color: "var(--warning)", label: "Confid" },
    secret: { color: "var(--danger)", label: "Sec" },
};

const formatIcon: Record<string, string> = { PDF: "📄", DOCX: "📝", XLSX: "📊", ZIP: "🗜", JPG: "🖼", PNG: "🖼" };

// ─── Components ────────────────────────────────────────────────────────────────

const getStatConfig = (label: string, defaultIcon: string) => {
    const t = label.toLowerCase();

    if (t.includes('utilisateur') || t.includes('user') || t.includes('compte')) {
        return { icon: '👥', color: '#60a5fa' };
    }

    if (t.includes('document') || t.includes('archive')) {
        return { icon: '📄', color: '#4ade80' };
    }

    if (t.includes('taille') || t.includes('size') || t.includes('stockage')) {
        return { icon: '💾', color: '#a78bfa' };
    }

    if (t.includes('dossier') || t.includes('catégorie') || t.includes('folder')) {
        return { icon: '📁', color: '#fbbf24' };
    }

    if (t.includes('vue') || t.includes('consult') || t.includes('téléchargement') || t.includes('accès')) {
        return { icon: '👁️', color: '#22d3ee' };
    }

    if (t.includes('index') || t.includes('recherche')) {
        return { icon: '🔍', color: '#f472b6' };
    }

    if (t.includes('actif') || t.includes('en ligne')) {
        return { icon: '🟢', color: '#4ade80' };
    }

    if (t.includes('suspendu') || t.includes('inactif') || t.includes('bloqué')) {
        return { icon: '🔴', color: '#f87171' };
    }

    return { icon: defaultIcon || '📊', color: '#3b82f6' };
};

function StatCard({ val, label, delta, icon, up }: { val: string; label: string; delta: string; icon: string; up: boolean }) {
    const config = getStatConfig(label, icon);

    return (
        <div
            className="rounded-lg border border-[var(--border)] p-3 sm:p-5 hover:border-[var(--card-hover)] transition-all duration-300 group relative overflow-hidden"
            style={{
                '--card-hover': config.color,

                background: `linear-gradient(to bottom right, var(--card), ${config.color}15)`
            } as React.CSSProperties}
        >
            <div className="absolute right-2 sm:right-3 bottom-0 sm:bottom-2 text-[45px] sm:text-[60px] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity select-none" style={{ color: config.color }}>{config.icon}</div>
            <div className="flex items-start justify-between mb-3 relative z-10">
                <span className="text-[13px] sm:text-lg transition-colors" style={{ color: config.color }}>{config.icon}</span>
                <span className="text-[13px] sm:text-[13px] px-1.5 sm:px-2 py-0.5 border tracking-widest bg-[var(--background)]"
                    style={{ color: up ? "var(--success)" : "var(--error)", borderColor: up ? "rgba(74,222,128,.3)" : "rgba(224,80,80,.3)" }}>
                    {delta}
                </span>
            </div>
            <div className="font-['Inter'] text-[32px] sm:text-[30px] font-bold text-[var(--foreground)] leading-none mb-1 relative z-10">{val}</div>
            <div className="text-[13px] sm:text-[13px] tracking-[0.18em] uppercase relative z-10" style={{ color: config.color }}>{label}</div>
        </div>
    );
}

function FolderCard({ folder, onClick, onDelete }: { folder: Folder; onClick: () => void; onDelete?: () => void }) {
    return (
        <div className="bg-[var(--card)] rounded-md shadow-md border border-[var(--border)] hover:border-[#3b82f6] transition-all duration-300 group relative overflow-hidden">
            {onDelete && (
                <button
                    onClick={(e) => {
                        e.stopPropagation(); onDelete();
                    }}
                    title="Supprimer ce dossier"
                    className="absolute top-16 right-2 z-10 w-6 h-6 flex items-center justify-center text-[14px] text-[var(--text)] hover:text-[#e05050] hover:bg-[rgba(224,80,80,.08)] border border-transparent hover:border-[rgba(224,80,80,.3)] transition-all opacity-0 group-hover:opacity-100"
                >
                    <span className="text-[12px] leading-none">✕</span>
                </button>
            )}
            <button onClick={onClick} className="w-full p-5 text-left relative">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: `radial-gradient(circle at 30% 30%, ${folder.color}08 0%, transparent 70%)` }} />
                <div className="flex items-start justify-between mb-4 relative">
                    <div className="w-10 h-10 flex items-center justify-center text-xl border border-[var(--border)] group-hover:border-[#3b82f6] transition-colors bg-[var(--background)]">
                        {folder.icon}
                    </div>
                    <span className="text-[14px] text-[var(--text)] tracking-wide">{folder.lastModified}</span>
                </div>
                <div className="relative">
                    <div className="text-[14px] text-[var(--foreground)] tracking-wide mb-1 group-hover:text-[#3b82f6] transition-colors">{folder.name}</div>
                    <div className="flex items-center gap-3">
                        <span className="text-[14px] text-[var(--text)]">{folder.count} docs</span>
                        <span className="text-[var(--foreground)] text-xs">·</span>
                        <span className="text-[14px] text-[var(--text)]">{folder.size}</span>
                    </div>
                </div>
                <div className="mt-3 h-0.5 bg-[var(--border)] relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 transition-all duration-500 group-hover:right-0"
                        style={{ background: folder.color, right: "60%", opacity: 0.6 }} />
                </div>
            </button>
        </div>
    );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
interface UserProp {
    name: string;
    last_name?: string;
    email: string;
    role?: string;
}

interface CategoryOption {
    id: number;
    name: string;
}

interface PageProps {
    auth: { user: UserProp };
    archiveStats: ArchiveStat[];
    folders: Folder[];
    categories: CategoryOption[];
    documents: {
        data: Archive[];
        total: number;
        current_page: number;
        last_page: number;
    };
    [key: string]: unknown;
}


export default function Index() {
    const { archiveStats, folders, documents, categories } = usePage<PageProps>().props;
    const archives = documents?.data ?? [];
    const pagination = documents;
    const { isAdmin, isGestionnaire, canExportDocuments } = useRole();

    const [view, setView] = useState<"folders" | "list">("folders");
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [folderStack, setFolderStack] = useState<Folder[]>([]);
    const activeFolder = folderStack.length > 0 ? folderStack[folderStack.length - 1] : null;
    const [showModal, setShowModal] = useState<null | "folder" | "detail" | "destroy">(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedArchive, setSelectedArchive] = useState<Archive | null>(null);
    const [searchQ, setSearchQ] = useState("");
    const [filterStatus, setFilterStatus] = useState("Tous");
    const [filterDept, setFilterDept] = useState("Tous");

    // Folder form state
    const [folderName, setFolderName] = useState("");
    const [folderColor, setFolderColor] = useState("#3b82f6");
    const [folderAccess, setFolderAccess] = useState("Interne");
    const [createFolderParentId, setCreateFolderParentId] = useState<string | null>(null);
    const [deleteFolderTarget, setDeleteFolderTarget] = useState<Folder | null>(null);

    // Password protection state
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [docPassword, setDocPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordAction, setPasswordAction] = useState<"view" | "download">("view");
    const [passwordDocId, setPasswordDocId] = useState<string | null>(null);

    const activeFolderNames = activeFolder
        ? [activeFolder.name, ...(activeFolder.children ?? []).map((c) => c.name)]
        : null;

    const filteredArchives = archives.filter(a => {
        const matchFolder = !activeFolderNames || activeFolderNames.includes(a.category);
        const matchQ = !searchQ || a.title.toLowerCase().includes(searchQ.toLowerCase()) || a.reference.toLowerCase().includes(searchQ.toLowerCase());
        const matchStatus = filterStatus === "Tous" || a.status === filterStatus;
        const matchDept = filterDept === "Tous" || a.department === filterDept;

        return matchFolder && matchQ && matchStatus && matchDept;
    });

    const toggleSelect = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }

            return next;
        });
    };
    const toggleAll = () => {
        setSelected(prev => prev.size === filteredArchives.length ? new Set() : new Set(filteredArchives.map(a => a.id)));
    };

    const handleDownloadSingle = (docId: string) => {
        const doc = archives.find(a => a.id === docId);

        if (doc?.isProtected) {
            setPasswordDocId(docId);
            setPasswordAction("download");
            setDocPassword("");
            setPasswordError("");
            setShowPasswordModal(true);

            return;
        }

        const link = document.createElement('a');
        link.href = `/documents/${docId}`;
        link.click();
    };

    const handleDownloadMultiple = () => {
        if (selected.size === 0) {
            return;
        }

        // Pour télécharger plusieurs fichiers, nous en téléchargeons un par un
        // (les navigateurs ne permettent généralement pas de ZIP natif)
        const docIds = Array.from(selected);

        // Télécharger chaque fichier avec un délai pour éviter les blocages
        docIds.forEach((docId, index) => {
            setTimeout(() => {
                const link = document.createElement('a');
                link.href = `/documents/${docId}`;
                link.click();
            }, index * 500); // 500ms entre chaque téléchargement
        });
    };

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    const handleDeleteDocument = async () => {
        try {
            if (selectedArchive) {
                // Delete single document
                await fetch(`/documents/${selectedArchive.id}`, {
                    method: 'DELETE',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                });
            } else if (selected.size > 0) {
                // Delete multiple documents
                const docIds = Array.from(selected);

                for (const id of docIds) {
                    await fetch(`/documents/${id}`, {
                        method: 'DELETE',
                        headers: {
                            'X-Requested-With': 'XMLHttpRequest',
                            'X-CSRF-TOKEN': csrfToken,
                        },
                    });
                }
            }

            // Refresh the page to get updated document list
            router.reload();
            setShowModal(null);
        } catch (error) {
            console.error('Delete failed:', error);
            alert('Erreur lors de la suppression.');
        }
    };

    const handleDeleteFolder = async () => {
        if (!deleteFolderTarget) {
            return;
        }

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

        try {
            const response = await fetch(`/categories/${deleteFolderTarget.id}`, {
                method: "DELETE",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    "X-CSRF-TOKEN": csrfToken,
                },
            });

            if (response.ok || response.redirected) {
                setDeleteFolderTarget(null);
                setFolderStack(prev => prev.filter(f => f.id !== deleteFolderTarget.id));
                router.reload();
            } else {
                alert("Erreur lors de la suppression du dossier.");
            }
        } catch {
            alert("Erreur lors de la suppression du dossier.");
        }
    };

    const handleCreateFolder = async () => {
        if (!folderName.trim()) {
            alert("Veuillez entrer un nom pour le dossier");

            return;
        }

        try {
            const response = await fetch("/categories", {
                method: "POST",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": csrfToken,
                },
                body: JSON.stringify({
                    name: folderName,
                    description: `Color: ${folderColor}, Access: ${folderAccess}`,
                    parent_id: createFolderParentId,
                }),
            });

            if (response.ok) {
                router.reload();
                setShowModal(null);
                setFolderName("");
                setFolderColor("#3b82f6");
                setFolderAccess("Interne");
                setCreateFolderParentId(null);
            } else {
                const error = await response.json();
                alert(`Erreur: ${error.message || "Impossible de créer le dossier"}`);
            }
        } catch (error) {
            console.error('Create folder failed:', error);
            alert('Erreur lors de la création du dossier.');
        }
    };

    const handleConsultDocument = async () => {
        if (!selectedArchive) {
            return;
        }

        if (selectedArchive.isProtected) {
            setPasswordDocId(selectedArchive.id);
            setPasswordAction("view");
            setDocPassword("");
            setPasswordError("");
            setShowPasswordModal(true);

            return;
        }

        router.visit(`/documents/${selectedArchive.id}/viewer`);
        setShowModal(null);
    };

    const handlePasswordSubmit = async () => {
        if (!passwordDocId || !docPassword.trim()) {
            setPasswordError("Veuillez entrer le mot de passe.");

            return;
        }

        try {
            const resp = await fetch(`/documents/${passwordDocId}/verify-password`, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ password: docPassword }),
            });

            const data = await resp.json();

            if (data.valid) {
                setShowPasswordModal(false);

                if (passwordAction === "view") {
                    router.visit(`/documents/${passwordDocId}/viewer`);
                    setShowModal(null);
                } else {
                    const link = document.createElement('a');
                    link.href = `/documents/${passwordDocId}?dp=${encodeURIComponent(docPassword)}`;
                    link.click();
                }
            } else {
                setPasswordError("Mot de passe incorrect.");
            }
        } catch {
            setPasswordError("Erreur de vérification.");
        }
    };

    return (
        <>
            <Head title="Archives — Administration" />

            <div className="relative z-0 max-w-[1500px] mx-auto px-6 py-8">

                {/* ── Page header ── */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 lg:gap-6 mb-8">
                    <div>
                        <div className="flex items-center gap-2 text-[#3b82f6] text-[13px] tracking-[0.22em] uppercase mb-3">
                            <span className="w-1 h-1 rounded-full bg-[#3b82f6]" />
                            Gestion documentaire
                        </div>
                        <h1 className="font-['Inter'] text-[22px] sm:text-[28px] lg:text-[32px] font-bold text-[var(--foreground)] leading-tight mb-1 break-words">
                            {folderStack.length > 0 ? (
                                <div className="flex items-center gap-2 flex-wrap font-sans font-normal pt-1">
                                    <button
                                        className="text-[14px] sm:text-[15px] uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#3b82f6]/5 transition-all text-left"
                                        onClick={() => setFolderStack([])}
                                    >
                                        Archives
                                    </button>
                                    {folderStack.map((f, i) => (
                                        <div key={f.id} className="flex items-center gap-2">
                                            <span className="text-[var(--muted-foreground)] text-lg font-light"></span>
                                            {i < folderStack.length - 1 ? (
                                                <button
                                                    onClick={() => setFolderStack(prev => prev.slice(0, i + 1))}
                                                    className="text-[14px] sm:text-[15px] uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] hover:bg-[#3b82f6]/5 transition-all text-left"
                                                >
                                                    {f.name}
                                                </button>
                                            ) : (
                                                <button
                                                    className="text-[14px] sm:text-[15px] uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 border border-[#3b82f6] text-[#3b82f6] bg-[#3b82f6]/5 cursor-default text-left"
                                                >
                                                    {f.name}
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <>Gestion des <em className="text-[#3b82f6] italic font-normal">archives</em></>
                            )}
                        </h1>
                        <div className="text-[14px] text-[var(--muted-foreground)] tracking-wide">
                            {activeFolder ? `${activeFolder.count} documents · ${activeFolder.size}` : `${pagination?.total ?? 0} documents`}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 lg:gap-3 w-full lg:w-auto lg:justify-end">
                        {selected.size > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[14px] sm:text-[15px] text-[#3b82f6] border border-[#3b82f6] px-3 py-2">{selected.size} sélectionné{selected.size > 1 ? "s" : ""}</span>
                                {canExportDocuments && (
                                    <button onClick={handleDownloadMultiple} className="text-[14px] border border-[var(--border)] px-3 py-2 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">↓ Télécharger</button>
                                )}
                                {/* Détruire — admins seulement */}
                                {isAdmin && (
                                    <button onClick={() => setShowModal("destroy")} className="text-[14px] border border-[rgba(224,80,80,.3)] px-3 py-2 text-[#ef4444] hover:bg-[rgba(239,68,68,.05)] transition-all">✕ Détruire</button>
                                )}
                            </div>
                        )}
                        {/* + Dossier / + Sous-dossier — gestionnaires et admins */}
                        {isGestionnaire && (
                            <button onClick={() => {
                                setCreateFolderParentId(activeFolder?.id ?? null); setShowModal("folder");
                            }} className="cursor-pointer text-[14px] sm:text-[15px] border border-[var(--border)] px-3 sm:px-4 py-2 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all tracking-wide whitespace-nowrap">
                                {activeFolder ? "+ Sous-dossier" : "+ Dossier"}
                            </button>
                        )}
                        {/* Déposer — gestionnaires et admins */}
                        {isGestionnaire && (
                            <button
                                onClick={() => setShowUploadModal(true)}
                                className="text-[14px] sm:text-[15px] bg-[#3b82f6] text-white px-3 sm:px-5 py-2 sm:py-2.5 hover:opacity-90 transition-opacity tracking-wide flex items-center justify-center gap-1 sm:gap-2 whitespace-nowrap"
                            >
                                <span>↑ Déposer un document</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Stats  responsive ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
                    {(archiveStats ?? []).map((s) => (
                        <StatCard key={s.label} val={s.val} label={s.label} delta={s.delta} icon={s.icon} up={s.up} />
                    ))}
                </div>

                {/* ── View toggle ── */}
                {!activeFolder && (
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex border border-[var(--border)]">
                            <button onClick={() => setView("folders")} className="px-4 py-2 text-[14px] sm:text-[15px] tracking-widest transition-all"
                                style={{ background: view === "folders" ? "rgba(59,130,246,.1)" : "transparent", color: view === "folders" ? "#3b82f6" : "var(--muted-foreground)", borderRight: "1px solid var(--border)" }}>
                                ⊞ Dossiers
                            </button>
                            <button onClick={() => setView("list")} className="px-4 py-2 text-[14px] sm:text-[15px] tracking-widest transition-all"
                                style={{ background: view === "list" ? "rgba(59,130,246,.1)" : "transparent", color: view === "list" ? "#3b82f6" : "var(--muted-foreground)" }}>
                                ☰ Liste
                            </button>
                        </div>
                        <div className="text-[11px] text-[var(--muted-foreground)] tracking-wide">Dernière mise à jour il y a 2h</div>
                    </div>
                )}

                {/* ── Folders grid ── */}
                {view === "folders" && !activeFolder && (
                    < div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
                        {folders.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-[var(--muted-foreground)] text-sm tracking-wide">Aucun dossier pour le moment.</div>
                        ) : (
                            folders.map(f => (
                                <FolderCard key={f.id} folder={f}
                                    onClick={() => {
                                        setFolderStack([f]); setView("list");
                                    }}
                                    onDelete={isGestionnaire ? () => setDeleteFolderTarget(f) : undefined}
                                />
                            ))
                        )}
                    </div>
                )}

                {/* ── List view ── */}
                {(view === "list" || activeFolder) && (
                    <div className="bg-[var(--card)] border border-[var(--border)]">

                        {/* ── Sous-dossiers (quand dans un dossier) ── */}
                        {activeFolder && (activeFolder.children ?? []).length > 0 && (
                            <div className="border-b border-[var(--border)] p-5">
                                <div className="text-[14px] sm:text-[15px] text-[var(--muted-foreground)] tracking-[0.18em] uppercase mb-3 flex items-center gap-2">
                                    <span>Sous-dossiers</span>
                                    <span className="text-[var(--foreground)]">({activeFolder.children.length})</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                    {activeFolder.children.map((sub) => (
                                        <FolderCard
                                            key={sub.id}
                                            folder={sub}
                                            onClick={() => {
                                                setFolderStack(prev => [...prev, sub]); setView("list");
                                            }}
                                            onDelete={isGestionnaire ? () => setDeleteFolderTarget(sub) : undefined}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Toolbar */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-3 px-3 lg:px-5 py-3 border-b border-[var(--border)]">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-3 w-full sm:w-auto">
                                <div className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] px-3 py-1.5 w-full sm:w-auto">
                                    <span className="text-[var(--muted-foreground)] text-xl flex-shrink-0">⌕</span>
                                    <input value={searchQ} onChange={e => setSearchQ(e.target.value)}
                                        placeholder="Filtrer les documents…"
                                        className="bg-transparent text-[14px] sm:text-[15px] text-[var(--foreground)] font-mono outline-none placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic w-full sm:w-44 tracking-wide" />
                                </div>
                                <span>Statut</span>
                                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                                    className="bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] text-[14px] sm:text-[15px] font-sans px-3 py-1.5 outline-none focus:border-[#3b82f6] w-full sm:w-auto">
                                    <option>Tous</option><option>actif</option><option>archivé</option><option>confidentiel</option><option>détruit</option>
                                </select>
                                <span>Département</span>
                                <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
                                    className="bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] text-[14px] sm:text-[15px] font-sans px-3 py-1.5 outline-none focus:border-[#3b82f6] w-full sm:w-auto">
                                    <option>Tous</option><option>Juridique</option><option>Finance</option><option>Direction</option><option>Informatique</option><option>Achats</option>
                                </select>
                            </div>
                            <span className="text-[14px] text-[var(--muted-foreground)] ml-auto sm:ml-0">{filteredArchives.length} document{filteredArchives.length !== 1 ? "s" : ""}</span>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="hidden lg:table-row border-b border-[var(--border)]" style={{ background: "rgba(255,255,255,.01)" }}>
                                        <th className="w-10 px-4 py-3">
                                            <input type="checkbox" checked={selected.size === filteredArchives.length && filteredArchives.length > 0} onChange={toggleAll}
                                                className="accent-[#3b82f6]" />
                                        </th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Document</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Référence</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Département</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Créé le</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Expiration</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Accès</th>
                                        <th className="text-left px-4 py-3 text-[12px] tracking-[0.18em] text-[var(--muted-foreground)] uppercase font-normal">Statut</th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredArchives.map((a) => {
                                        const sc = statusConfig[a.status];
                                        const ac = accessConfig[a.accessLevel];
                                        const isSelected = selected.has(a.id);

                                        return (
                                            <tr key={a.id}
                                                className="block lg:table-row mb-4 lg:mb-0 border-0 lg:border-b bg-[var(--input)] lg:bg-transparent p-4 lg:p-0 transition-colors cursor-pointer group"
                                                style={{ borderBottomColor: "rgba(30,30,30,.6)" }}
                                                onClick={() => {
                                                    setSelectedArchive(a);
                                                    setShowModal("detail");
                                                }}
                                            >
                                                <td className="hidden lg:table-cell px-4 py-3" onClick={e => {
                                                    e.stopPropagation(); toggleSelect(a.id);
                                                }}>
                                                    <input type="checkbox" checked={isSelected} onChange={() => { }} className="w-4 h-4 accent-[#3b82f6]" />
                                                </td>
                                                <td className="px-4 py-3 block lg:table-cell mb-3 lg:mb-0">
                                                    <div className="flex items-center gap-3">
                                                        <div className="lg:hidden flex items-center gap-2 mb-2">
                                                            <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(a.id)} className="accent-[#3b82f6]" />
                                                        </div>
                                                        <div className="w-8 h-8 bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-sm hover:border-[#3b82f6] transition-colors flex-shrink-0">
                                                            {formatIcon[a.format] || "📄"}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-[12px] text-[var(--foreground)] tracking-wide truncate max-w-[240px] hover:text-[#3b82f6] transition-colors flex items-center gap-1.5">
                                                                {a.isProtected && <span className="text-[#3b82f6] text-[13px]" title="Protégé par mot de passe">🔒</span>}
                                                                {a.title}
                                                            </div>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-[12px] text-[var(--muted-foreground)]">{a.format}</span>
                                                                <span className="text-[var(--foreground)] text-[12px]">·</span>
                                                                <span className="text-[12px] text-[var(--muted-foreground)]">{a.size}</span>
                                                                <span className="text-[var(--foreground)] text-[12px]">·</span>
                                                                <span className="text-[12px] text-[var(--muted-foreground)]">v{a.version}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3 text-[14px] text-[var(--muted-foreground)] font-mono tracking-wide">{a.reference}</td>
                                                <td className="hidden lg:table-cell px-4 py-3 text-[14px] text-[var(--muted-foreground)]">{a.department}</td>
                                                <td className="hidden lg:table-cell px-4 py-3 text-[14px] text-[var(--muted-foreground)]">{a.createdAt}</td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    {a.expiresAt ? (
                                                        <span className="text-[14px]" style={{ color: a.status === "détruit" ? "var(--muted-foreground)" : "var(--primary)" }}>{a.expiresAt}</span>
                                                    ) : (
                                                        <span className="text-[14px] text-[var(--foreground)]">—</span>
                                                    )}
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <span className="text-[14px] px-2 py-0.5 border" style={{ color: ac.color, borderColor: `${ac.color}44`, background: `${ac.color}0a` }}>
                                                        {ac.label}
                                                    </span>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <span className="text-[14px] px-2 py-0.5 border flex items-center gap-1 w-fit"
                                                        style={{ color: sc.color, background: sc.bg, borderColor: sc.border }}>
                                                        {sc.dot} {sc.label}
                                                    </span>
                                                </td>
                                                <td className="hidden lg:table-cell px-4 py-3">
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={e => {
                                                            e.stopPropagation(); setSelectedArchive(a); setShowModal("detail");
                                                        }}
                                                            className="text-[14px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">Voir</button>
                                                        {canExportDocuments && (
                                                            <button onClick={e => {
                                                                e.stopPropagation(); handleDownloadSingle(a.id);
                                                            }}
                                                                className="text-[14px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">↓</button>
                                                        )}
                                                        {isAdmin && a.status !== "détruit" && (
                                                            <button onClick={e => {
                                                                e.stopPropagation(); setSelectedArchive(a); setShowModal("destroy");
                                                            }}
                                                                className="text-[14px] border border-[rgba(220,38,38,.2)] px-2 py-1 text-[var(--danger)] hover:bg-[rgba(220,38,38,.05)] transition-all">✕</button>
                                                        )}
                                                    </div>
                                                </td>
                                                {/* Mobile card view */}
                                                <td className="lg:hidden block col-span-full py-3 border-t border-[var(--border)] mt-3">
                                                    <div className="space-y-2">
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                                            <div>
                                                                <span className="text-[var(--muted-foreground)] text-[10px] tracking-widest uppercase">Référence</span>
                                                                <div className="text-[var(--muted-foreground)] font-mono">{a.reference}</div>
                                                            </div>
                                                            <div>
                                                                <span className="text-[var(--muted-foreground)] text-[13px] tracking-widest uppercase">Accès</span>
                                                                <div><span className="text-[14px] px-2 py-0.5 border" style={{ color: ac.color, borderColor: `${ac.color}44`, background: `${ac.color}0a` }}>{ac.label}</span></div>
                                                            </div>
                                                            <div>
                                                                <span className="text-[var(--muted-foreground)] text-[13px] tracking-widest uppercase">Statut</span>
                                                                <div><span className="text-[14px] px-2 py-0.5 border flex items-center gap-1 w-fit" style={{ color: sc.color, background: sc.bg, borderColor: sc.border }}>{sc.dot} {sc.label}</span></div>
                                                            </div>
                                                            <div>
                                                                <span className="text-[var(--muted-foreground)] text-[13px] tracking-widest uppercase">Format/Taille</span>
                                                                <div className="text-[var(--muted-foreground)]">{a.format} · {a.size}</div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1 pt-2 border-t border-[var(--border)]">
                                                            <button onClick={e => {
                                                                e.stopPropagation(); setSelectedArchive(a); setShowModal("detail");
                                                            }} className="flex-1 text-[13px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">Voir</button>
                                                            {canExportDocuments && (
                                                                <button onClick={e => {
                                                                    e.stopPropagation(); handleDownloadSingle(a.id);
                                                                }} className="flex-1 text-[13px] border border-[var(--border)] px-2 py-1 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all">↓ Télécharger</button>
                                                            )}
                                                            {isAdmin && a.status !== "détruit" && (
                                                                <button onClick={e => {
                                                                    e.stopPropagation(); setSelectedArchive(a); setShowModal("destroy");
                                                                }} className="flex-1 text-[13px] border border-[rgba(220,38,38,.2)] px-2 py-1 text-[var(--danger)] hover:bg-[rgba(220,38,38,.05)] transition-all">✕ Détruire</button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-3 lg:px-5 py-3 border-t border-[var(--border)]">
                            <span className="text-[12px] text-[var(--muted-foreground)]">Affichage {filteredArchives.length} sur {pagination?.total ?? archives.length} documents</span>
                            <div className="flex gap-1">
                                {Array.from({ length: Math.min(pagination?.last_page ?? 1, 5) }, (_, i) => i + 1).map((p) => (
                                    <button key={p} className="w-7 h-7 border text-[11px] transition-all font-sans"
                                        style={{ borderColor: p === (pagination?.current_page ?? 1) ? "#3b82f6" : "var(--border)", background: p === (pagination?.current_page ?? 1) ? "rgba(59,130,246,.1)" : "transparent", color: p === (pagination?.current_page ?? 1) ? "#3b82f6" : "var(--muted-foreground)" }}>
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Modals ── */}

            {showUploadModal && (
                <ModalShell
                    title="Déposer un document"
                    onClose={() => setShowUploadModal(false)}
                    wide
                    footer={null}
                >
                    <UploadModal categories={categories} onClose={() => setShowUploadModal(false)} />
                </ModalShell>
            )}

            {/* Folder modal */}
            {showModal === "folder" && (
                <ModalShell
                    title={createFolderParentId ? `Nouveau sous-dossier — ${activeFolder?.name}` : "Nouveau dossier"}
                    onClose={() => {
                        setShowModal(null); setCreateFolderParentId(null);
                    }}
                    footer={
                        <><ModalBtn onClick={() => {
                            setShowModal(null); setCreateFolderParentId(null);
                        }}>Annuler</ModalBtn><ModalBtn primary onClick={handleCreateFolder}>Créer</ModalBtn></>}>
                    <div className="flex flex-col gap-4">
                        <div><div className="text-[11px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-1.5 font-bold">Nom du dossier *</div>
                            <input value={folderName} onChange={(e) => setFolderName(e.target.value)} className="w-full bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6] placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic" placeholder="Ex : Marchés 2025" /></div>
                        <div><div className="text-[13px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-2">Couleur d'identification</div>
                            <div className="flex gap-2">
                                {["#3b82f6", "#60a5fa", "#8b5cf6", "#22c55e", "#f59e0b", "#dc2626"].map(c => (
                                    <button key={c} onClick={() => setFolderColor(c)} className="w-7 h-7 border-2 transition-all" style={{ background: c, borderColor: c === folderColor ? "#fff" : "transparent" }} />
                                ))}
                            </div>
                        </div>
                        <div><div className="text-[11px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-1.5 font-bold">Niveau d'accès</div>
                            <select value={folderAccess} onChange={(e) => setFolderAccess(e.target.value)} className="w-full bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6]">
                                <option>Interne</option><option>Public</option><option>Confidentiel</option><option>Secret</option>
                            </select>
                        </div>
                    </div>
                </ModalShell>
            )}

            {/* Document detail modal */}
            {showModal === "detail" && selectedArchive && (
                <ModalShell title={`Détail — ${selectedArchive.reference}`} onClose={() => setShowModal(null)} wide
                    footer={<><ModalBtn onClick={() => setShowModal(null)}>Fermer</ModalBtn>{canExportDocuments && <ModalBtn onClick={() => selectedArchive && handleDownloadSingle(selectedArchive.id)}>↓ Télécharger</ModalBtn>}<ModalBtn primary onClick={handleConsultDocument}>👁 Consulter</ModalBtn></>}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
                        <div className="col-span-2">
                            <div className="bg-[var(--background)] border border-[var(--border)] p-4 flex items-center gap-4">
                                <div className="text-3xl">{formatIcon[selectedArchive.format] || "📄"}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-[13px] text-[var(--foreground)] tracking-wide mb-1">{selectedArchive.title}</div>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className="text-[13px] text-[var(--muted-foreground)] font-mono">{selectedArchive.reference}</span>
                                        <span className="text-[13px] text-[var(--muted-foreground)]">{selectedArchive.format} · {selectedArchive.size}</span>
                                        <span className="text-[13px] text-[var(--muted-foreground)]">Version {selectedArchive.version}</span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className="text-[13px] px-2 py-0.5 border"
                                        style={{ color: statusConfig[selectedArchive.status].color, background: statusConfig[selectedArchive.status].bg, borderColor: statusConfig[selectedArchive.status].border }}>
                                        {statusConfig[selectedArchive.status].dot} {statusConfig[selectedArchive.status].label}
                                    </span>
                                    <span className="text-[13px] px-2 py-0.5 border"
                                        style={{ color: accessConfig[selectedArchive.accessLevel].color, borderColor: `${accessConfig[selectedArchive.accessLevel].color}44` }}>
                                        {accessConfig[selectedArchive.accessLevel].label}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {[
                            ["Catégorie", selectedArchive.category],
                            ["Département", selectedArchive.department],
                            ["Auteur", selectedArchive.author],
                            ["Créé le", selectedArchive.createdAt],
                            ["Modifié le", selectedArchive.updatedAt],
                            ["Expiration", selectedArchive.expiresAt || "Aucune"],
                            ["Consultations", String(selectedArchive.views)],
                            ["Téléchargements", String(selectedArchive.downloads)],
                        ].map(([k, v]) => (
                            <div key={k}>
                                <div className="text-[13px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-1">{k}</div>
                                <div className="text-[13px] text-[var(--foreground)]">{v}</div>
                            </div>
                        ))}
                        <div className="col-span-2">
                            <div className="text-[13px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-2">Tags</div>
                            <div className="flex gap-2 flex-wrap">
                                {selectedArchive.tags.map(t => (
                                    <span key={t} className="text-[13px] border border-[var(--border)] px-2 py-0.5 text-[var(--muted-foreground)]">#{t}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </ModalShell>
            )}

            {/* Delete folder confirm modal */}
            {deleteFolderTarget && (
                <ModalShell
                    title="Supprimer le dossier"
                    onClose={() => setDeleteFolderTarget(null)}
                    footer={
                        <>
                            <ModalBtn onClick={() => setDeleteFolderTarget(null)}>Annuler</ModalBtn>
                            <ModalBtn danger onClick={handleDeleteFolder}>✕ Supprimer</ModalBtn>
                        </>
                    }
                >
                    <div className="text-center py-6">
                        <div className="text-5xl mb-4">🗂</div>
                        <p className="text-[13px] text-[var(--muted-foreground)] leading-relaxed tracking-wide mb-3">
                            Êtes-vous sûr de vouloir supprimer ce dossier ?
                        </p>
                        <p className="text-[12px] text-[var(--foreground)] font-mono bg-[var(--background)] border border-[var(--border)] p-3">
                            {deleteFolderTarget.name}
                        </p>
                        <p className="text-[11px] text-[var(--muted-foreground)] mt-3">
                            Les documents dans ce dossier ne seront pas supprimés.
                        </p>
                    </div>
                </ModalShell>
            )}

            {/* Destroy confirm modal */}
            {showModal === "destroy" && (
                <ModalShell title="Supprimer le document" onClose={() => setShowModal(null)}
                    footer={<><ModalBtn onClick={() => setShowModal(null)}>Annuler</ModalBtn><ModalBtn danger onClick={handleDeleteDocument}>✕ Supprimer</ModalBtn></>}>
                    <div className="text-center py-6">
                        <div className="text-5xl mb-4">⚠</div>
                        <p className="text-[13px] text-[var(--muted-foreground)] leading-relaxed tracking-wide mb-3">
                            Êtes-vous sûr de vouloir supprimer ce document ?
                        </p>
                        <p className="text-[12px] text-[var(--foreground)] font-mono bg-[var(--background)] border border-[var(--border)] p-3 rounded-sm">
                            {selected.size > 0 ? `${selected.size} document(s) sélectionné(s)` : selectedArchive?.title}
                        </p>
                    </div>
                </ModalShell>
            )}

            {/* Password verification modal */}
            {showPasswordModal && (
                <ModalShell
                    title="🔒 Document protégé"
                    onClose={() => setShowPasswordModal(false)}
                    footer={
                        <>
                            <ModalBtn onClick={() => setShowPasswordModal(false)}>Annuler</ModalBtn>
                            <ModalBtn primary onClick={handlePasswordSubmit}>Déverrouiller</ModalBtn>
                        </>
                    }
                >
                    <div className="space-y-4 py-2">
                        <p className="text-[12px] text-[var(--muted-foreground)] tracking-wide">
                            Ce document est protégé par un mot de passe. Veuillez entrer le mot de passe pour y accéder.
                        </p>
                        {passwordError && (
                            <div className="text-[11px] text-red-400 bg-red-400/10 border border-red-400/20 px-3 py-2">
                                {passwordError}
                            </div>
                        )}
                        <div>
                            <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-1.5">Mot de passe</div>
                            <input
                                type="password"
                                className="w-full bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] text-[12px] font-sans px-3 py-2.5 outline-none focus:border-[#3b82f6] placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic transition-colors"
                                placeholder="••••••••"
                                value={docPassword}
                                onChange={e => setDocPassword(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && handlePasswordSubmit()}
                                autoFocus
                            />
                        </div>
                    </div>
                </ModalShell>
            )}
        </>
    );
}

// ─── Shared modal shell ────────────────────────────────────────────────────────

function ModalShell({ title, onClose, children, footer, wide }: {
    title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean;
}) {
    return (
        <div className="fixed inset-0 bg-[rgba(0,0,0,.85)] z-[9999] flex items-center justify-center px-4" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-[var(--card)] border border-[var(--border)] flex flex-col w-full" style={{ maxWidth: wide ? "1100px" : "650px", width: "100%", maxHeight: "95vh" }}>
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[var(--border)] gap-3">
                    <span className="text-[13px] sm:text-[14px] text-[var(--foreground)] tracking-wide truncate font-bold uppercase">{title}</span>
                    <button onClick={onClose} className="text-[var(--muted-foreground)] hover:text-[#3b82f6] transition-colors text-lg leading-none flex-shrink-0 cursor-pointer">✕</button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">{children}</div>
                {footer !== null && footer !== undefined && (
                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-4 sm:px-6 py-4 border-t border-[var(--border)]">{footer}</div>
                )}
            </div>
        </div>
    );
}

function ModalBtn({ children, onClick, primary, danger }: { children: React.ReactNode; onClick?: () => void; primary?: boolean; danger?: boolean }) {
    return (
        <button onClick={onClick}
            className="text-[10px] sm:text-[11px] px-3 sm:px-5 py-2 tracking-widest font-sans font-bold transition-all whitespace-nowrap cursor-pointer border uppercase"
            style={primary ? { background: "var(--primary)", color: "white", borderColor: "var(--primary)" } : danger ? { borderColor: "rgba(220,38,38,.4)", color: "var(--danger)", background: "transparent" } : { borderColor: "var(--border)", color: "var(--muted-foreground)", background: "transparent" }}>
            {children}
        </button>
    );
}
