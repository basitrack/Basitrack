import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ForgotPasswordModal from '../components/ForgotPasswordModal';
import AuthShell from '../components/AuthShell';
import { Alert, Button, Field } from '../components/ui';

const ROLES = [
    { user: 'parent', label: 'Parent', help: 'Sign in with the username you created. New parents: register first.' },
    { user: 'driver', label: 'Driver', help: 'Sign in with the username your school gave you.' },
    { user: 'schooladmin', label: 'School admin', help: 'Sign in with the account you set up from your invitation.' },
    { user: 'owner', label: 'BasiTrack owner', help: 'For BasiTrack staff only.' },
];

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [role, setRole] = useState('');
    const [showForgotModal, setShowForgotModal] = useState(false);
    const { login, loading, sessionExpired } = useAuth();
    const { t } = useTranslation();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await login(username, password);
        } catch (err: unknown) {
            const errObj = err as { errorCode?: string; code?: string; message?: string };
            const errorKey = errObj.errorCode || errObj.code || (errObj.message && ['INVALID_CREDENTIALS', 'ACCOUNT_INACTIVE', 'NETWORK_ERROR', 'USER_NOT_FOUND'].includes(errObj.message) ? errObj.message : '');
            const errorMessages: Record<string, string> = {
                INVALID_CREDENTIALS: t('auth.errors.invalidCredentials'),
                USER_NOT_FOUND: t('auth.errors.invalidCredentials'),
                ACCOUNT_INACTIVE: t('auth.errors.accountInactive'),
                RATE_LIMIT_EXCEEDED: t('auth.errors.tooManyAttempts'),
                NETWORK_ERROR: t('auth.errors.networkError'),
            };
            setError(errorMessages[errorKey] || (errObj.message && !errorMessages[errObj.message] ? errObj.message : t('auth.errors.loginFailed')));
        }
    };

    return (
        <AuthShell title={t('auth.welcome')} subtitle={t('auth.loginSubtitle')}>
            <form onSubmit={handleLogin} className="space-y-5">
                <Field label={t('auth.usernameLabel')} placeholder={t('auth.usernamePlaceholder')} autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
                <Field
                    label={t('auth.passwordLabel')}
                    type="password"
                    placeholder={t('auth.passwordPlaceholder')}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                {error ? <Alert>{error}</Alert> : sessionExpired && <Alert tone="info">{t('auth.sessionExpired')}</Alert>}
                <Button type="submit" loading={loading} className="w-full min-h-12">{loading ? t('auth.loggingIn') : t('auth.login')}</Button>
            </form>
            <div className="mt-4 flex flex-wrap justify-between gap-x-4">
                <Link to="/register" className="inline-flex items-center min-h-11 text-sm font-medium text-primary-800 underline-offset-4 hover:underline">{t('auth.registerLink')}</Link>
                <button type="button" onClick={() => setShowForgotModal(true)} className="min-h-11 text-sm text-slate-700 underline-offset-4 hover:underline">{t('auth.forgotPassword')}</button>
            </div>
            <div className="mt-4 border-t border-slate-200 pt-4">
                <p className="mb-2 text-sm font-medium text-slate-700">Who is signing in?</p>
                <div className="grid grid-cols-2 gap-2">
                    {ROLES.map((r) => (
                        <button key={r.user} type="button" aria-pressed={role === r.user}
                            onClick={() => {
                                setRole(r.user);
                                setError('');
                                // Test credentials are filled in on localhost only, never online
                                if (import.meta.env.DEV) { setUsername(r.user); setPassword('basitrack123'); }
                            }}
                            className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-medium ${role === r.user ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 hover:bg-slate-100'}`}>
                            {r.label}
                        </button>
                    ))}
                </div>
                {role && <p className="mt-2 text-sm text-slate-700">{ROLES.find((r) => r.user === role)?.help}</p>}
            </div>
            {showForgotModal && <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />}
        </AuthShell>
    );
};

export default Login;
