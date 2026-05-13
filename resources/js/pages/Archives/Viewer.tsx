import { Head, Link, usePage, router } from "@inertiajs/react";
import {
    ArrowLeft,
    Download,
    ZoomIn,
    ZoomOut,
    RotateCw,
    Maximize2,
    FileText,
    Image,
    Table,
    Shield,
    Clock,
    Eye,
    HardDrive,
    User,
    Folder,
    Tag,
    Calendar,
    Lock,
    Activity,
    Loader2,
    AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import mammoth from "mammoth";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface DocumentData {
    id: number;
    title: string;
    description: string | null;
    reference: string;
    file_type: string;
    file_size: number;
    mime: string;
    is_crypted: boolean;
    is_protected: boolean;
    sensitivity_level: string;
    keywords: string | null;
    created_at: string;
    updated_at: string;
    expires_at: string | null;
    download_count: number;
    view_count: number;
    category: string;
    author: string;
    department: string;
    viewUrl: string;
    downloadUrl: string;
}

interface AccessLogEntry {
    id: number;
    action: string;
    user: string;
    ip_address: string | null;
    details: string | null;
    date: string;
    ago: string;
}

interface PageProps {
    document: DocumentData;
    accessLogs: AccessLogEntry[];
    auth: { user: { name: string; last_name?: string; role?: string } };
    [key: string]: unknown;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 o";
    const k = 1024;
    const sizes = ["o", "Ko", "Mo", "Go"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};

const fileTypeConfig: Record<
    string,
    { icon: React.ReactNode; label: string; color: string; previewable: boolean }
> = {
    pdf: {
        icon: <FileText className="w-5 h-5" />,
        label: "Document PDF",
        color: "var(--danger)",
        previewable: true,
    },
    doc: {
        icon: <FileText className="w-5 h-5" />,
        label: "Document Word",
        color: "var(--info)",
        previewable: true,
    },
    docx: {
        icon: <FileText className="w-5 h-5" />,
        label: "Document Word",
        color: "var(--info)",
        previewable: true,
    },
    xls: {
        icon: <Table className="w-5 h-5" />,
        label: "Classeur Excel",
        color: "var(--success)",
        previewable: false,
    },
    xlsx: {
        icon: <Table className="w-5 h-5" />,
        label: "Classeur Excel",
        color: "var(--success)",
        previewable: false,
    },
    jpg: {
        icon: <Image className="w-5 h-5" />,
        label: "Image JPEG",
        color: "var(--warning)",
        previewable: true,
    },
    jpeg: {
        icon: <Image className="w-5 h-5" />,
        label: "Image JPEG",
        color: "var(--warning)",
        previewable: true,
    },
    png: {
        icon: <Image className="w-5 h-5" />,
        label: "Image PNG",
        color: "#6366f1",
        previewable: true,
    },
};

const isImageType = (type: string) =>
    ["jpg", "jpeg", "png"].includes(type.toLowerCase());
const isPdfType = (type: string) => type.toLowerCase() === "pdf";

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function Viewer() {
    const { document: doc, accessLogs, auth } = usePage<PageProps>().props;
    const [zoom, setZoom] = useState(100);
    const [rotation, setRotation] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [sidebarTab, setSidebarTab] = useState<"details" | "journal">("details");

    // Word document preview state
    const [docxHtml, setDocxHtml] = useState<string | null>(null);
    const [docxLoading, setDocxLoading] = useState(false);
    const [docxError, setDocxError] = useState<string | null>(null);

    useEffect(() => {
        const type = doc.file_type.toLowerCase();
        if (type !== "docx" && type !== "doc") return;
        setDocxLoading(true);
        setDocxError(null);
        fetch(doc.viewUrl, { credentials: "include" })
            .then((r) => {
                if (!r.ok) throw new Error("Erreur de chargement");
                return r.arrayBuffer();
            })
            .then((buffer) => mammoth.convertToHtml({ arrayBuffer: buffer }))
            .then((result) => {
                setDocxHtml(result.value);
                setDocxLoading(false);
            })
            .catch(() => {
                setDocxError("Impossible de prévisualiser ce document.");
                setDocxLoading(false);
            });
    }, [doc.viewUrl, doc.file_type]);

    const currentUser = auth?.user;
    const watermarkText = `${currentUser?.name ?? "Utilisateur"} ${currentUser?.last_name ?? ""}`.trim();

    const ftConfig = fileTypeConfig[doc.file_type.toLowerCase()] ?? {
        icon: <FileText className="w-5 h-5" />,
        label: doc.file_type.toUpperCase(),
        color: "#888",
        previewable: false,
    };

    const canPreview = ftConfig.previewable;

    const handleZoomIn = () => setZoom((z) => Math.min(z + 25, 300));
    const handleZoomOut = () => setZoom((z) => Math.max(z - 25, 25));
    const handleRotate = () => setRotation((r) => (r + 90) % 360);
    const handleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const handleDownload = () => {
        const link = document.createElement("a");
        link.href = doc.downloadUrl;
        link.click();
    };

    return (
        <>
            <Head title={`${doc.title} — Consultation`} />

            <div className="min-h-screen bg-[var(--input)] text-[var(--foreground)] font-mono flex flex-col">
                {/* ── Top Bar ── */}
                <header className="sticky top-0 z-30 bg-[var(--background)] border-b border-[var(--border)] flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/documents"
                            className="flex items-center gap-2 text-[var(--muted-foreground)] hover:text-[#3b82f6] transition-colors no-underline"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="text-[11px] tracking-widest uppercase hidden sm:inline">
                                Archives
                            </span>
                        </Link>

                        <div className="w-px h-5 bg-[var(--border)] hidden sm:block" />

                        <div className="flex items-center gap-2 min-w-0">
                            <span style={{ color: ftConfig.color }}>{ftConfig.icon}</span>
                            <div className="min-w-0">
                                <h1 className="text-[13px] sm:text-[14px] text-[var(--foreground)] tracking-wide truncate max-w-[200px] sm:max-w-[400px]">
                                    {doc.title}
                                </h1>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] text-[var(--muted-foreground)] font-mono">
                                        {doc.reference}
                                    </span>
                                    <span className="text-[9px] text-[var(--foreground)]">·</span>
                                    <span className="text-[9px] text-[var(--muted-foreground)]">
                                        {ftConfig.label}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-2">
                        {/* Zoom controls — only for previewable files */}
                        {canPreview && (
                            <>
                                <button
                                    onClick={handleZoomOut}
                                    className="w-8 h-8 border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[#3b82f6] hover:border-[#3b82f6] transition-all"
                                    title="Dézoomer"
                                >
                                    <ZoomOut className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-[10px] text-[var(--muted-foreground)] w-10 text-center hidden sm:block">
                                    {zoom}%
                                </span>
                                <button
                                    onClick={handleZoomIn}
                                    className="w-8 h-8 border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[#3b82f6] hover:border-[#3b82f6] transition-all"
                                    title="Zoomer"
                                >
                                    <ZoomIn className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={handleRotate}
                                    className="w-8 h-8 border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[#3b82f6] hover:border-[#3b82f6] transition-all"
                                    title="Pivoter"
                                >
                                    <RotateCw className="w-3.5 h-3.5" />
                                </button>
                            </>
                        )}

                        <button
                            onClick={handleFullscreen}
                            className="w-8 h-8 border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[#3b82f6] hover:border-[#3b82f6] transition-all"
                            title="Plein écran"
                        >
                            <Maximize2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="w-px h-5 bg-[var(--border)] mx-1" />

                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="h-8 border border-[var(--border)] flex items-center gap-1.5 px-3 text-[var(--muted-foreground)] hover:text-[#3b82f6] hover:border-[#3b82f6] transition-all text-[10px] tracking-widest"
                        >
                            ☰ <span className="hidden sm:inline">Détails</span>
                        </button>

                        <button
                            onClick={handleDownload}
                            className="h-8 bg-[#3b82f6] text-white flex items-center gap-1.5 px-3 sm:px-4 hover:opacity-90 transition-opacity text-[10px] sm:text-[11px] tracking-widest"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Télécharger</span>
                        </button>
                    </div>
                </header>

                {/* ── Main Area ── */}
                <div className="flex-1 flex overflow-hidden relative">
                    {/* Preview Area */}
                    <div className="flex-1 flex items-center justify-center overflow-auto bg-[#080808] relative">
                        {/* Subtle grid pattern */}
                        <div
                            className="absolute inset-0 opacity-[0.03]"
                            style={{
                                backgroundImage:
                                    "radial-gradient(circle, #fff 1px, transparent 1px)",
                                backgroundSize: "24px 24px",
                            }}
                        />

                        {/* Watermark overlay */}
                        {(doc.sensitivity_level === "confidentiel" || doc.sensitivity_level === "secret") && (
                            <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden select-none" style={{ userSelect: "none" }}>
                                {Array.from({ length: 8 }).map((_, row) =>
                                    Array.from({ length: 5 }).map((_, col) => (
                                        <div
                                            key={`wm-${row}-${col}`}
                                            className="absolute text-[14px] font-mono whitespace-nowrap"
                                            style={{
                                                top: `${row * 14 + 5}%`,
                                                left: `${col * 22 + 2}%`,
                                                transform: "rotate(-30deg)",
                                                opacity: 0.08,
                                                color: doc.sensitivity_level === "secret" ? "#ef4444" : doc.sensitivity_level === "confidentiel" ? "#6366f1" : "#3b82f6",
                                                letterSpacing: "0.15em",
                                            }}
                                        >
                                            {watermarkText} · {new Date().toLocaleDateString("fr-FR")}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {canPreview ? (
                            <div
                                className="relative z-10 transition-all duration-300 w-full h-full flex items-center justify-center"
                                style={{
                                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                                }}
                            >
                                {/* ── PDF Viewer ── */}
                                {isPdfType(doc.file_type) && (
                                    <iframe
                                        src={doc.viewUrl}
                                        title={doc.title}
                                        style={{
                                            width: "850px",
                                            height: "calc(100vh - 56px)",
                                            maxWidth: "95vw",
                                            border: "1px solid var(--border)",
                                            background: "#fff",
                                        }}
                                    />
                                )}

                                {/* ── Image Viewer ── */}
                                {isImageType(doc.file_type) && (
                                    <img
                                        src={doc.viewUrl}
                                        alt={doc.title}
                                        className="max-w-[90vw] max-h-[85vh] object-contain shadow-2xl border border-[var(--border)]"
                                    />
                                )}

                                {/* ── Word Viewer (DOCX/DOC via Mammoth) ── */}
                                {(doc.file_type.toLowerCase() === "docx" || doc.file_type.toLowerCase() === "doc") && (
                                    <div
                                        style={{
                                            width: "850px",
                                            maxWidth: "95vw",
                                            height: "calc(100vh - 56px)",
                                            overflowY: "auto",
                                            background: "#fff",
                                            border: "1px solid var(--border)",
                                        }}
                                    >
                                        {docxLoading && (
                                            <div className="flex flex-col items-center justify-center h-full gap-4 text-[var(--muted-foreground)]">
                                                <Loader2 className="w-8 h-8 animate-spin text-[#3b82f6]" />
                                                <span className="text-[13px] tracking-wide font-sans">Chargement du document…</span>
                                            </div>
                                        )}
                                        {docxError && !docxLoading && (
                                            <div className="flex flex-col items-center justify-center h-full gap-4">
                                                <AlertCircle className="w-10 h-10 text-[#ef4444]" />
                                                <span className="text-[13px] text-[var(--muted-foreground)] font-sans">{docxError}</span>
                                                <button
                                                    onClick={handleDownload}
                                                    className="flex items-center gap-2 bg-[#3b82f6] text-white text-[12px] tracking-wide px-5 py-2.5 hover:opacity-90 transition-opacity font-sans"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Télécharger le fichier
                                                </button>
                                            </div>
                                        )}
                                        {docxHtml && !docxLoading && (
                                            <div
                                                className="docx-render"
                                                dangerouslySetInnerHTML={{ __html: docxHtml }}
                                                style={{
                                                    padding: "48px 60px",
                                                    fontFamily: "'Times New Roman', serif",
                                                    fontSize: "12pt",
                                                    lineHeight: "1.6",
                                                    color: "var(--foreground)",
                                                    minHeight: "100%",
                                                }}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* Non-previewable file fallback */
                            <div className="relative z-10 flex flex-col items-center gap-6 text-center px-6">
                                <div
                                    className="w-24 h-24 border-2 flex items-center justify-center"
                                    style={{
                                        borderColor: ftConfig.color,
                                        background: `${ftConfig.color}11`,
                                    }}
                                >
                                    <span
                                        className="text-4xl"
                                        style={{ color: ftConfig.color }}
                                    >
                                        {ftConfig.icon}
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-[16px] text-[var(--foreground)] tracking-wide mb-2">
                                        {doc.title}
                                    </h2>
                                    <p className="text-[12px] text-[var(--muted-foreground)] tracking-wide mb-1">
                                        {ftConfig.label} ·{" "}
                                        {formatFileSize(doc.file_size)}
                                    </p>
                                    <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide max-w-md leading-relaxed mb-6">
                                        Ce type de fichier ne peut pas être
                                        prévisualisé directement dans le
                                        navigateur. Veuillez le télécharger pour
                                        le consulter.
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={handleDownload}
                                        className="flex items-center gap-2 bg-[#3b82f6] text-white text-[12px] tracking-[0.15em] px-6 py-3 hover:opacity-90 transition-opacity font-sans font-bold"
                                    >
                                        <Download className="w-4 h-4" />
                                        Télécharger le fichier
                                    </button>
                                    <Link
                                        href="/documents"
                                        className="flex items-center gap-2 border border-[var(--border)] text-[var(--muted-foreground)] text-[12px] tracking-[0.15em] px-6 py-3 hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all font-sans no-underline"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Retour
                                    </Link>
                                </div>
                                {doc.is_crypted && (
                                    <div className="flex items-center gap-2 text-[10px] text-[#4ade80] border border-[rgba(74,222,128,.3)] px-3 py-1.5 mt-2">
                                        <Shield className="w-3 h-3" />
                                        Fichier chiffré AES-256
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Sidebar — Document Details */}
                    {sidebarOpen && (
                        <aside className="absolute inset-y-0 right-0 z-40 w-full sm:w-[320px] lg:static lg:w-[320px] bg-[var(--background)] border-l border-[var(--border)] flex-shrink-0 overflow-y-auto flex flex-col shadow-2xl lg:shadow-none">
                            {/* Sidebar Tabs */}
                            <div className="flex border-b border-[var(--border)]">
                                <button
                                    onClick={() => setSidebarTab("details")}
                                    className="flex-1 py-3 text-[10px] tracking-[0.15em] uppercase transition-all"
                                    style={{
                                        color: sidebarTab === "details" ? "#3b82f6" : "var(--muted-foreground)",
                                        borderBottom: sidebarTab === "details" ? "2px solid #3b82f6" : "2px solid transparent",
                                        background: sidebarTab === "details" ? "rgba(59,130,246,.05)" : "transparent",
                                    }}
                                >
                                    Détails
                                </button>
                                <button
                                    onClick={() => setSidebarTab("journal")}
                                    className="flex-1 py-3 text-[10px] tracking-[0.15em] uppercase transition-all"
                                    style={{
                                        color: sidebarTab === "journal" ? "#3b82f6" : "var(--muted-foreground)",
                                        borderBottom: sidebarTab === "journal" ? "2px solid #3b82f6" : "2px solid transparent",
                                        background: sidebarTab === "journal" ? "rgba(59,130,246,.05)" : "transparent",
                                    }}
                                >
                                    Journal ({accessLogs?.length ?? 0})
                                </button>
                            </div>

                            {sidebarTab === "details" && (
                                <>
                            <div className="p-5 border-b border-[var(--border)]">
                                <div className="flex items-center gap-2 text-[#3b82f6] text-[10px] tracking-[0.2em] uppercase mb-3">
                                    <span className="w-1 h-1 rounded-full bg-[#3b82f6]" />
                                    Informations
                                </div>
                                <h3 className="text-[14px] text-[var(--foreground)] tracking-wide leading-snug mb-2 flex items-center gap-2">
                                    {doc.is_protected && <Lock className="w-3.5 h-3.5 text-[#3b82f6]" />}
                                    {doc.title}
                                </h3>
                                {doc.description && (
                                    <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide leading-relaxed">
                                        {doc.description}
                                    </p>
                                )}
                                {/* Sensitivity badge */}
                                {doc.sensitivity_level && doc.sensitivity_level !== "public" && (
                                    <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] border px-2 py-1 tracking-wider"
                                        style={{
                                            borderColor: doc.sensitivity_level === "secret" ? "rgba(239,68,68,.4)" : doc.sensitivity_level === "confidentiel" ? "rgba(99,102,241,.4)" : "rgba(59,130,246,.4)",
                                            color: doc.sensitivity_level === "secret" ? "#ef4444" : doc.sensitivity_level === "confidentiel" ? "#6366f1" : "#3b82f6",
                                            background: doc.sensitivity_level === "secret" ? "rgba(239,68,68,.06)" : doc.sensitivity_level === "confidentiel" ? "rgba(99,102,241,.06)" : "rgba(59,130,246,.06)",
                                        }}
                                    >
                                        <Shield className="w-3 h-3" />
                                        {doc.sensitivity_level === "secret" ? "SECRET" : doc.sensitivity_level === "confidentiel" ? "CONFIDENTIEL" : "INTERNE"}
                                    </div>
                                )}
                            </div>

                            {/* Metadata */}
                            <div className="p-5 space-y-4 flex-1">
                                <MetaItem
                                    icon={<FileText className="w-3.5 h-3.5" />}
                                    label="Format"
                                    value={`${ftConfig.label} (.${doc.file_type})`}
                                />
                                <MetaItem
                                    icon={<HardDrive className="w-3.5 h-3.5" />}
                                    label="Taille"
                                    value={formatFileSize(doc.file_size)}
                                />
                                <MetaItem
                                    icon={<Folder className="w-3.5 h-3.5" />}
                                    label="Catégorie"
                                    value={doc.category}
                                />
                                <MetaItem
                                    icon={<User className="w-3.5 h-3.5" />}
                                    label="Auteur"
                                    value={doc.author}
                                />
                                <MetaItem
                                    icon={<Tag className="w-3.5 h-3.5" />}
                                    label="Département"
                                    value={doc.department}
                                />
                                <MetaItem
                                    icon={<Calendar className="w-3.5 h-3.5" />}
                                    label="Créé le"
                                    value={doc.created_at}
                                />
                                <MetaItem
                                    icon={<Clock className="w-3.5 h-3.5" />}
                                    label="Modifié le"
                                    value={doc.updated_at}
                                />
                                {doc.expires_at && (
                                    <MetaItem
                                        icon={
                                            <Clock className="w-3.5 h-3.5" />
                                        }
                                        label="Expiration"
                                        value={doc.expires_at}
                                        danger
                                    />
                                )}

                                {/* Stats */}
                                <div className="pt-4 border-t border-[var(--border)]">
                                    <div className="text-[9px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">
                                        Statistiques
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-[var(--card)] border border-[var(--border)] p-3 text-center">
                                            <div className="text-[18px] text-[#3b82f6] font-['Inter'] font-bold">
                                                {doc.view_count}
                                            </div>
                                            <div className="text-[9px] text-[var(--muted-foreground)] tracking-widest uppercase mt-1">
                                                Consultations
                                            </div>
                                        </div>
                                        <div className="bg-[var(--card)] border border-[var(--border)] p-3 text-center">
                                            <div className="text-[18px] text-[#3b82f6] font-['Inter'] font-bold">
                                                {doc.download_count}
                                            </div>
                                            <div className="text-[9px] text-[var(--muted-foreground)] tracking-widest uppercase mt-1">
                                                Téléchargements
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Security */}
                                {doc.is_crypted && (
                                    <div className="pt-4 border-t border-[var(--border)]">
                                        <div className="text-[9px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">
                                            Sécurité
                                        </div>
                                        <div className="flex items-center gap-2 bg-[rgba(16,185,129,.05)] border border-[rgba(16,185,129,.2)] p-3 mb-2">
                                            <Shield className="w-4 h-4 text-[#10b981]" />
                                            <div>
                                                <div className="text-[11px] text-[#10b981]">
                                                    Chiffré AES-256-CBC
                                                </div>
                                                <div className="text-[9px] text-[var(--muted-foreground)]">
                                                    Fichier protégé sur le
                                                    serveur
                                                </div>
                                            </div>
                                        </div>
                                        {doc.is_protected && (
                                            <div className="flex items-center gap-2 bg-[rgba(59,130,246,.05)] border border-[rgba(59,130,246,.2)] p-3">
                                                <Lock className="w-4 h-4 text-[#3b82f6]" />
                                                <div>
                                                    <div className="text-[11px] text-[#3b82f6]">
                                                        Protégé par mot de passe
                                                    </div>
                                                    <div className="text-[9px] text-[var(--muted-foreground)]">
                                                        Accès restreint
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Keywords */}
                                {doc.keywords && (
                                    <div className="pt-4 border-t border-[var(--border)]">
                                        <div className="text-[9px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] mb-3">
                                            Mots-clés
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {doc.keywords
                                                .split(",")
                                                .map((kw) => kw.trim())
                                                .filter(Boolean)
                                                .map((kw) => (
                                                    <span
                                                        key={kw}
                                                        className="text-[10px] border border-[var(--border)] px-2 py-0.5 text-[var(--muted-foreground)] hover:border-[#3b82f6] hover:text-[#3b82f6] transition-colors"
                                                    >
                                                        #{kw}
                                                    </span>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                                </>
                            )}

                            {/* ── Journal d'accès tab ── */}
                            {sidebarTab === "journal" && (
                                <div className="flex-1 overflow-y-auto">
                                    <div className="p-5">
                                        <div className="flex items-center gap-2 text-[#3b82f6] text-[10px] tracking-[0.2em] uppercase mb-4">
                                            <Activity className="w-3.5 h-3.5" />
                                            Journal d'accès
                                        </div>

                                        {(!accessLogs || accessLogs.length === 0) ? (
                                            <div className="text-center py-8 text-[var(--muted-foreground)] text-[11px] tracking-wide">
                                                Aucun accès enregistré
                                            </div>
                                        ) : (
                                            <div className="space-y-0">
                                                {accessLogs.map((log, i) => {
                                                    const actionConfig: Record<string, { icon: string; color: string; label: string }> = {
                                                        ajout: { icon: "⊕", color: "#10b981", label: "Ajout" },
                                                        consultation: { icon: "👁", color: "#3b82f6", label: "Consultation" },
                                                        telechargement: { icon: "↓", color: "#6366f1", label: "Téléchargement" },
                                                        modification: { icon: "✎", color: "#f59e0b", label: "Modification" },
                                                        suppression: { icon: "✕", color: "#ef4444", label: "Suppression" },
                                                    };
                                                    const ac = actionConfig[log.action] ?? { icon: "●", color: "#888", label: log.action };

                                                    return (
                                                        <div key={log.id} className="relative pl-5 pb-4">
                                                            {/* Timeline line */}
                                                            {i < accessLogs.length - 1 && (
                                                                <div className="absolute left-[7px] top-4 bottom-0 w-px bg-[var(--border)]" />
                                                            )}
                                                            {/* Timeline dot */}
                                                            <div
                                                                className="absolute left-0 top-1 w-[15px] h-[15px] rounded-full border flex items-center justify-center text-[8px]"
                                                                style={{
                                                                    borderColor: `${ac.color}66`,
                                                                    background: `${ac.color}15`,
                                                                    color: ac.color,
                                                                }}
                                                            >
                                                                {ac.icon}
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-0.5">
                                                                    <span className="text-[11px] font-mono" style={{ color: ac.color }}>
                                                                        {ac.label}
                                                                    </span>
                                                                </div>
                                                                <div className="text-[10px] text-[var(--muted-foreground)] tracking-wide">
                                                                    {log.user}
                                                                </div>
                                                                {log.details && (
                                                                    <div className="text-[9px] text-[var(--muted-foreground)] mt-0.5 tracking-wide">
                                                                        {log.details}
                                                                    </div>
                                                                )}
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <span className="text-[9px] text-[var(--muted-foreground)]">{log.ago}</span>
                                                                    {log.ip_address && (
                                                                        <>
                                                                            <span className="text-[var(--foreground)] text-[8px]">·</span>
                                                                            <span className="text-[9px] text-[var(--muted-foreground)] font-mono">{log.ip_address}</span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Bottom Actions */}
                            <div className="p-5 border-t border-[var(--border)] flex flex-col gap-2">
                                <button
                                    onClick={handleDownload}
                                    className="w-full flex items-center justify-center gap-2 bg-[#3b82f6] text-white text-[11px] tracking-[0.15em] px-4 py-2.5 hover:opacity-90 transition-opacity font-sans font-bold"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Télécharger
                                </button>
                                <Link
                                    href="/documents"
                                    className="w-full flex items-center justify-center gap-2 border border-[var(--border)] text-[var(--muted-foreground)] text-[11px] tracking-[0.15em] px-4 py-2.5 hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all font-sans no-underline"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    Retour aux archives
                                </Link>
                            </div>
                        </aside>
                    )}
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Mono:wght@300;400;500&display=swap');
                .docx-render h1 { font-size: 20pt; margin: 0 0 14pt; font-weight: bold; }
                .docx-render h2 { font-size: 16pt; margin: 12pt 0 8pt; font-weight: bold; }
                .docx-render h3 { font-size: 13pt; margin: 10pt 0 6pt; font-weight: bold; }
                .docx-render p  { margin: 0 0 8pt; }
                .docx-render ul, .docx-render ol { margin: 0 0 8pt; padding-left: 20pt; }
                .docx-render li { margin-bottom: 4pt; }
                .docx-render table { border-collapse: collapse; width: 100%; margin: 8pt 0; }
                .docx-render td, .docx-render th { border: 1px solid #ccc; padding: 6px 10px; font-size: 11pt; }
                .docx-render th { background: #f0f0f0; font-weight: bold; }
                .docx-render strong, .docx-render b { font-weight: bold; }
                .docx-render em, .docx-render i { font-style: italic; }
                .docx-render a { color: #1a56db; text-decoration: underline; }
                .docx-render img { max-width: 100%; height: auto; margin: 8pt 0; }
            `}</style>
        </>
    );
}

// ─── MetaItem ──────────────────────────────────────────────────────────────────

function MetaItem({
    icon,
    label,
    value,
    danger,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    danger?: boolean;
}) {
    return (
        <div className="flex items-start gap-3">
            <span className="text-[var(--muted-foreground)] mt-0.5 flex-shrink-0">{icon}</span>
            <div className="min-w-0">
                <div className="text-[9px] tracking-[0.16em] uppercase text-[var(--muted-foreground)] mb-0.5">
                    {label}
                </div>
                <div
                    className="text-[12px] tracking-wide truncate"
                    style={{ color: danger ? "var(--danger)" : "var(--foreground)" }}
                >
                    {value}
                </div>
            </div>
        </div>
    );
}
