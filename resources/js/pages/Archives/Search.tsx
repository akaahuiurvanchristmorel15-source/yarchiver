import { Head, usePage, router } from "@inertiajs/react";
import { useState, useRef } from "react";
import { useRole } from "@/hooks/useRole";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface SearchResult {
    id: string;
    title: string;
    reference: string;
    category: string;
    subCategory: string;
    date: string;
    author: string;
    department: string;
    status: "actif" | "archivé" | "confidentiel" | "détruit";
    size: string;
    format: string;
    tags: string[];
    excerpt: string;
    lastAccess: string;
}

interface PageProps {
    query: string;
    results: SearchResult[];
    categories: string[];
    totalIndexed: number;
    filters: {
        filterCat: string;
        filterDept: string;
        filterFormat: string;
        filterStatus: string;
        dateFrom: string;
        dateTo: string;
    };
    [key: string]: unknown;
}

const departments = ["Tous", "Juridique", "Finance", "Direction Générale", "Informatique", "Achats", "RH", "Opérations"];
const formats = ["Tous", "PDF", "DOCX", "XLSX", "ZIP", "JPG", "PNG"];
const statusList = ["Tous", "actif", "archivé", "confidentiel", "détruit"];
const suggestions: string[] = ["Contrat de prestation", "Rapport financier", "Note de service", "Procès-verbal", "Facture fournisseur"];
const recentSearches: string[] = ["contrat", "rapport audit", "procès-verbal", "politique"];

// ─── Helpers ───────────────────────────────────────────────────────────────────

const statusConfig: Record<string, { color: string; bg: string; border: string; label: string }> = {
    actif: { color: "#4ade80", bg: "rgba(74,222,128,.08)", border: "rgba(74,222,128,.3)", label: "● Actif" },
    archivé: { color: "#C8A97E", bg: "rgba(200,169,126,.08)", border: "rgba(200,169,126,.3)", label: "◌ Archivé" },
    confidentiel: { color: "#C87E9B", bg: "rgba(200,126,155,.08)", border: "rgba(200,126,155,.3)", label: "▲ Confidentiel" },
    détruit: { color: "var(--muted-foreground)", bg: "rgba(80,80,80,.08)", border: "rgba(80,80,80,.3)", label: "✕ Détruit" },
};

const formatIcon: Record<string, string> = {
    PDF: "📄", DOCX: "📝", XLSX: "📊", ZIP: "🗜", JPG: "🖼", PNG: "🖼",
};

// ─── Sub-components ────────────────────────────────────────────────────────────

function ResultCard({ result, query, canExportDocuments }: { result: SearchResult; query: string; canExportDocuments: boolean }) {
    const cfg = statusConfig[result.status] ?? statusConfig["actif"];

    const highlight = (text: string) => {
        if (!query.trim()) return text;
        const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
        const parts = text.split(regex);
        return parts.map((part, i) =>
            regex.test(part)
                ? <mark key={i} style={{ background: "rgba(200,169,126,.3)", color: "#C8A97E", borderRadius: "1px" }}>{part}</mark>
                : part
        );
    };

    return (
        <div className="group border border-[var(--border)] rounded-md shadow-md bg-[var(--card)] hover:border-[#C8A97E] transition-all duration-300 p-3 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0 bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-lg group-hover:border-[#C8A97E] transition-colors">
                    {formatIcon[result.format] || "📄"}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                            <h3 className="text-[12px] sm:text-[13px] text-[var(--foreground)] tracking-wide group-hover:text-[#C8A97E] transition-colors mb-1 truncate">
                                {highlight(result.title)}
                            </h3>
                            <div className="flex flex-wrap items-center gap-1 sm:gap-3">
                                <span className="text-[14px] text-[var(--text)] tracking-widest font-mono whitespace-nowrap">{result.reference}</span>
                                <span className="text-[14px] text-[var(--foreground)] hidden sm:inline">·</span>
                                <span className="text-[14px] text-[var(--text)] truncate">{result.category}</span>
                                <span className="text-[14px] text-[var(--foreground)] hidden sm:inline">·</span>
                                <span className="text-[14px] text-[var(--text)] flex-shrink-0">{result.date}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-[14px] px-2 py-0.5 border tracking-widest"
                                style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}>
                                {cfg.label}
                            </span>
                            <span className="text-[14px] text-[var(--muted-foreground)] border border-[var(--border)] px-2 py-0.5 whitespace-nowrap">{result.format}</span>
                        </div>
                    </div>
                    <p className="text-[13px] sm:text-[13px] text-[var(--muted-foreground)] leading-relaxed mb-3 line-clamp-2">
                        {highlight(result.excerpt)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3">
                        <span className="text-[12px] sm:text-[12px] text-[var(--muted-foreground)] flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"><span className="text-[var(--foreground)]">⬡</span> {result.author}</span>
                        <span className="text-[12px] sm:text-[12px] text-[var(--muted-foreground)] items-center gap-1 sm:gap-1.5 hidden sm:flex"><span className="text-[var(--foreground)]">◉</span> {result.department}</span>
                        <span className="text-[12px] sm:text-[12px] text-[var(--muted-foreground)] flex items-center gap-1 sm:gap-1.5"><span className="text-[var(--foreground)]">▣</span> {result.size}</span>
                        <span className="text-[12px] sm:text-[12px] text-[var(--foreground)] ml-auto sm:ml-auto">Consulté {result.lastAccess}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {result.tags.map((tag) => (
                            <span key={tag} className="text-[12px] border border-[var(--border)] px-2 py-0.5 text-[var(--muted-foreground)] tracking-wide hover:border-[#C8A97E] hover:text-[#C8A97E] cursor-pointer transition-colors truncate">
                                #{tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[var(--border)] opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => router.visit(`/documents/${result.id}/viewer`)} className="text-[10px] sm:text-[11px] border border-[var(--border)] px-3 sm:px-4 py-1.5 text-[var(--muted-foreground)] hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all tracking-wide whitespace-nowrap">Consulter</button>
                {canExportDocuments && (
                    <button onClick={() => { window.location.href = `/documents/${result.id}`; }} className="text-[10px] sm:text-[11px] border border-[var(--border)] px-3 sm:px-4 py-1.5 text-[var(--muted-foreground)] hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all tracking-wide whitespace-nowrap">↓ Télécharger</button>
                )}
                {result.status === "confidentiel" && (
                    <span className="text-[10px] text-[#C87E9B] border border-[rgba(200,126,155,.3)] px-3 py-1.5 ml-auto tracking-wide whitespace-nowrap">▲ Archive stratégique</span>
                )}
            </div>
        </div>
    );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function Search() {
    const { query: initQuery, results: initResults, categories: cats, totalIndexed, filters } = usePage<PageProps>().props;
    const categories = ["Tous", ...(cats ?? [])];
    const { canUseAdvancedSearch, canExportDocuments } = useRole();

    const [query, setQuery] = useState(initQuery ?? "");
    const submitted = (initQuery ?? "").trim().length > 0;
    const results = initResults ?? [];
    const [showSuggest, setShowSuggest] = useState(false);
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState<"list" | "grid">("list");
    const [sortBy, setSortBy] = useState("pertinence");

    const [filterCat, setFilterCat] = useState(filters?.filterCat ?? "");
    const [filterDept, setFilterDept] = useState(filters?.filterDept ?? "");
    const [filterFormat, setFilterFormat] = useState(filters?.filterFormat ?? "");
    const [filterStatus, setFilterStatus] = useState(filters?.filterStatus ?? "");
    const [dateFrom, setDateFrom] = useState(filters?.dateFrom ?? "");
    const [dateTo, setDateTo] = useState(filters?.dateTo ?? "");

    const inputRef = useRef<HTMLInputElement>(null);

    const handleSearch = (q = query) => {
        if (!q.trim()) return;
        setShowSuggest(false);
        setLoading(true);
        router.get('/search', {
            q,
            category: canUseAdvancedSearch ? filterCat : '',
            department: canUseAdvancedSearch ? filterDept : '',
            format: canUseAdvancedSearch ? filterFormat : '',
            status: canUseAdvancedSearch ? filterStatus : '',
            date_from: canUseAdvancedSearch ? dateFrom : '',
            date_to: canUseAdvancedSearch ? dateTo : '',
        }, {
            preserveState: false,
            onFinish: () => setLoading(false),
        });
    };

    const activeFilters = [filterCat, filterDept, filterFormat, filterStatus].filter(f => f !== "" && f !== "Tous").length
        + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0);

    const inputCls = "bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-[10px] sm:text-xs font-mono px-3 sm:px-4 py-2 outline-none focus:border-[#C8A97E] transition-colors w-full placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic tracking-wide";

    return (
        <>
            <Head title="Recherche — Archives" />

            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0 mb-8">
                    <div>
                        <div className="flex items-center gap-2 text-[#C8A97E] text-[14px] tracking-[0.22em] uppercase mb-3">
                            <span className="w-1 h-1 rounded-full bg-[#C8A97E]" />
                            Moteur de recherche
                        </div>
                        <h1 className="font-['Playfair_Display'] text-[30px] sm:text-[32px] lg:text-[34px] font-bold text-[var(--foreground)] leading-tight">
                            Recherche d'<em className="text-[#C8A97E] italic">archives</em>
                        </h1>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 text-[14px] sm:text-[14px] text-[var(--text)] tracking-wide flex-shrink-0">
                        <span className="border border-[var(--border)] px-3 py-1.5 whitespace-nowrap">
                            {totalIndexed ?? 0} documents indexés
                        </span>
                        {canUseAdvancedSearch && (
                            <span className="border border-[rgba(200,169,126,.35)] text-[#C8A97E] px-3 py-1.5 whitespace-nowrap">
                                Recherche avancée active
                            </span>
                        )}
                    </div>
                </div>

                {/* Search bar */}
                <div className="relative mb-2">
                    <div className="flex border border-[var(--border)] bg-[var(--card)] focus-within:border-[#C8A97E] transition-colors">
                        <div className="flex items-center px-3 sm:px-5 text-[var(--muted-foreground)] text-lg flex-shrink-0">⌕</div>
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={e => { setQuery(e.target.value); setShowSuggest(e.target.value.length > 0); }}
                            onKeyDown={e => e.key === "Enter" && handleSearch()}
                            onFocus={() => query.length > 0 && setShowSuggest(true)}
                            onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                            placeholder="Rechercher un document, une référence, un auteur, un tag…"
                            className="flex-1 bg-transparent text-[var(--foreground)] text-[14px] sm:text-[14px] font-mono py-3 sm:py-4 outline-none placeholder:text-[var(--muted-foreground)] placeholder:font-sans placeholder:italic tracking-wide"
                        />
                        {query && (
                            <button onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                                className="px-3 sm:px-4 text-[var(--muted-foreground)] hover:text-[#C8A97E] transition-colors text-lg">✕</button>
                        )}
                        <button onClick={() => handleSearch()}
                            className="bg-[#C8A97E] text-[var(--foreground)] px-4 sm:px-8 text-[14px] sm:text-[14px] tracking-[0.15em] hover:opacity-90 transition-opacity flex items-center gap-2 font-mono flex-shrink-0">
                            {loading ? (
                                <span className="w-3 h-3 border border-[var(--foreground)] border-t-transparent rounded-full" style={{ animation: "spin .7s linear infinite" }} />
                            ) : "Rechercher"}
                        </button>
                    </div>

                    {/* Suggestions dropdown */}
                    {showSuggest && (
                        <div className="absolute top-full left-0 right-0 bg-[var(--card)] border border-[var(--border)] border-t-0 z-30">
                            <div className="px-3 sm:px-4 pt-3 pb-1 text-[10px] text-[var(--muted-foreground)] tracking-[0.18em] uppercase">Suggestions</div>
                            {suggestions.filter((s: string) => s.toLowerCase().includes(query.toLowerCase())).map((s: string) => (
                                <button key={s} onMouseDown={() => { setQuery(s); handleSearch(s); }}
                                    className="w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-[12px] text-[var(--muted-foreground)] hover:text-[#C8A97E] hover:bg-[rgba(200,169,126,.05)] transition-all flex items-center gap-2 sm:gap-3">
                                    <span className="text-[var(--muted-foreground)] flex-shrink-0">⌕</span> <span className="truncate">{s}</span>
                                </button>
                            ))}
                            {recentSearches.filter((s: string) => s.includes(query.toLowerCase())).length > 0 && (
                                <>
                                    <div className="px-3 sm:px-4 pt-2 pb-1 text-[10px] text-[var(--muted-foreground)] tracking-[0.18em] uppercase border-t border-[var(--border)] mt-1">Récents</div>
                                    {recentSearches.filter((s: string) => s.includes(query.toLowerCase())).map((s: string) => (
                                        <button key={s} onMouseDown={() => { setQuery(s); handleSearch(s); }}
                                            className="w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-[12px] text-[var(--muted-foreground)] hover:text-[#C8A97E] hover:bg-[rgba(200,169,126,.05)] transition-all flex items-center gap-2 sm:gap-3">
                                            <span className="text-[var(--foreground)] flex-shrink-0">↺</span> <span className="truncate">{s}</span>
                                        </button>
                                    ))}
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Recent searches (before search) */}
                {!submitted && (
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
                        <span className="text-[14px] text-[var(--muted-foreground)] tracking-widest uppercase">Récents :</span>
                        {recentSearches.map((s: string) => (
                            <button key={s} onClick={() => { setQuery(s); handleSearch(s); }}
                                className="text-[14px] sm:text-[14px] border border-[var(--border)] px-2 sm:px-3 py-0.5 sm:py-1 text-[var(--muted-foreground)] hover:border-[#C8A97E] hover:text-[#C8A97E] transition-all tracking-wide">
                                {s}
                            </button>
                        ))}
                    </div>
                )}

                {/* Main area */}
                <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                    {/* Filters sidebar */}
                    <aside className="w-full lg:w-56 flex-shrink-0 mb-6 lg:mb-0">
                        <div className="sticky top-6">
                            {!canUseAdvancedSearch && (
                                <div className="mb-4 border border-[rgba(200,169,126,.2)] bg-[rgba(200,169,126,.05)] px-3 py-3 text-[14px] text-[#C8A97E] tracking-wide leading-relaxed">
                                    Les filtres avancés sont réservés aux rôles autorisés, dont la Direction.
                                </div>
                            )}
                            <div className={canUseAdvancedSearch ? "" : "opacity-45 pointer-events-none"}>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 mb-4">
                                    <span className="text-[14px] sm:text-[14px] tracking-[0.2em] uppercase text-[var(--muted-foreground)]">Filtres</span>
                                    {activeFilters > 0 && (
                                        <button onClick={() => { setFilterCat(""); setFilterDept(""); setFilterFormat(""); setFilterStatus(""); setDateFrom(""); setDateTo(""); }}
                                            className="text-[14px] text-[#C8A97E] hover:underline tracking-wide">
                                            Réinitialiser ({activeFilters})
                                        </button>
                                    )}
                                </div>

                                <FilterBlock title="Catégorie">
                                    {categories.map((c: string) => (
                                        <FilterItem key={c} label={c} active={filterCat === (c === "Tous" ? "" : c)} onClick={() => setFilterCat(c === "Tous" ? "" : c)} />
                                    ))}
                                </FilterBlock>

                                <FilterBlock title="Statut">
                                    {statusList.map((s: string) => (
                                        <FilterItem key={s} label={s === "Tous" ? "Tous" : statusConfig[s]?.label || s}
                                            active={filterStatus === (s === "Tous" ? "" : s)}
                                            onClick={() => setFilterStatus(s === "Tous" ? "" : s)}
                                            color={s !== "Tous" ? statusConfig[s]?.color : undefined} />
                                    ))}
                                </FilterBlock>

                                <FilterBlock title="Département">
                                    {departments.slice(0, 5).map((d: string) => (
                                        <FilterItem key={d} label={d} active={filterDept === (d === "Tous" ? "" : d)} onClick={() => setFilterDept(d === "Tous" ? "" : d)} />
                                    ))}
                                </FilterBlock>

                                <FilterBlock title="Format">
                                    {formats.map((f: string) => (
                                        <FilterItem key={f} label={f} active={filterFormat === (f === "Tous" ? "" : f)} onClick={() => setFilterFormat(f === "Tous" ? "" : f)} />
                                    ))}
                                </FilterBlock>

                                <FilterBlock title="Période">
                                    <div className="flex flex-col gap-2">
                                        <div>
                                            <div className="text-[9px] sm:text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase mb-1">Du</div>
                                            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className={inputCls} />
                                        </div>
                                        <div>
                                            <div className="text-[9px] sm:text-[10px] text-[var(--muted-foreground)] tracking-widest uppercase mb-1">Au</div>
                                            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className={inputCls} />
                                        </div>
                                    </div>
                                </FilterBlock>
                            </div>
                        </div>
                    </aside>

                    {/* Results area */}
                    <div className="flex-1 min-w-0">

                        {/* Results toolbar */}
                        {submitted && !loading && (
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-0 sm:justify-between mb-5">
                                <div className="text-[14px] sm:text-[14px] text-[var(--muted-foreground)] tracking-wide">
                                    <span className="text-[#C8A97E] text-[14px] sm:text-[16px] font-['Playfair_Display'] font-bold">{results.length}</span>
                                    <span className="mx-1 sm:mx-2">résultats pour</span>
                                    <span className="text-[var(--foreground)] truncate">« {initQuery} »</span>
                                </div>
                                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                                    <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                                        className="bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] text-[10px] sm:text-[11px] font-mono px-2 sm:px-3 py-1.5 outline-none focus:border-[#C8A97E] transition-colors">
                                        <option value="pertinence">Pertinence</option>
                                        <option value="date-desc">Date ↓</option>
                                        <option value="date-asc">Date ↑</option>
                                        <option value="nom">Nom A–Z</option>
                                    </select>
                                    <div className="flex border border-[var(--border)]">
                                        <button onClick={() => setViewMode("list")} className="px-2 sm:px-3 py-1.5 text-sm transition-colors"
                                            style={{ background: viewMode === "list" ? "rgba(200,169,126,.1)" : "transparent", color: viewMode === "list" ? "#C8A97E" : "var(--muted-foreground)" }}>☰</button>
                                        <button onClick={() => setViewMode("grid")} className="px-2 sm:px-3 py-1.5 text-sm transition-colors"
                                            style={{ background: viewMode === "grid" ? "rgba(200,169,126,.1)" : "transparent", color: viewMode === "grid" ? "#C8A97E" : "var(--muted-foreground)" }}>⊞</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Loading */}
                        {loading && (
                            <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-3 sm:gap-4">
                                <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-[#C8A97E] border-t-transparent rounded-full" style={{ animation: "spin .8s linear infinite" }} />
                                <p className="text-[11px] sm:text-[12px] text-[var(--muted-foreground)] tracking-widest">Recherche en cours…</p>
                            </div>
                        )}

                        {/* Empty state */}
                        {!submitted && !loading && (
                            <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-3 sm:gap-4 text-center px-4">
                                <div className="w-12 h-12 sm:w-16 sm:h-16 border border-[var(--border)] flex items-center justify-center text-2xl sm:text-3xl text-[var(--foreground)]">⌕</div>
                                <p className="text-[12px] sm:text-[13px] text-[var(--muted-foreground)] tracking-wide max-w-xs">Saisissez un terme pour rechercher dans les archives</p>
                                <p className="text-[10px] sm:text-[11px] text-[var(--foreground)] tracking-wide max-w-xs leading-relaxed">
                                    Vous pouvez rechercher par titre, référence, auteur, département ou par contenu de document.
                                </p>
                            </div>
                        )}

                        {/* Results */}
                        {submitted && !loading && results.length > 0 && (
                            <div className="flex flex-col gap-3">
                                {results.map((r, i) => (
                                    <div key={r.id} style={{ animation: `fadeUp .4s ease forwards`, animationDelay: `${i * 60}ms`, opacity: 0 }}>
                                        <ResultCard result={r} query={initQuery ?? ""} canExportDocuments={canExportDocuments} />
                                    </div>
                                ))}
                                <div className="flex items-center justify-between py-4 border-t border-[var(--border)] mt-2">
                                    <span className="text-[11px] text-[var(--muted-foreground)] tracking-wide">Affichage 1–{results.length} résultats</span>
                                </div>
                            </div>
                        )}

                        {/* No results */}
                        {submitted && !loading && results.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-16 sm:py-24 gap-3 sm:gap-4 text-center px-4">
                                <div className="w-12 h-12 sm:w-16 sm:h-16 border border-[var(--border)] flex items-center justify-center text-2xl sm:text-3xl text-[var(--foreground)]">○</div>
                                <p className="text-[14px] sm:text-[14px] text-[var(--foreground)] tracking-wide max-w-xs">Aucun résultat pour « {initQuery} »</p>
                                <p className="text-[12px] sm:text-[12px] text-[var(--muted-foreground)] tracking-wide max-w-xs">Essayez avec des termes plus généraux ou vérifiez votre orthographe.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
                .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
            `}</style>
        </>
    );
}

function FilterBlock({ title, children }: { title: string; children: React.ReactNode }) {
    const [open, setOpen] = useState(true);
    return (
        <div className="mb-4 sm:mb-5 border-b border-[var(--border)] pb-4 sm:pb-5 last:border-0 last:pb-0">
            <button onClick={() => setOpen(v => !v)} className="flex items-center justify-between w-full mb-2 sm:mb-3 group">
                <span className="text-[14px] sm:text-[14px] tracking-[0.18em] uppercase text-[var(--muted-foreground)] group-hover:text-[#C8A97E] transition-colors">{title}</span>
                <span className="text-[var(--muted-foreground)] text-lg flex-shrink-0">{open ? "−" : "+"}</span>
            </button>
            {open && <div className="flex flex-col gap-0.5">{children}</div>}
        </div>
    );
}

function FilterItem({ label, active, onClick, color }: { label: string; active: boolean; onClick: () => void; color?: string }) {
    return (
        <button onClick={onClick} className="flex items-center gap-2 py-1.5 px-2 text-left w-full transition-all group text-[10px] sm:text-[11px]"
            style={{ background: active ? "rgba(200,169,126,.08)" : "transparent", borderLeft: active ? "2px solid #C8A97E" : "2px solid transparent" }}>
            <span className="tracking-wide truncate" style={{ color: active ? "#C8A97E" : color || "var(--muted-foreground)" }}>{label}</span>
            {active && <span className="ml-auto text-[#C8A97E] text-[13px] flex-shrink-0">✓</span>}
        </button>
    );
}