import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isValidSession, setIsValidSession] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    console.log('ResetPassword: Iniciando verificação...');
    console.log('URL completa:', window.location.href);
    console.log('Hash:', window.location.hash);    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session);
      
      if (event === 'PASSWORD_RECOVERY') {
        console.log('Modo de recuperação de senha detectado!');
        setIsValidSession(true);
        setIsChecking(false);
      } else if (session && event === 'SIGNED_IN') {
        console.log('Usuário autenticado após recuperação');
        setIsValidSession(true);
        setIsChecking(false);
      }
    });

    const checkSession = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const { data: { session }, error } = await supabase.auth.getSession();
        
        console.log('Sessão atual:', session);
        console.log('Erro na sessão:', error);
        
        if (session) {
          console.log('Sessão válida encontrada!');
          setIsValidSession(true);
          setIsChecking(false);
        } else if (window.location.hash.includes('access_token')) {
          console.log('Token na URL detectado, aguardando processamento...');
          setTimeout(() => {
            if (!isValidSession) {
              console.error('Timeout: sessão não estabelecida');
              toast.error(t('resetPassword.invalidLink'));
              navigate('/forgot-password');
            }
          }, 3000);
        } else {
          console.error('Sem sessão e sem token na URL');
          toast.error(t('resetPassword.requestNewLink'));
          setIsChecking(false);
          setTimeout(() => navigate('/forgot-password'), 2000);
        }
      } catch (err) {
        console.error('Erro ao verificar sessão:', err);
        toast.error(t('resetPassword.errorProcessing'));
        setIsChecking(false);
        setTimeout(() => navigate('/forgot-password'), 2000);
      }
    };

    checkSession();

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate, isValidSession, t]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast.error(t('resetPassword.passwordMinLength'));
      return;
    }

    if (password !== confirmPassword) {
      toast.error(t('resetPassword.passwordsMismatch'));
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        toast.error(t('resetPassword.errorResetting'));
        return;
      }

      toast.success(t('resetPassword.success'));
      
      setTimeout(() => {
        navigate('/app');
      }, 1500);
    } catch (error) {
      toast.error(t('resetPassword.errorResetting'));
    } finally {
      setLoading(false);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex flex-col items-center">
            <img 
              src="/logopithallremovebg.png" 
              alt="PitHall Logo" 
              className="w-[150px] h-auto object-contain"
            />
          </div>
          <Card className="border-0 bg-card/50">
            <CardContent className="py-12 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">{t('resetPassword.verifyingLink')}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!isValidSession) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center">
          <img 
            src="/logopithallremovebg.png" 
            alt="PitHall Logo" 
            className="w-[150px] h-auto object-contain"
          />
        </div>
        <Card className="border-0 bg-card/50">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-bold">{t('resetPassword.title')}</CardTitle>
            <CardDescription>
              {t('resetPassword.enterNewPassword')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">{t('resetPassword.newPassword')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder={t('resetPassword.minCharacters')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium">
                  {t('resetPassword.confirmNewPassword')}
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder={t('resetPassword.typeAgain')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              {password && confirmPassword && password !== confirmPassword && (
                <p className="text-sm text-destructive">{t('resetPassword.passwordsMismatch')}</p>
              )}
              <Button 
                type="submit" 
                className="w-full h-12 text-base" 
                disabled={loading || password !== confirmPassword}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  t('resetPassword.resetPassword')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
