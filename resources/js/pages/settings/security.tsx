import { Transition } from '@headlessui/react';
import { Form, Head } from '@inertiajs/react';
import { KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import PasswordInput from '@/components/password-input';
import TwoFactorRecoveryCodes from '@/components/two-factor-recovery-codes';
import TwoFactorSetupModal from '@/components/two-factor-setup-modal';
import { useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { edit } from '@/routes/security';
import { disable, enable } from '@/routes/two-factor';

type Props = {
    canManageTwoFactor?: boolean;
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

// ─── Champ de saisie stylisé ─────────────────────────────────────────────────

function Field({
    id,
    label,
    children,
    error,
}: {
    id: string;
    label: string;
    children: React.ReactNode;
    error?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={id}
                className="text-[10px] tracking-[0.2em] uppercase text-[var(--muted-foreground)] font-mono"
            >
                {label}
            </label>
            {children}
            {error && (
                <p className="text-[10px] text-[#e05050] font-mono tracking-wide">{error}</p>
            )}
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Security({
    canManageTwoFactor = false,
    requiresConfirmation = false,
    twoFactorEnabled = false,
}: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const {
        qrCodeSvg,
        hasSetupData,
        manualSetupKey,
        clearSetupData,
        clearTwoFactorAuthData,
        fetchSetupData,
        recoveryCodesList,
        fetchRecoveryCodes,
        errors,
    } = useTwoFactorAuth();
    const [showSetupModal, setShowSetupModal] = useState<boolean>(false);
    const prevTwoFactorEnabled = useRef(twoFactorEnabled);

    useEffect(() => {
        if (prevTwoFactorEnabled.current && !twoFactorEnabled) {
            clearTwoFactorAuthData();
        }

        prevTwoFactorEnabled.current = twoFactorEnabled;
    }, [twoFactorEnabled, clearTwoFactorAuthData]);

    return (
        <>
            <Head title="Sécurité — Paramètres" />

            <div className="min-h-screen bg-[var(--background)] font-mono flex items-start justify-center py-10 px-4">
                <div className="w-full max-w-xl space-y-4">

                {/* ── En-tête ── */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-[#C8A97E] text-[10px] tracking-[0.22em] uppercase mb-2">
                        <span className="w-1 h-1 rounded-full bg-[#C8A97E]" />
                        Paramètres
                    </div>
                    <h1 className="text-[26px] font-bold text-[var(--foreground)] leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Sécu<em className="text-[#C8A97E] italic">rité</em>
                    </h1>
                    <p className="text-[11px] text-[var(--muted-foreground)] tracking-wide mt-2">Gérez votre mot de passe et l'authentification à deux facteurs</p>
                </div>

                {/* ── Changement de mot de passe ── */}
                <section className="bg-[var(--background)] border border-[var(--border)] p-6 hover:border-[#C8A97E]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-5">
                        <KeyRound className="w-4 h-4 text-[#C8A97E]" />
                        <h2 className="text-[12px] tracking-[0.2em] uppercase text-[var(--foreground)]">Modifier le mot de passe</h2>
                    </div>
                    <p className="text-[11px] text-[var(--muted-foreground)] mb-6 leading-relaxed">
                        Utilisez un mot de passe long et aléatoire pour sécuriser votre compte.
                    </p>

                    <Form
                        {...SecurityController.update.form()}
                        options={{ preserveScroll: true }}
                        resetOnError={['password', 'password_confirmation', 'current_password']}
                        resetOnSuccess
                        onError={(errs) => {
                            if (errs.password) {
                                passwordInput.current?.focus();
                            }

                            if (errs.current_password) {
                                currentPasswordInput.current?.focus();
                            }
                        }}
                        className="space-y-4"
                    >
                        {({ errors: formErrors, processing, recentlySuccessful }) => (
                            <>
                                <Field id="current_password" label="Mot de passe actuel" error={formErrors.current_password}>
                                    <PasswordInput
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        name="current_password"
                                        autoComplete="current-password"
                                        placeholder="••••••••"
                                    />
                                </Field>

                                <Field id="password" label="Nouveau mot de passe" error={formErrors.password}>
                                    <PasswordInput
                                        id="password"
                                        ref={passwordInput}
                                        name="password"
                                        autoComplete="new-password"
                                        placeholder="••••••••"
                                    />
                                </Field>

                                <Field id="password_confirmation" label="Confirmer le mot de passe" error={formErrors.password_confirmation}>
                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        autoComplete="new-password"
                                        placeholder="••••••••"
                                    />
                                </Field>

                                <div className="flex items-center gap-4 pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-[#C8A97E] text-[var(--foreground)] text-[11px] tracking-[0.18em] uppercase px-6 py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 font-mono"
                                    >
                                        {processing ? "Sauvegarde..." : "Sauvegarder"}
                                    </button>

                                    <Transition
                                        show={recentlySuccessful}
                                        enter="transition ease-in-out"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="text-[11px] text-[#4ade80] tracking-wide">✓ Mot de passe mis à jour</p>
                                    </Transition>
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {/* ── Authentification à deux facteurs ── */}
                {canManageTwoFactor && (
                    <section className="bg-[var(--background)] border border-[var(--border)] p-6 hover:border-[#C8A97E]/30 transition-colors">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#C8A97E]" />
                                <h2 className="text-[12px] tracking-[0.2em] uppercase text-[var(--foreground)]">Double authentification (2FA)</h2>
                            </div>
                            <span
                                className="text-[9px] tracking-[0.2em] uppercase px-2 py-1 border font-mono"
                                style={twoFactorEnabled
                                    ? { color: '#4ade80', borderColor: 'rgba(74,222,128,0.3)', background: 'rgba(74,222,128,0.06)' }
                                    : { color: 'var(--muted-foreground)', borderColor: 'var(--border)', background: 'transparent' }
                                }
                            >
                                {twoFactorEnabled ? '● Actif' : '○ Inactif'}
                            </span>
                        </div>

                        {twoFactorEnabled ? (
                            <div className="space-y-5">
                                <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                                    La double authentification est activée. Vous serez invité à saisir un code TOTP lors de chaque connexion.
                                </p>

                                <Form {...disable.form()}>
                                    {({ processing }) => (
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex items-center gap-2 border border-[#e05050] text-[#e05050] text-[11px] tracking-[0.15em] uppercase px-5 py-2.5 hover:bg-[rgba(224,80,80,0.08)] transition-colors disabled:opacity-50 font-mono"
                                        >
                                            <ShieldOff className="w-3.5 h-3.5" />
                                            {processing ? "Désactivation..." : "Désactiver le 2FA"}
                                        </button>
                                    )}
                                </Form>

                                <TwoFactorRecoveryCodes
                                    recoveryCodesList={recoveryCodesList}
                                    fetchRecoveryCodes={fetchRecoveryCodes}
                                    errors={errors}
                                />
                            </div>
                        ) : (
                            <div className="space-y-5">
                                <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                                    Activez la double authentification pour renforcer la sécurité de votre compte. Un code TOTP vous sera demandé à chaque connexion.
                                </p>

                                {hasSetupData ? (
                                    <button
                                        onClick={() => setShowSetupModal(true)}
                                        className="flex items-center gap-2 bg-[#C8A97E] text-[var(--foreground)] text-[11px] tracking-[0.18em] uppercase px-5 py-2.5 hover:opacity-90 transition-opacity font-mono"
                                    >
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        Continuer la configuration
                                    </button>
                                ) : (
                                    <Form
                                        {...enable.form()}
                                        onSuccess={() => setShowSetupModal(true)}
                                    >
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="flex items-center gap-2 border border-[#C8A97E] text-[#C8A97E] text-[11px] tracking-[0.18em] uppercase px-5 py-2.5 hover:bg-[rgba(200,169,126,0.08)] transition-colors disabled:opacity-50 font-mono"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                {processing ? "Activation..." : "Activer le 2FA"}
                                            </button>
                                        )}
                                    </Form>
                                )}
                            </div>
                        )}

                        <TwoFactorSetupModal
                            isOpen={showSetupModal}
                            onClose={() => setShowSetupModal(false)}
                            requiresConfirmation={requiresConfirmation}
                            twoFactorEnabled={twoFactorEnabled}
                            qrCodeSvg={qrCodeSvg}
                            manualSetupKey={manualSetupKey}
                            clearSetupData={clearSetupData}
                            fetchSetupData={fetchSetupData}
                            errors={errors}
                        />
                    </section>
                )}

                </div>
            </div>

            <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&display=swap');`}</style>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};

