import React from 'react';
import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { toUrl } from '@/lib/utils';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';
import { User, ShieldCheck } from 'lucide-react';

const sidebarNavItems: (NavItem & { icon: any })[] = [
    {
        title: 'Profil',
        href: edit(),
        icon: User,
    },
    {
        title: 'Sécurité',
        href: editSecurity(),
        icon: ShieldCheck,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="max-w-[1500px] mx-auto px-6 py-8">
            <div className="mb-8 pb-4 border-b border-[var(--border)]">
                <h1 className="text-[11px] tracking-[0.3em] uppercase text-[var(--muted-foreground)] font-bold mb-1">Configuration du compte</h1>
                <p className="text-[13px] text-[var(--foreground)] tracking-wide">Gérez vos informations personnelles et vos paramètres de sécurité</p>
            </div>

            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <aside className="w-full lg:w-64 mb-10 lg:mb-0">
                    <nav className="flex flex-col gap-1.5">
                        {sidebarNavItems.map((item, index) => {
                            const active = isCurrentOrParentUrl(item.href);
                            const Icon = item.icon;
                            return (
                                <Link 
                                    key={index}
                                    href={toUrl(item.href)}
                                    className={`group flex items-center gap-3 px-4 py-3 text-[11px] uppercase font-bold tracking-[0.15em] transition-all border border-transparent ${
                                        active 
                                            ? "bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/20" 
                                            : "text-[var(--textGray)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/5"
                                    }`}
                                >
                                    <Icon className={`w-4 h-4 transition-colors ${active ? 'text-[var(--primary)]' : 'text-[var(--textDark)] group-hover:text-[var(--primary)]'}`} />
                                    {item.title}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>
                
                <main className="flex-1 min-w-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
