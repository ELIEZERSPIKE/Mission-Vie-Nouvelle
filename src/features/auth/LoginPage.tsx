import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { resolveHomeRoute } from '../../auth/resolveHomeRoute';
import { ADMIN_CHURCHES_ONLY, ONLINE_PAYMENTS_ENABLED } from '../../config/features';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { AuthToastViewport } from './components/AuthToast';
import { authToast } from './lib/authToast';
import { AUTH_GLOW_BUTTON_CLASS } from './lib/authGlow';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const user = await login(identifier, password);
      authToast.success('Connexion réussie.');

      if (user.must_change_password) {
        navigate('/change-password');
        return;
      }

      // Lancement : l'admin arrive directement sur la gestion des églises
      if (ADMIN_CHURCHES_ONLY && user.permissions.includes('church.manage')) {
        navigate('/admin/churches');
        return;
      }

      navigate(resolveHomeRoute(user.roles));
    } catch (err: any) {
      authToast.error(err.response?.data?.message ?? 'Une erreur est survenue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh bg-background px-4 py-8 text-foreground sm:px-8 sm:py-16">
      <AuthToastViewport />
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 border-t border-border/40 pt-6 sm:pt-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16 md:pt-12">
        <header className="mx-auto w-full max-w-xl md:mx-0 md:max-w-md">
          <p className="mb-3 text-sm font-medium tracking-wide text-primary sm:mb-5">Institut Biblique Vie Nouvelle</p>
          <h1 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl lg:text-5xl">
            Content de vous revoir
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground sm:mt-5 sm:text-base sm:leading-7">
            Connectez-vous pour retrouver vos cours, vos ressources et le suivi de votre parcours.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl md:mx-0 md:justify-self-end" noValidate>
          <div className="space-y-2">
            <Label htmlFor="identifier">Email ou téléphone</Label>
            <Input
              id="identifier"
              value={identifier}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setIdentifier(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              autoFocus
              required
              className="h-11 text-base sm:text-sm"
            />
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <Label htmlFor="password">Mot de passe</Label>
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoCapitalize="none"
                required
                className="h-11 pr-12 text-base sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className={`mt-8 h-11 w-full px-6 ${AUTH_GLOW_BUTTON_CLASS}`}
          >
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </Button>

          {ONLINE_PAYMENTS_ENABLED && (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Pas encore de compte ?{' '}
              <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
                Créer un compte
              </Link>
            </p>
          )}
        </form>
      </div>
    </main>
  );
}