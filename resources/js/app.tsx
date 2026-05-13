import React from 'react';
import { createInertiaApp } from '@inertiajs/react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Archival-X';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('auth/'):
                return null;
            case name.startsWith('super-admin/'):
                return null;
            case name.toLowerCase().startsWith('settings/'):
                return (page: React.ReactNode) => <AppLayout>{<SettingsLayout>{page}</SettingsLayout>}</AppLayout>;
            // Specialized full-screen editors / viewers keep their own layout
            case name === 'Archives/Viewer':
                return null;
            case name === 'Documents/Compose':
                return null;
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return <TooltipProvider delayDuration={0}>{app}</TooltipProvider>;
    },
    progress: {
        color: '#3b82f6',
    },
});

// This will set light / dark mode on load...
initializeTheme();
