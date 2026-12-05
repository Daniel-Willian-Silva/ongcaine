import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  MailCheck,
  MessageSquare,
  Plus,
  QrCode,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import firebaseConfig from '../../firebase-applet-config.json';
import { usePreferences } from '../context/PreferencesContext';
import { TRANSLATIONS } from '../i18n/translations';
import { verifyAdminSessionApi } from '../services/api';
import { auth, db, googleProvider } from '../services/firebase';
import {
  confirmDonationAdmin,
  deleteContactMessageAdmin,
  deleteProjectAdmin,
  deletePublicationAdmin,
  fetchAllContactMessagesAdmin,
  fetchAllDonationsAdmin,
  fetchAllProjectsAdmin,
  fetchAllPublicationsAdmin,
  fetchInstitutionalSettings,
  fetchTeamMembersAdmin,
  saveInstitutionalSettingsAdmin,
  saveProjectAdmin,
  savePublicationAdmin,
  setAdminMemberStatusAdmin,
  updateContactMessageStatusAdmin,
  upsertUserProfile,
  type AdminMemberItem,
  type ContactMessageItem,
  type DonationAdminItem,
  type ProjectCategory,
  type ProjectItem,
  type PublicationItem,
  type TeamUserAccount,
} from '../services/firestoreData';
import { formatBrlFromCents } from '../shared/validation';

type AdminTab = 'overview' | 'messages' | 'donations' | 'projects' | 'publications' | 'team' | 'settings';

/**
 * Painel Administrativo protegido da ONG CAINE.
 * Exige autenticação via Google + verificação criptográfica do token no back-end
 * e permissão explícita na coleção `admins` ou lista autorizada.
 */
export function AdminPage() {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isBootstrapped, setIsBootstrapped] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [donations, setDonations] = useState<DonationAdminItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [publications, setPublications] = useState<PublicationItem[]>([]);
  const [teamUsers, setTeamUsers] = useState<TeamUserAccount[]>([]);
  const [teamAdmins, setTeamAdmins] = useState<AdminMemberItem[]>([]);
  const [manualAdminUid, setManualAdminUid] = useState('');
  const [manualAdminEmail, setManualAdminEmail] = useState('');
  const [destinationNotes, setDestinationNotes] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Project form state
  const [editingProject, setEditingProject] = useState<Partial<ProjectItem> | null>(null);
  // Publication form state
  const [editingPub, setEditingPub] = useState<Partial<PublicationItem> | null>(null);

  const loadDashboardData = useCallback(async (includeTeam = false) => {
    setDataLoading(true);
    setActionError('');
    try {
      const [msgs, dons, projs, pubs, settings] = await Promise.all([
        fetchAllContactMessagesAdmin(),
        fetchAllDonationsAdmin(),
        fetchAllProjectsAdmin(),
        fetchAllPublicationsAdmin(),
        fetchInstitutionalSettings(),
      ]);
      setMessages(msgs);
      setDonations(dons);
      setProjects(projs);
      setPublications(pubs);
      setDestinationNotes(settings?.destinationNotes || '');
      if (includeTeam) {
        try {
          const team = await fetchTeamMembersAdmin();
          setTeamUsers(team.users);
          setTeamAdmins(team.admins);
        } catch {
          // Non-bootstrapped admins cannot list users/admins collections
        }
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const verifyCurrentSession = useCallback(
    async (currentUser: User) => {
      if (!currentUser.emailVerified) {
        setIsAuthorized(false);
        setIsBootstrapped(false);
        return;
      }

      if (currentUser.email) {
        upsertUserProfile({
          uid: currentUser.uid,
          email: currentUser.email,
          name: currentUser.displayName,
        }).catch(() => {
          // Non-blocking profile sync
        });
      }

      const idToken = await currentUser.getIdToken();
      const serverCheck = await verifyAdminSessionApi(idToken);
      let adminDocActive = false;

      if (!serverCheck.isAllowlistedAdmin) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          adminDocActive = adminSnap.exists() && adminSnap.data()?.active === true;
        } catch {
          adminDocActive = false;
        }
      }

      const authorized = serverCheck.verified && (serverCheck.isAllowlistedAdmin || adminDocActive);
      setIsBootstrapped(serverCheck.isAllowlistedAdmin);
      setIsAuthorized(authorized);
      if (authorized) {
        await loadDashboardData(serverCheck.isAllowlistedAdmin);
      }
    },
    [loadDashboardData],
  );

  // Monitora sessão Firebase Auth e valida se o usuário possui acesso administrativo
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAuthorized(false);
        setIsBootstrapped(false);
        setAuthLoading(false);
        return;
      }

      try {
        await verifyCurrentSession(currentUser);
      } catch (err) {
        setIsAuthorized(false);
        setIsBootstrapped(false);
        setAuthError(
          err instanceof Error
            ? `Não foi possível validar a sessão administrativa no servidor: ${err.message}`
            : 'Não foi possível validar a sessão administrativa no servidor.',
        );
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [verifyCurrentSession]);

  const mapFirebaseAuthError = (err: unknown): string => {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (code === 'auth/unauthorized-domain') {
      return `Domínio "${host}" ainda não está liberado no projeto Firebase "${firebaseConfig.projectId}" (domínio padrão: ${firebaseConfig.authDomain}, nº ${firebaseConfig.messagingSenderId}). Confirme no Console do Firebase se você está dentro do projeto "${firebaseConfig.projectId}" e adicione "${host}" em Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/operation-not-allowed') {
      return `O login por e-mail e senha ainda não foi ativado no projeto Firebase "${firebaseConfig.projectId}". Ative em Authentication → Sign-in method → E-mail/senha.`;
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'E-mail ou senha incorretos. Verifique os dados ou use "Esqueci minha senha".';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Este e-mail já possui uma conta cadastrada. Tente entrar com sua senha ou redefina a senha.';
    }
    if (code === 'auth/weak-password') {
      return 'A senha deve ter pelo menos 6 caracteres.';
    }
    if (code === 'auth/invalid-email') {
      return 'Informe um endereço de e-mail válido.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.';
    }
    if (code === 'auth/popup-blocked') {
      return 'O navegador bloqueou a janela de login do Google. Permita pop-ups para este endereço e tente novamente.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'A janela de login foi fechada antes da conclusão.';
    }
    return err instanceof Error ? err.message : 'Sign-in failed';
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthNotice('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !passwordInput) {
      setAuthError('Informe seu e-mail e sua senha.');
      return;
    }

    setSigningIn(true);
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, passwordInput);
        if (nameInput.trim().length >= 2) {
          await updateProfile(cred.user, { displayName: nameInput.trim() });
        }
        await sendEmailVerification(cred.user);
        setAuthNotice(t.admin.verificationSent);
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleForgotPassword = async () => {
    setAuthError('');
    setAuthNotice('');
    const cleanEmail = emailInput.trim();
    if (!cleanEmail) {
      setAuthError('Digite seu e-mail acima para receber o link de redefinição de senha.');
      return;
    }
    setSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthNotice(t.admin.resetSent);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthNotice('');
    setSigningIn(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      await verifyCurrentSession(auth.currentUser);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAuthorized(false);
    setIsBootstrapped(false);
    setAuthError('');
    setAuthNotice('');
  };

  // Confirma recebimento de Pix estático e publica registro anonimizado na Transparência
  const handleConfirmPix = async (donation: DonationAdminItem) => {
    setConfirmingId(donation.id);
    setActionError('');
    try {
      await confirmDonationAdmin(donation);
      await loadDashboardData(isBootstrapped);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to confirm Pix.');
    } finally {
      setConfirmingId(null);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !user) return;
    setActionError('');
    try {
      await saveProjectAdmin(
        {
          id: editingProject.id,
          title: editingProject.title || '',
          description: editingProject.description || '',
          objective: editingProject.objective || '',
          category: (editingProject.category as ProjectCategory) || 'esporte_inclusivo',
          schedule: editingProject.schedule || '',
          status: editingProject.status === 'published' ? 'published' : 'draft',
        },
        user.uid,
      );
      setEditingProject(null);
      await loadDashboardData(isBootstrapped);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Error saving project');
    }
  };

  const handleSeedInitialProjects = async () => {
    if (!user) return;
    setActionError('');
    try {
      for (const proj of t.projects.defaultProjects) {
        const exists = projects.some((p) => p.id === proj.id);
        if (!exists) {
          await saveProjectAdmin(
            {
              title: proj.title,
              description: proj.description,
              objective: proj.objective,
              category: proj.category,
              schedule: proj.schedule,
              status: 'published',
            },
            user.uid,
          );
        }
      }
      await loadDashboardData(isBootstrapped);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to import initial projects');
    }
  };

  const handleSavePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPub || !user) return;
    setActionError('');
    try {
      await savePublicationAdmin(
        {
          id: editingPub.id,
          title: editingPub.title || '',
          content: editingPub.content || '',
          category: editingPub.category || 'comunicado',
          published: Boolean(editingPub.published),
        },
        user.uid,
      );
      setEditingPub(null);
      await loadDashboardData(isBootstrapped);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Error saving publication');
    }
  };

  const confirmedDonations = donations.filter((d) => d.paymentStatus === 'succeeded');
  const confirmedTotalCents = confirmedDonations.reduce((acc, d) => acc + d.amountCents, 0);

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-8 bg-[#fafafa] dark:bg-[#070b14]">
        <p className="text-sm text-slate-600 dark:text-slate-300">Verificando sessão...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] caine-puzzle-backdrop flex items-center justify-center p-6 bg-[#fafafa] dark:bg-[#070b14]">
        <div className="max-w-md w-full rounded-3xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-md">
          <div className="caine-puzzle-ribbon h-2 w-full" aria-hidden="true" />
          <div className="p-8 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-400">
                {t.admin.title}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {t.admin.loginTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {t.admin.loginDescription}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-900 dark:text-rose-200 leading-relaxed break-words space-y-2"
              >
                <p>{authError}</p>
                {(authError.includes('Domínio') || authError.includes('e-mail e senha')) && (
                  <a
                    href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block font-semibold underline text-blue-700 dark:text-blue-300"
                  >
                    Abrir Authentication no projeto {firebaseConfig.projectId}
                  </a>
                )}
              </div>
            )}

            {authNotice && (
              <div
                role="status"
                className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed"
              >
                {authNotice}
              </div>
            )}

            <form onSubmit={handleEmailPasswordSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <label
                    htmlFor="admin-auth-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    {t.admin.nameField}
                  </label>
                  <input
                    id="admin-auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-auth-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {t.admin.emailField}
                </label>
                <input
                  id="admin-auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="admin-auth-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {t.admin.passwordField}
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      {t.admin.forgotPassword}
                    </button>
                  )}
                </div>
                <input
                  id="admin-auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={signingIn}
                aria-busy={signingIn}
                className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {signingIn
                    ? t.admin.loggingIn
                    : authMode === 'signup'
                      ? t.admin.signupButton
                      : t.admin.emailLoginButton}
                </span>
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setAuthMode((prev) => (prev === 'login' ? 'signup' : 'login'));
                  setAuthError('');
                  setAuthNotice('');
                }}
                className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                {authMode === 'login' ? t.admin.switchToSignup : t.admin.switchToLogin}
              </button>
            </div>

            <div className="relative flex items-center py-1" aria-hidden="true">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-xs text-slate-500 dark:text-slate-400">
                {t.admin.orDivider}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              aria-busy={signingIn}
              className="w-full min-h-[46px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>{t.admin.loginButton}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user.emailVerified) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#fafafa] dark:bg-[#070b14]">
        <div className="max-w-md w-full rounded-3xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-slate-900 p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-amber-700 dark:text-amber-400">
            <MailCheck className="w-6 h-6" aria-hidden="true" />
            <h1 className="font-display text-xl font-semibold">{t.admin.verifyEmailTitle}</h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.admin.verifyEmailBody}
          </p>
          <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">{user.email}</p>
          {authNotice && (
            <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
              {authNotice}
            </p>
          )}
          {authError && (
            <p role="alert" className="text-xs text-rose-700 dark:text-rose-400">
              {authError}
            </p>
          )}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleRefreshVerification}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              {t.admin.refreshSession}
            </button>
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                setAuthError('');
                setAuthNotice('');
                try {
                  await sendEmailVerification(user);
                  setAuthNotice(t.admin.verificationSent);
                } catch (err) {
                  setAuthError(mapFirebaseAuthError(err));
                }
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t.admin.resendVerification}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400"
            >
              {t.admin.signOut}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#fafafa] dark:bg-[#070b14]">
        <div className="max-w-md w-full rounded-3xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-red-700 dark:text-red-400">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            <h1 className="font-display text-xl font-semibold">{t.admin.unauthorizedTitle}</h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.admin.unauthorizedBody}
          </p>
          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-900 dark:text-rose-200 break-words"
            >
              {authError}
            </div>
          )}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono-tabular text-slate-600 dark:text-slate-300 space-y-1">
            <p>{user.email}</p>
            <p className="text-[11px] text-slate-500">UID: {user.uid}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {t.admin.signOut}
          </button>
        </div>
      </div>
    );
  }

  const sidebarItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
    { id: 'messages', label: t.admin.tabs.messages, icon: MessageSquare },
    { id: 'donations', label: t.admin.tabs.donations, icon: QrCode },
    { id: 'projects', label: t.admin.tabs.projects, icon: FolderKanban },
    { id: 'publications', label: t.admin.tabs.publications, icon: FileText },
    ...(isBootstrapped ? [{ id: 'team' as AdminTab, label: t.admin.tabs.team, icon: Users }] : []),
    { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
  ];

  return (
    <div className="min-h-[78vh] bg-[#fafafa] dark:bg-[#070b14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Barra lateral de navegação do painel */}
        <aside className="lg:col-span-3 rounded-3xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 h-fit space-y-4">
          <div className="px-2 pb-3 border-b border-stone-200 dark:border-slate-800">
            <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {t.admin.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {user.email}
            </p>
          </div>

          <nav aria-label={t.admin.title} className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors mt-2"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.admin.signOut}</span>
            </button>
          </nav>
        </aside>

        {/* Main Workspace */}
        <section className="lg:col-span-9 space-y-6">
          {actionError && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
            >
              {actionError}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.admin.overview.confirmedTotal}
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white mt-1.5">
                    {formatBrlFromCents(confirmedTotalCents, language)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.admin.overview.messagesCount}
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white mt-1.5">
                    {messages.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.admin.overview.projectsCount}
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white mt-1.5">
                    {projects.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.admin.overview.publicationsCount}
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white mt-1.5">
                    {publications.length}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
                  {t.admin.overview.recentActivity}
                </h2>
                {donations.length === 0 && messages.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {t.admin.overview.noActivity}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {donations.slice(0, 4).map((d) => (
                      <li key={d.id} className="py-3 flex items-center justify-between gap-4">
                        <span className="text-slate-700 dark:text-slate-200">
                          Pix · {d.cpfMasked} · {d.paymentStatus}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                          {formatBrlFromCents(d.amountCents, language)}
                        </span>
                      </li>
                    ))}
                    {messages.slice(0, 4).map((m) => (
                      <li key={m.id} className="py-3 flex items-center justify-between gap-4">
                        <span className="text-slate-700 dark:text-slate-200">
                          {m.name} · {t.contact.categories[m.category]}
                        </span>
                        <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                          {m.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.admin.messages.title}
              </h2>
              {dataLoading ? (
                <p className="text-sm text-slate-500">...</p>
              ) : messages.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.admin.messages.empty}
                </p>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <article
                      key={msg.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">
                            {msg.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                            {msg.phone}
                            {msg.email ? ` · ${msg.email}` : ''}
                            {` · ${t.contact.categories[msg.category]}`}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                          {msg.status} · {t.admin.messages.consentYes}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {msg.message}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateContactMessageStatusAdmin(msg.id, 'in_progress');
                            await loadDashboardData();
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {t.admin.messages.markInProgress}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateContactMessageStatusAdmin(msg.id, 'resolved');
                            await loadDashboardData();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium"
                        >
                          {t.admin.messages.markResolved}
                        </button>
                        {confirmDeleteKey === `msg:${msg.id}` ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteContactMessageAdmin(msg.id);
                                setConfirmDeleteKey(null);
                                await loadDashboardData();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                            >
                              {language === 'en' ? 'Confirm delete' : language === 'es' ? 'Confirmar' : 'Confirmar exclusão'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                            >
                              {t.admin.projects.cancel}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(`msg:${msg.id}`)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            {t.admin.messages.deleteAction}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'donations' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.admin.donations.title}
              </h2>
              {donations.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.admin.donations.empty}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="py-2.5 px-3">ID / TX</th>
                        <th className="py-2.5 px-3">{t.admin.donations.maskedDoc}</th>
                        <th className="py-2.5 px-3 text-right">{t.transparency.colAmount}</th>
                        <th className="py-2.5 px-3">{t.transparency.colStatus}</th>
                        <th className="py-2.5 px-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {donations.map((d) => (
                        <tr key={d.id}>
                          <td className="py-3 px-3 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                            {d.transactionId}
                            <span className="block text-[11px] text-slate-400">
                              {d.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono-tabular text-xs text-slate-700 dark:text-slate-200">
                            {d.cpfMasked}
                          </td>
                          <td className="py-3 px-3 font-mono-tabular font-semibold text-right text-slate-900 dark:text-white">
                            {formatBrlFromCents(d.amountCents, language)}
                          </td>
                          <td className="py-3 px-3 text-xs font-medium">
                            {d.paymentStatus === 'succeeded' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.admin.donations.confirmedTag}
                              </span>
                            ) : (
                              <span className="text-amber-700 dark:text-amber-400">
                                {d.paymentStatus}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            {d.paymentStatus === 'pending' && d.paymentMethod === 'static_pix' && (
                              <button
                                type="button"
                                disabled={confirmingId === d.id}
                                onClick={() => handleConfirmPix(d)}
                                className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap"
                              >
                                {confirmingId === d.id
                                  ? t.admin.donations.confirming
                                  : t.admin.donations.confirmPix}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.admin.projects.title}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {projects.length === 0 && (
                    <button
                      type="button"
                      onClick={handleSeedInitialProjects}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {t.admin.projects.seedDefaultsButton}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        title: '',
                        description: '',
                        objective: '',
                        category: 'esporte_inclusivo',
                        schedule: '',
                        status: 'published',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{t.admin.projects.newButton}</span>
                  </button>
                </div>
              </div>

              {editingProject && (
                <form
                  onSubmit={handleSaveProject}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.projects.titleField}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        value={editingProject.title || ''}
                        onChange={(e) =>
                          setEditingProject((p) => ({ ...p, title: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.projects.categoryField}
                      </label>
                      <select
                        value={editingProject.category || 'esporte_inclusivo'}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            category: e.target.value as ProjectCategory,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      >
                        {Object.entries(t.projects.categories).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {t.admin.projects.objectiveField}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={4}
                      maxLength={600}
                      value={editingProject.objective || ''}
                      onChange={(e) =>
                        setEditingProject((p) => ({ ...p, objective: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {t.admin.projects.descriptionField}
                    </label>
                    <textarea
                      rows={3}
                      required
                      minLength={10}
                      maxLength={2000}
                      value={editingProject.description || ''}
                      onChange={(e) =>
                        setEditingProject((p) => ({ ...p, description: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.projects.scheduleField}
                      </label>
                      <input
                        type="text"
                        maxLength={200}
                        value={editingProject.schedule || ''}
                        onChange={(e) =>
                          setEditingProject((p) => ({ ...p, schedule: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.projects.statusField}
                      </label>
                      <select
                        value={editingProject.status || 'published'}
                        onChange={(e) =>
                          setEditingProject((p) => ({
                            ...p,
                            status: e.target.value as 'published' | 'draft',
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      >
                        <option value="published">{t.admin.projects.published}</option>
                        <option value="draft">{t.admin.projects.draft}</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                    >
                      {t.admin.projects.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    >
                      {t.admin.projects.cancel}
                    </button>
                  </div>
                </form>
              )}

              {projects.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.admin.projects.empty}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {proj.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.projects.categories[proj.category]} ·{' '}
                          {proj.status === 'published'
                            ? t.admin.projects.published
                            : t.admin.projects.draft}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) return;
                            await saveProjectAdmin(
                              {
                                ...proj,
                                status: proj.status === 'published' ? 'draft' : 'published',
                              },
                              user.uid,
                            );
                            await loadDashboardData();
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                        >
                          {t.admin.projects.publishToggle}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProject(proj)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                        >
                          {t.admin.projects.edit}
                        </button>
                        {confirmDeleteKey === `proj:${proj.id}` ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteProjectAdmin(proj.id);
                                setConfirmDeleteKey(null);
                                await loadDashboardData();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                            >
                              {language === 'en' ? 'Confirm' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                            >
                              {t.admin.projects.cancel}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(`proj:${proj.id}`)}
                            aria-label={`${t.admin.projects.delete} ${proj.title}`}
                            className="p-1.5 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'publications' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.admin.publications.title}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingPub({
                      title: '',
                      content: '',
                      category: 'comunicado',
                      published: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.admin.publications.newButton}</span>
                </button>
              </div>

              {editingPub && (
                <form
                  onSubmit={handleSavePublication}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.publications.titleField}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={160}
                        value={editingPub.title || ''}
                        onChange={(e) =>
                          setEditingPub((p) => ({ ...p, title: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        {t.admin.publications.categoryField}
                      </label>
                      <select
                        value={editingPub.category || 'comunicado'}
                        onChange={(e) =>
                          setEditingPub((p) => ({
                            ...p,
                            category: e.target.value as PublicationItem['category'],
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                      >
                        {Object.entries(t.admin.publications.categories).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {t.admin.publications.contentField}
                    </label>
                    <textarea
                      rows={4}
                      required
                      minLength={10}
                      maxLength={5000}
                      value={editingPub.content || ''}
                      onChange={(e) =>
                        setEditingPub((p) => ({ ...p, content: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPub.published)}
                      onChange={(e) =>
                        setEditingPub((p) => ({ ...p, published: e.target.checked }))
                      }
                    />
                    <span>{t.admin.publications.publishedField}</span>
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                    >
                      {t.admin.publications.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPub(null)}
                      className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    >
                      {t.admin.publications.cancel}
                    </button>
                  </div>
                </form>
              )}

              {publications.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.admin.publications.empty}
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {publications.map((pub) => (
                    <div
                      key={pub.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {pub.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.admin.publications.categories[pub.category]} ·{' '}
                          {pub.published ? t.admin.projects.published : t.admin.projects.draft}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPub(pub)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                        >
                          {t.admin.publications.edit}
                        </button>
                        {confirmDeleteKey === `pub:${pub.id}` ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await deletePublicationAdmin(pub.id);
                                setConfirmDeleteKey(null);
                                await loadDashboardData();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                            >
                              {language === 'en' ? 'Confirm' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                            >
                              {t.admin.publications.cancel}
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(`pub:${pub.id}`)}
                            aria-label={`${t.admin.publications.delete} ${pub.title}`}
                            className="p-1.5 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'team' && isBootstrapped && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.admin.team.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {t.admin.team.subtitle}
                </p>
              </div>

              {teamUsers.length === 0 && teamAdmins.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.admin.team.empty}</p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {teamUsers.map((member) => {
                    const adminEntry = teamAdmins.find((a) => a.uid === member.id);
                    const isMemberAdmin = Boolean(adminEntry?.active);
                    return (
                      <div
                        key={member.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            {member.name}
                          </p>
                          <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                            {member.email} ·{' '}
                            {isMemberAdmin ? t.admin.team.activeAdmin : t.admin.team.memberRole}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await setAdminMemberStatusAdmin({
                              uid: member.id,
                              email: member.email,
                              active: !isMemberAdmin,
                            });
                            await loadDashboardData(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                            isMemberAdmin
                              ? 'border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              : 'bg-blue-700 hover:bg-blue-800 text-white'
                          }`}
                        >
                          {isMemberAdmin ? t.admin.team.revokeAdmin : t.admin.team.grantAdmin}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setActionError('');
                  try {
                    await setAdminMemberStatusAdmin({
                      uid: manualAdminUid.trim(),
                      email: manualAdminEmail.trim(),
                      active: true,
                    });
                    setManualAdminUid('');
                    setManualAdminEmail('');
                    await loadDashboardData(true);
                  } catch (err) {
                    setActionError(err instanceof Error ? err.message : 'Failed to authorize member');
                  }
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {t.admin.team.addTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder={t.admin.team.uidField}
                    value={manualAdminUid}
                    onChange={(e) => setManualAdminUid(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-tabular"
                  />
                  <input
                    type="email"
                    required
                    placeholder={t.admin.team.emailField}
                    value={manualAdminEmail}
                    onChange={(e) => setManualAdminEmail(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                >
                  {t.admin.team.addButton}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t.admin.settings.title}
              </h2>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSettingsSaved(false);
                  await saveInstitutionalSettingsAdmin(destinationNotes);
                  setSettingsSaved(true);
                }}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="settings-destination"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.admin.settings.destinationLabel}
                  </label>
                  <textarea
                    id="settings-destination"
                    rows={4}
                    maxLength={1000}
                    value={destinationNotes}
                    onChange={(e) => setDestinationNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
                >
                  {t.admin.settings.saveButton}
                </button>
                {settingsSaved && (
                  <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
                    {t.admin.settings.savedMessage}
                  </p>
                )}
              </form>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  {t.admin.settings.authInfoTitle}
                </p>
                <p className="font-mono-tabular mt-1">{user.email}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
