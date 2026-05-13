import { useState, useEffect, useRef } from "react";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, Send, Bot, User, FolderLock } from "lucide-react";

// ─── Demo script ───────────────────────────────────────────────────────────────

interface Message {
    role: "bot" | "user";
    text: string;
}

interface DemoStep {
    botMessage: string;
    options: string[];
}

const demoSteps: DemoStep[] = [
    {
        botMessage:
            "👋 Bienvenue ! Je suis l'assistant ARCHIVAL-X. Je vais vous faire découvrir notre solution de gestion d'archives. Par quoi souhaitez-vous commencer ?",
        options: [
            "Présentation générale",
            "Gestion des documents",
            "Sécurité & accès",
            "Recherche & navigation",
        ],
    },
    {
        botMessage:
            "📂 **ARCHIVAL-X** est une plateforme complète de gestion d'archives numériques. Elle permet de :\n\n• Centraliser tous vos documents (PDF, DOC, images, tableurs…)\n• Organiser vos fichiers par catégories et dossiers\n• Sécuriser l'accès avec des rôles et permissions\n• Suivre toute l'activité grâce au journal d'audit\n\nQue voulez-vous explorer ensuite ?",
        options: [
            "Comment importer un document ?",
            "Les rôles utilisateurs",
            "Le tableau de bord",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "📤 **Importer un document** est très simple :\n\n1. Connectez-vous à votre espace\n2. Cliquez sur **\"Nouveau document\"** depuis le tableau de bord\n3. Sélectionnez votre fichier (PDF, DOC, Excel, images, ZIP…)\n4. Choisissez une catégorie et un niveau de sensibilité\n5. Ajoutez un mot de passe de protection si nécessaire\n6. Validez — votre document est archivé et chiffré !\n\nQue souhaitez-vous voir ?",
        options: [
            "Les niveaux de sensibilité",
            "La composition de documents",
            "Les notifications",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "🔒 **Niveaux de sensibilité** — Chaque document peut être classé :\n\n• **Normal** — Accessible à tous les utilisateurs\n• **Confidentiel** — Accès restreint aux utilisateurs autorisés\n• **Très confidentiel** — Accès limité aux administrateurs, protégé par mot de passe\n\nLe chiffrement AES-256 est appliqué automatiquement. Les fichiers sont stockés de manière sécurisée et ne peuvent être accédés que par les utilisateurs ayant les permissions appropriées.\n\nAutre chose ?",
        options: [
            "Les rôles utilisateurs",
            "Le journal d'activité",
            "Les sauvegardes",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "👥 **Rôles & Permissions** — ARCHIVAL-X propose un système de rôles flexible :\n\n• **Admin** — Accès complet : gestion des utilisateurs, rôles, sauvegardes, suppressions définitives\n• **Archiviste** — Peut créer, modifier et supprimer des documents\n• **Utilisateur** — Consultation et téléchargement uniquement\n\nChaque rôle a des permissions granulaires configurables par l'administrateur.\n\nContinuons ?",
        options: [
            "Le tableau de bord",
            "La recherche",
            "Les notifications",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "📊 **Tableau de bord** — Votre vue d'ensemble en un coup d'œil :\n\n• Statistiques : nombre de documents, utilisateurs actifs, espace utilisé\n• Graphiques d'évolution mensuelle des archives\n• Documents récents et les plus consultés\n• Répartition par niveau de sensibilité\n• Activité récente du système\n\nLe tableau de bord s'adapte à votre rôle : les admins voient toutes les données, les utilisateurs voient leur périmètre.\n\nQue voir d'autre ?",
        options: [
            "La recherche",
            "Les sauvegardes",
            "La composition de documents",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "🔍 **Recherche rapide** — Trouvez n'importe quel document en quelques secondes :\n\n• Recherche par nom, catégorie, auteur, date\n• Filtres avancés par type de fichier et sensibilité\n• Résultats instantanés avec aperçu\n• Temps de réponse moyen inférieur à 1 seconde\n\nLa barre de recherche est accessible depuis n'importe quelle page de l'application.\n\nAutre chose ?",
        options: [
            "Les notifications",
            "Le journal d'activité",
            "Les sauvegardes",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "🔔 **Notifications** — Restez informé en temps réel :\n\n• Alerte quand un document est archivé ou modifié\n• Notification avant l'expiration d'un document\n• Alertes de sécurité (connexions suspectes, modifications critiques)\n• Notifications par email et dans l'application\n\nVous pouvez marquer les notifications comme lues individuellement ou toutes en une fois.\n\nOn continue ?",
        options: [
            "Le journal d'activité",
            "Les sauvegardes",
            "La composition de documents",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "📋 **Journal d'activité** — Traçabilité complète :\n\n• Chaque action est enregistrée : création, modification, suppression, téléchargement, connexion\n• Filtrable par utilisateur, type d'action et date\n• Exportable en CSV pour les audits\n• Accessible uniquement aux administrateurs\n\nC'est un outil indispensable pour la conformité et la sécurité.\n\nAutre sujet ?",
        options: [
            "Les sauvegardes",
            "La composition de documents",
            "Créer un compte",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "💾 **Sauvegardes** — Protégez vos données :\n\n• Création de sauvegardes manuelles par l'administrateur\n• Les sauvegardes incluent tous les documents et métadonnées\n• Gestion des sauvegardes (liste, téléchargement, suppression)\n• Protection contre la perte de données\n\nEncore une question ?",
        options: [
            "La composition de documents",
            "Créer un compte",
            "Retour à l'accueil",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "✍️ **Composition de documents** — Créez directement dans l'application :\n\n• Éditeur intégré pour rédiger des documents\n• Enregistrement automatique au format souhaité\n• Attribution directe d'une catégorie et d'un niveau de sensibilité\n• Idéal pour les notes, comptes-rendus et rapports\n\nQue faire maintenant ?",
        options: [
            "Créer un compte",
            "Retour à l'accueil",
            "Revoir la présentation",
            "Terminer la démo",
        ],
    },
    {
        botMessage:
            "🎉 **Merci d'avoir suivi cette démo !**\n\nARCHIVAL-X est conçu pour simplifier la gestion de vos archives tout en garantissant sécurité et traçabilité.\n\nPrêt à commencer ? Créez votre compte dès maintenant ou revenez à l'accueil.",
        options: ["Créer un compte", "Retour à l'accueil", "Recommencer la démo"],
    },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getNextStep(option: string, currentStep: number): number {
    const lower = option.toLowerCase();
    if (lower === "terminer la démo") return demoSteps.length - 1;
    if (lower === "recommencer la démo") return 0;
    if (lower.includes("présentation")) return 1;
    if (lower.includes("importer")) return 2;
    if (lower.includes("sensibilité")) return 3;
    if (lower.includes("rôles")) return 4;
    if (lower.includes("tableau de bord")) return 5;
    if (lower.includes("recherche")) return 6;
    if (lower.includes("notifications")) return 7;
    if (lower.includes("journal")) return 8;
    if (lower.includes("sauvegarde")) return 9;
    if (lower.includes("composition")) return 10;
    if (lower.includes("gestion des documents")) return 2;
    if (lower.includes("sécurité")) return 3;
    if (lower.includes("navigation")) return 6;
    return Math.min(currentStep + 1, demoSteps.length - 1);
}

function renderFormattedText(text: string) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return (
                <strong key={i} className="text-[#3b82f6] font-semibold">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        return <span key={i}>{part}</span>;
    });
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function Demo() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isTyping, setIsTyping] = useState(false);
    const [showOptions, setShowOptions] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping, showOptions]);

    // Initial bot message
    useEffect(() => {
        setIsTyping(true);
        const timer = setTimeout(() => {
            setMessages([{ role: "bot", text: demoSteps[0].botMessage }]);
            setIsTyping(false);
            setShowOptions(true);
        }, 800);
        return () => clearTimeout(timer);
    }, []);

    const handleOption = (option: string) => {
        // Navigation actions
        if (option === "Créer un compte") {
            window.location.href = "/register";
            return;
        }
        if (option === "Retour à l'accueil") {
            window.location.href = "/";
            return;
        }

        setShowOptions(false);

        // Add user message
        setMessages((prev) => [...prev, { role: "user", text: option }]);

        const nextStep = option === "Recommencer la démo" ? 0 : getNextStep(option, currentStep);
        setCurrentStep(nextStep);

        // Simulate typing
        setIsTyping(true);
        setTimeout(() => {
            setMessages((prev) => [
                ...prev,
                { role: "bot", text: demoSteps[nextStep].botMessage },
            ]);
            setIsTyping(false);
            setShowOptions(true);
        }, 1000 + Math.random() * 500);
    };

    return (
        <>
            <Head title="ARCHIVAL-X — Démo interactive" />

            <div className="relative min-h-screen bg-[var(--background)] text-[var(--foreground)] font-[Inter,sans-serif] flex flex-col">
                {/* Grain overlay */}
                <div
                    className="fixed inset-0 pointer-events-none z-[9999] opacity-60"
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
                    }}
                />

                {/* ── Nav ──────────────────────────────────────────────────── */}
                <nav className="flex justify-between items-center px-6 md:px-16 py-6 border-b border-[var(--border)]">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl text-[var(--primary)]"><FolderLock /></span>
                        <span className="text-lg tracking-[0.25em] text-[var(--foreground)]">ARCHIVAL-X</span>
                    </div>
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-[#3b82f6]/50 text-xs tracking-widest px-5 py-2 hover:text-[#3b82f6] transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="hidden md:block">Retour à l'accueil</span>
                    </Link>
                </nav>

                {/* ── Chat area ────────────────────────────────────────────── */}
                <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 md:px-6 py-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-[var(--border)] border border-[var(--border)] rounded-full px-5 py-2 mb-4">
                            <Bot className="w-4 h-4 text-[#3b82f6]" />
                            <span className="text-xs tracking-widest text-[var(--muted-foreground)] uppercase">
                                Assistant démo
                            </span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] mb-2">
                            Découvrez ARCHIVAL-X
                        </h1>
                        <p className="text-sm text-[var(--muted-foreground)] tracking-wide">
                            Notre assistant vous guide à travers toutes les fonctionnalités
                        </p>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 space-y-4 overflow-y-auto pb-4">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-up`}
                            >
                                {msg.role === "bot" && (
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#3b82f6]/10 border border-[#3b82f6]/20 flex items-center justify-center mt-1">
                                        <Bot className="w-4 h-4 text-[#3b82f6]" />
                                    </div>
                                )}
                                <div
                                    className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-[13px] leading-relaxed whitespace-pre-line ${
                                        msg.role === "bot"
                                            ? "bg-[#151515] border border-[var(--border)] text-[var(--muted-foreground)]"
                                            : "bg-[#3b82f6] text-[var(--foreground)]"
                                    }`}
                                >
                                    {msg.role === "bot" ? renderFormattedText(msg.text) : msg.text}
                                </div>
                                {msg.role === "user" && (
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#3b82f6]/20 flex items-center justify-center mt-1">
                                        <User className="w-4 h-4 text-[#3b82f6]" />
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {isTyping && (
                            <div className="flex gap-3 justify-start">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#3b82f6]/10 border border-[#3b82f6]/20 flex items-center justify-center mt-1">
                                    <Bot className="w-4 h-4 text-[#3b82f6]" />
                                </div>
                                <div className="bg-[#151515] border border-[var(--border)] rounded-2xl px-5 py-4 flex gap-1.5">
                                    <span className="w-2 h-2 bg-[#3b82f6]/40 rounded-full animate-bounce [animation-delay:0ms]" />
                                    <span className="w-2 h-2 bg-[#3b82f6]/40 rounded-full animate-bounce [animation-delay:150ms]" />
                                    <span className="w-2 h-2 bg-[#3b82f6]/40 rounded-full animate-bounce [animation-delay:300ms]" />
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>

                    {/* Option buttons */}
                    {showOptions && (
                        <div className="border-t border-[var(--border)] pt-5 mt-4">
                            <p className="text-[11px] text-[var(--muted-foreground)] tracking-widest uppercase mb-3">
                                Choisissez une option
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {demoSteps[currentStep].options.map((option) => (
                                    <button
                                        key={option}
                                        onClick={() => handleOption(option)}
                                        className="bg-[var(--border)] border border-[var(--border)] text-[var(--muted-foreground)] text-xs tracking-wide px-4 py-2.5 rounded-full hover:border-[#3b82f6] hover:text-[#3b82f6] transition-all duration-200 font-mono"
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Footer ───────────────────────────────────────────────── */}
                <footer className="flex items-center justify-center gap-2 px-6 py-5 border-t border-[var(--border)] text-[11px] text-[var(--foreground)] tracking-wide">
                    <span className="text-[#3b82f6]"><FolderLock className="w-3 h-3" /></span>
                    ARCHIVAL-X — Démo interactive
                </footer>
            </div>
        </>
    );
}
