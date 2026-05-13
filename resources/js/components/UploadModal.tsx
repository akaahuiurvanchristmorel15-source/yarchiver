import { router } from "@inertiajs/react";
import { File, FolderLock } from "lucide-react";
import type { ChangeEvent, DragEvent } from "react";
import { useState, useRef, useCallback } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────────

interface UploadFile {
    id: string;
    file: File;
    preview?: string;
    progress: number;        // 0-100, simulated
    status: "pending" | "uploading" | "done" | "error";
}

interface CategoryOption {
    id: number;
    name: string;
}

interface UploadModalProps {
    categories: CategoryOption[];
    onClose?: () => void;
}

// ─── Helpers ────────────────────────────────────────────────────────────────────

const FILE_ICONS: Record<string, string> = {
    "application/pdf": "📄",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "📝",
    "application/msword": "📝",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "📊",
    "application/vnd.ms-excel": "📊",
    "application/zip": "🗜",
    "image/jpeg": "🖼",
    "image/png": "🖼",
};

const EXT_LABEL: Record<string, string> = {
    "application/pdf": "PDF",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
    "application/msword": "DOC",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
    "application/vnd.ms-excel": "XLS",
    "image/jpeg": "JPG",
    "image/png": "PNG",
};

function fmtSize(bytes: number): string {

    if (bytes < 1024) {
        return `${bytes} o`
    }

    if (bytes < 1024 ** 2) {
        return `${(bytes / 1024).toFixed(1)} Ko`
    }

    return `${(bytes / 1024 ** 2).toFixed(1)} Mo`;
}

function uid() {
    return Math.random().toString(36).slice(2);
}

// ─── Sub-components ─────────────────────────────────────────────────────────────

const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <div>
        <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-1.5 flex items-center gap-1">
            {label}
            {required && <span className="text-[#ef4444] text-[12px]">*</span>}
        </div>
        {children}
    </div>
);

const inputCls =
    "w-full bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6] placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic transition-colors";

const selectCls =
    "w-full bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] text-[12px] font-sans px-3 py-2 outline-none focus:border-[#3b82f6] transition-colors";

// ─── Main component ─────────────────────────────────────────────────────────────

export default function UploadModal({ categories, onClose }: UploadModalProps) {
    // ── Configuration Upload ──
    const MAX_FILE_SIZE_KB = 512000; // 500 MB
    const MAX_FILE_SIZE_MB = Math.round(MAX_FILE_SIZE_KB / 1024);

    // ── Drag & drop state ──
    const [dragging, setDragging] = useState(false);
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
    const inputRef = useRef<HTMLInputElement>(null);

    // ── Metadata step ──
    const [step, setStep] = useState<"select" | "meta" | "done">("select");

    // ── Metadata form ──
    const [meta, setMeta] = useState({
        title: "",
        reference: "",
        category: "",
        department: "",
        access: "interne",
        expiresAt: "",
        tags: "",
        description: "",
        author: "",
        version: "1",
        confidentiality: "",
        retention: "",
        documentPassword: "",
        sensitivityLevel: "interne",
    });

    const addFiles = useCallback((fileList: FileList | null) => {
        if (!fileList) {
            return
        }

        const newErrors: Record<string, string> = {};
        const validFiles: UploadFile[] = [];

        Array.from(fileList).forEach(f => {
            const fileSizeKB = f.size / 1024;

            if (fileSizeKB > MAX_FILE_SIZE_KB) {
                newErrors[f.name] = `Fichier trop volumineux (${(f.size / 1024 / 1024).toFixed(2)}MB > ${MAX_FILE_SIZE_MB}MB)`;
            } else {
                validFiles.push({
                    id: uid(),
                    file: f,
                    progress: 0,
                    status: "pending",
                });
            }
        });

        setFileErrors(newErrors);
        setFiles(prev => [...prev, ...validFiles]);
    }, [MAX_FILE_SIZE_KB, MAX_FILE_SIZE_MB]);

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(false);
        addFiles(e.dataTransfer.files);
    };

    const onDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragging(true);
    }

    const onDragLeave = () => setDragging(false);

    const removeFile = (id: string) => setFiles(prev => prev.filter(f => f.id !== id));

    // Get CSRF token from meta tag
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';

    const simulateUpload = async () => {
        setStep("done");

        for (const f of files) {
            try {
                const formData = new FormData();
                formData.append('file', f.file);
                formData.append('title', meta.title);
                formData.append('category_id', meta.category);
                formData.append('description', meta.description);
                formData.append('keywords', meta.tags);

                if (meta.expiresAt) {
                    formData.append('expires_at', meta.expiresAt);
                }

                if (meta.documentPassword) {
                    formData.append('document_password', meta.documentPassword);
                }

                formData.append('sensitivity_level', meta.sensitivityLevel);

                // Update progress
                setFiles(prev =>
                    prev.map(pf => pf.id === f.id ? { ...pf, status: "uploading", progress: 25 } : pf)
                );

                // Make actual API call
                const response = await fetch('/documents', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': csrfToken,
                        'Accept': 'application/json',
                    },
                });

                // Update progress
                setFiles(prev =>
                    prev.map(pf => pf.id === f.id ? { ...pf, progress: 75 } : pf)
                );

                if (response.ok) {
                    // Success
                    setFiles(prev =>
                        prev.map(pf => pf.id === f.id ? { ...pf, progress: 100, status: "done" } : pf)
                    );
                } else {
                    const error = await response.json();
                    console.error('Upload error:', error);
                    setFiles(prev =>
                        prev.map(pf => pf.id === f.id ? { ...pf, status: "error", progress: 0 } : pf)
                    );
                }
            } catch (error) {
                console.error('Upload failed:', error);
                setFiles(prev =>
                    prev.map(pf => pf.id === f.id ? { ...pf, status: "error", progress: 0 } : pf)
                );
            }
        }
    };

    const totalSize = files.reduce((acc, f) => acc + f.file.size, 0);
    const allDone = files.length > 0 && files.every(f => f.status === "done");

    const closeModal = () => {
        if (onClose) {
            onClose();

            return;
        }

        router.visit('/documents');
    };

    const handleFinish = () => {
        closeModal();
    };

    return (
        <div className={onClose ? "w-full" : "flex justify-center w-full min-h-screen bg-[var(--background)] py-10"}>
            <div
                className="bg-[var(--card)] border border-[var(--border)] flex flex-col w-full max-w-4xl mx-auto shadow-lg"
                style={{ minWidth: 0, minHeight: onClose ? "auto" : "80vh" }}
            >
                {/* ── Header ── */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 sm:px-6 py-4 border-b border-[var(--border)] shrink-0 gap-4 sm:gap-0">
                    <div className="flex items-center gap-3">
                        <span className="text-[#3b82f6] text-base"><FolderLock className="w-5 h-5" /></span>
                        <div>
                            <div className="text-[15px] font-bold text-[var(--foreground)] tracking-wide">Déposer un document</div>
                            <div className="text-[12px] text-[var(--muted-foreground)] tracking-widest mt-0.5">
                                {step === "select" ? "Étape 1 / 2 — Sélection des fichiers"
                                    : step === "meta" ? "Étape 2 / 2 — Métadonnées & classement"
                                        : "Dépôt en cours…"}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        {/* Step indicator */}
                        <div className="flex items-center gap-1.5">
                            {["select", "meta", "done"].map((s, i) => (
                                <div key={s} className="flex items-center gap-1.5">
                                    <div
                                        className="w-5 h-5 flex items-center justify-center text-[12px] font-sans font-bold border transition-all"
                                        style={{
                                            borderColor: step === s || (step === "done" && i < 3) ? "#3b82f6" : "var(--border)",
                                            background: step === s ? "rgba(59,130,246,.15)" : "transparent",
                                            color: step === s || (step === "done") ? "#3b82f6" : "var(--muted-foreground)",
                                        }}
                                    >
                                        {i + 1}
                                    </div>
                                    {i < 2 && <div className="w-6 h-px" style={{ background: i < (step === "done" ? 3 : step === "meta" ? 1 : 0) ? "#3b82f6" : "var(--border)" }} />}
                                </div>
                            ))}
                        </div>
                        <button onClick={closeModal} className="text-[var(--muted-foreground)] hover:text-[#3b82f6] transition-colors text-lg leading-none">✕</button>
                    </div>
                </div>

                {/* ── Body ── */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 flex flex-col gap-5">

                    {/* ════ STEP 1: File selection ════ */}
                    {step === "select" && (
                        <>
                            {/* Drop zone */}
                            <div
                                className="border border-dashed transition-all duration-300 cursor-pointer relative group"
                                style={{
                                    borderColor: dragging ? "#3b82f6" : "var(--border)",
                                    background: dragging ? "rgba(59,130,246,.04)" : "transparent",
                                    padding: files.length ? "24px" : "48px",
                                }}
                                onDrop={onDrop}
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onClick={() => inputRef.current?.click()}
                            >
                                <input
                                    ref={inputRef}
                                    type="file"
                                    multiple
                                    className="hidden"
                                    accept=".pdf,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png"
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => addFiles(e.target.files)}
                                />
                                {files.length === 0 ? (
                                    <div className="text-center">
                                        <div
                                            className="mb-4 flex items-center justify-center transition-colors duration-300"
                                            style={{ color: dragging ? "#3b82f6" : "var(--muted-foreground)" }}
                                        >
                                            <File className="h-15 w-15" />
                                        </div>
                                        <div className="text-[15px] font-bold text-[var(--muted-foreground)] tracking-wide mb-2 group-hover:text-[#3b82f6] transition-colors">
                                            Glissez vos fichiers ici
                                        </div>
                                        <div className="text-[12px] text-[var(--muted-foreground)] tracking-widest mb-4">ou cliquez pour parcourir</div>
                                        <div className="inline-flex items-center gap-3 flex-wrap justify-center">
                                            {["PDF", "DOCX", "XLSX", "PNG", "JPG"].map(ext => (
                                                <span key={ext} className="text-[13px] border border-[var(--border)] px-2 py-0.5 text-[var(--muted-foreground)] tracking-widest">{ext}</span>
                                            ))}
                                        </div>
                                        <div className="text-[15px] text-[var(--muted-foreground)] tracking-wide mt-3">Max {MAX_FILE_SIZE_MB}MB par fichier</div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 text-[var(--muted-foreground)]">
                                        <span className="text-[#3b82f6] font-bold">+</span>
                                        <span className="text-[13px] font-bold tracking-wide">Ajouter d'autres fichiers…</span>
                                    </div>
                                )}
                            </div>

                            {/* File list */}
                            {files.length > 0 && (
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="text-[10px] tracking-[0.18em] uppercase text-[var(--muted-foreground)]">
                                            {files.length} fichier{files.length > 1 ? "s" : ""} sélectionné{files.length > 1 ? "s" : ""} · {fmtSize(totalSize)}
                                        </div>
                                        <button
                                            onClick={() => {
                                                setFiles([]);
                                                setFileErrors({});
                                            }}
                                            className="text-[12px] text-[var(--muted-foreground)] hover:text-[var(--error)] transition-colors tracking-wide">
                                            Tout supprimer
                                        </button>
                                    </div>
                                    {files.map(f => (
                                        <div key={f.id}
                                            className="bg-[var(--background)] border border-[var(--border)] px-4 py-3 flex items-center gap-3 group hover:border-[#3b82f6] hover:border-[1px] transition-colors">
                                            <div className="text-xl flex-shrink-0">
                                                {FILE_ICONS[f.file.type] || "📄"}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[12px] text-[var(--foreground)] tracking-wide truncate">{f.file.name}</div>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[12px] text-[var(--muted-foreground)]">{EXT_LABEL[f.file.type] || "—"}</span>
                                                    <span className="text-[var(--muted-foreground)] text-[12px]">·</span>
                                                    <span className="text-[12px] text-[var(--muted-foreground)]">{fmtSize(f.file.size)}</span>
                                                </div>
                                            </div>
                                            <button onClick={() => removeFile(f.id)}
                                                className="text-[var(--muted-foreground)] hover:text-[#e05050] transition-colors opacity-0 group-hover:opacity-100 text-sm">
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* File errors */}
                            {Object.keys(fileErrors).length > 0 && (
                                <div className="bg-[rgba(238,0,85,0.05)] border border-[var(--error)] px-4 py-3 rounded">
                                    <div className="text-[12px] text-[var(--error)] tracking-wide font-sans mb-2">Erreurs de fichiers:</div>
                                    {Object.entries(fileErrors).map(([filename, error]) => (
                                        <div key={filename} className="text-[12px] text-[var(--error)] mb-1">
                                            • <span className="font-sans text-[var(--foreground)]">{filename}</span>: {error}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* ════ STEP 2: Metadata ════ */}
                    {step === "meta" && (
                        <div className="flex flex-col gap-5">
                            {/* Section: Identification */}
                            <div>
                                <div className="flex items-center gap-2 text-[#3b82f6] text-[13px] font-bold tracking-[0.22em] uppercase mb-4">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                                    Identification du document
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="col-span-1 md:col-span-2">
                                        <Field label="Titre du document" required>
                                            <input
                                                className={inputCls}
                                                placeholder="Ex : Contrat de prestation — Orabank CI"
                                                value={meta.title}
                                                onChange={e => setMeta(m => ({ ...m, title: e.target.value }))}
                                            />
                                        </Field>
                                    </div>
                                    <Field label="Référence archivistique">
                                        <input
                                            className={inputCls}
                                            placeholder="ARC-2025-XXXXX"
                                            value={meta.reference}
                                            onChange={e => setMeta(m => ({ ...m, reference: e.target.value }))}
                                        />
                                    </Field>
                                    <Field label="Auteur / Responsable">
                                        <input
                                            className={inputCls}
                                            placeholder="Nom Prénom"
                                            value={meta.author}
                                            onChange={e => setMeta(m => ({ ...m, author: e.target.value }))}
                                        />
                                    </Field>
                                </div>
                            </div>

                            {/* Separator */}
                            <div className="border-t border-[#1e1e1e]" />

                            {/* Section: Classement */}
                            <div>
                                <div className="flex items-center gap-2 text-[#3b82f6] text-[14px] font-bold tracking-[0.22em] uppercase mb-4">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                                    Classement & accès
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <Field label="Catégorie" required>
                                        <select
                                            className={selectCls}
                                            value={meta.category}
                                            onChange={e => setMeta(m => ({ ...m, category: e.target.value }))}
                                        >
                                            <option value="">— Sélectionner —</option>
                                            {categories.map(c => (
                                                <option key={c.id} value={String(c.id)}>{c.name}</option>
                                            ))}
                                        </select>
                                    </Field>
                                    <Field label="Département" required>
                                        <select
                                            className={selectCls}
                                            value={meta.department}
                                            onChange={e => setMeta(m => ({ ...m, department: e.target.value }))}
                                        >
                                            <option value="">— Sélectionner —</option>
                                            {["Direction Générale", "Finance", "Juridique", "Informatique",
                                                "Achats", "RH", "Opérations", "Communication"].map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                        </select>
                                    </Field>
                                    <Field label="Niveau d'accès" required>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                            {[
                                                { val: "public", label: "Public", color: "#10b981" },
                                                { val: "interne", label: "Interne", color: "#3b82f6" },
                                                { val: "confidentiel", label: "Confident", color: "#6366f1" },
                                                { val: "secret", label: "Secret", color: "#ef4444" },
                                            ].map(opt => (
                                                <button
                                                    key={opt.val}
                                                    type="button"
                                                    onClick={() => setMeta(m => ({ ...m, access: opt.val, sensitivityLevel: opt.val }))}
                                                    className="py-2 text-[12px] font-bold border tracking-widest transition-all"
                                                    style={{
                                                        borderColor: meta.access === opt.val ? opt.color : "var(--border)",
                                                        color: meta.access === opt.val ? opt.color : "var(--muted-foreground)",
                                                        background: meta.access === opt.val ? `${opt.color}10` : "transparent",
                                                    }}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </Field>
                                    <Field label="Durée de conservation">
                                        <select
                                            className={selectCls}
                                            value={meta.retention}
                                            onChange={e => setMeta(m => ({ ...m, retention: e.target.value }))}
                                        >
                                            <option value="">— Sans limite —</option>
                                            {["1 an", "2 ans", "5 ans", "10 ans", "30 ans", "Permanent"].map(r => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </Field>
                                    <div className="col-span-1 md:col-span-2">
                                        <Field label="Mot de passe de protection">
                                            <div className="relative">
                                                <input
                                                    type="password"
                                                    className={inputCls}
                                                    placeholder="Laisser vide pour aucun mot de passe"
                                                    value={meta.documentPassword}
                                                    onChange={e => setMeta(m => ({ ...m, documentPassword: e.target.value }))}
                                                />
                                                {meta.documentPassword && (
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="text-[12px] text-[#3b82f6] tracking-wide font-bold">🔒 Ce document nécessitera un mot de passe pour être consulté ou téléchargé</span>
                                                    </div>
                                                )}
                                            </div>
                                        </Field>
                                    </div>
                                </div>
                            </div>

                            {/* Separator */}
                            <div className="border-t border-[var(--border)]" />

                            {/* Section: Compléments */}
                            <div>
                                <div className="flex items-center gap-2 text-[#3b82f6] text-[12px] font-bold tracking-[0.22em] uppercase mb-4">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                                    Informations complémentaires
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <Field label="Date d'expiration">
                                        <input
                                            type="date"
                                            className={inputCls}
                                            value={meta.expiresAt}
                                            onChange={e => setMeta(m => ({ ...m, expiresAt: e.target.value }))}
                                            style={{ colorScheme: "dark" }}
                                        />
                                    </Field>
                                    <Field label="Numéro de version">
                                        <input
                                            className={inputCls}
                                            placeholder="1"
                                            value={meta.version}
                                            onChange={e => setMeta(m => ({ ...m, version: e.target.value }))}
                                        />
                                    </Field>
                                    <div className="col-span-1 md:col-span-2">
                                        <Field label="Tags (séparés par des virgules)">
                                            <div className="relative">
                                                <input
                                                    className={inputCls}
                                                    placeholder="contrat, orabank, 2025, juridique…"
                                                    value={meta.tags}
                                                    onChange={e => setMeta(m => ({ ...m, tags: e.target.value }))}
                                                />
                                                {meta.tags && (
                                                    <div className="flex flex-wrap gap-1 mt-2">
                                                        {meta.tags.split(",").map(t => t.trim()).filter(Boolean).map(t => (
                                                            <span key={t} className="text-[10px] border border-[var(--border)] px-2 py-0.5 text-[var(--muted-foreground)]">#{t}</span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </Field>
                                    </div>
                                    <div className="col-span-1 md:col-span-2">
                                        <Field label="Description / Résumé">
                                            <textarea
                                                className={`${inputCls} resize-none`}
                                                rows={3}
                                                placeholder="Courte description du document…"
                                                value={meta.description}
                                                onChange={e => setMeta(m => ({ ...m, description: e.target.value }))}
                                            />
                                        </Field>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ════ STEP 3: Upload in progress ════ */}
                    {step === "done" && (
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-[#3b82f6] text-[12px] font-bold tracking-[0.22em] uppercase mb-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                                {allDone ? "Dépôt terminé" : "Transfert en cours…"}
                            </div>
                            {files.map(f => (
                                <div key={f.id} className="bg-[var(--background)] border border-[var(--border)] px-4 py-3">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-xl flex-shrink-0">{FILE_ICONS[f.file.type] || "📄"}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[13px] text-[var(--foreground)] truncate">{f.file.name}</div>
                                            <div className="text-[12px] text-[var(--muted-foreground)] mt-0.5">{fmtSize(f.file.size)}</div>
                                        </div>
                                        <span className="text-[12px] font-sans font-bold flex-shrink-0"
                                            style={{ color: f.status === "done" ? "var(--success)" : f.status === "error" ? "var(--error)" : "#3b82f6" }}>
                                            {f.status === "done" ? "✓ Fait" : f.status === "error" ? "✕ Erreur" : `${Math.round(f.progress)}%`}
                                        </span>
                                    </div>
                                    {/* Progress bar */}
                                    <div className="h-0.5 bg-[var(--border)] overflow-hidden">
                                        <div
                                            className="h-full transition-all duration-300"
                                            style={{
                                                width: `${f.progress}%`,
                                                background: f.status === "done" ? "var(--success)" : f.status === "error" ? "var(--error)" : "#3b82f6",
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}

                            {allDone && (
                                <div className="border border-[rgba(74,222,128,.25)] bg-[rgba(74,222,128,.04)] px-4 py-3 text-center mt-2">
                                    <div className="text-[var(--success)] text-lg mb-1">✓</div>
                                    <div className="text-[13px] text-[var(--success)] tracking-wide">
                                        {files.length} fichier{files.length > 1 ? "s" : ""} archivé{files.length > 1 ? "s" : ""} avec succès
                                    </div>
                                    <div className="text-[12px] text-[var(--muted-foreground)] tracking-wide mt-1">
                                        Référence générée · Indexation en cours…
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <div className="flex flex-col-reverse sm:flex-row items-center justify-between px-4 sm:px-6 py-4 border-t border-[var(--border)] shrink-0 bg-[var(--background)] gap-4 sm:gap-0">
                    <div className="text-[12px] text-[var(--muted-foreground)] tracking-wide font-sans w-full sm:w-auto text-center sm:text-left">
                        {step === "select" && files.length > 0 && `${files.length} fichier${files.length > 1 ? "s" : ""} · ${fmtSize(totalSize)}`}
                        {step === "meta" && meta.title && <span className="text-[var(--text)]">"{meta.title}"</span>}
                        {step === "done" && !allDone && "Veuillez patienter…"}
                        {step === "done" && allDone && (
                            <span className="text-[var(--success)]">● Archivage réussi</span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        {step === "select" && (
                            <>
                                <button onClick={closeModal}
                                    className="text-[11px] px-5 py-2 border border-[var(--border)] text-[var(--muted-foreground)] tracking-widest font-sans font-bold hover:border-[var(--foreground)] transition-colors">
                                    Annuler
                                </button>
                                <button
                                    onClick={() => setStep("meta")}
                                    disabled={files.length === 0}
                                    className="text-[11px] px-5 py-2 tracking-widest font-sans font-bold transition-all"
                                    style={{
                                        background: files.length > 0 ? "#3b82f6" : "var(--border)",
                                        color: files.length > 0 ? "white" : "var(--muted-foreground)",
                                    }}
                                >
                                    Suivant
                                </button>
                            </>
                        )}
                        {step === "meta" && (
                            <>
                                <button onClick={() => setStep("select")}
                                    className="text-[11px] px-5 py-2 border border-[var(--border)] text-[var(--muted-foreground)] tracking-widest font-sans font-bold hover:border-[var(--foreground)] transition-colors">
                                    Retour
                                </button>
                                <button
                                    onClick={() => {

                                        if (!meta.title || !meta.category || !meta.department) {
                                            return;
                                        }
                                        
                                        simulateUpload();
                                    }}
                                    disabled={!meta.title || !meta.category || !meta.department}
                                    className="text-[11px] px-5 py-2 tracking-widest font-sans font-bold transition-all flex items-center gap-2"
                                    style={{
                                        background: (meta.title && meta.category && meta.department) ? "#3b82f6" : "var(--border)",
                                        color: (meta.title && meta.category && meta.department) ? "white" : "var(--muted-foreground)",
                                        cursor: (meta.title && meta.category && meta.department) ? "pointer" : "not-allowed",
                                    }}
                                >
                                    ↑ Archiver
                                </button>
                            </>
                        )}
                        {step === "done" && (
                            <button
                                onClick={handleFinish}
                                className="text-[11px] px-5 py-2 tracking-widest font-sans font-bold transition-all"
                                style={{ background: "#3b82f6", color: "white" }}
                            >
                                {allDone ? "Terminer" : "Fermer"}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
            `}</style>
        </div>
    );
}
