import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { t } = useLanguage();
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
      const redirectUrl = `${baseUrl}/reset-password`;
      
      console.log('=== DEBUG FORGOT PASSWORD ===');
      console.log('Email:', email);
      console.log('Base URL:', baseUrl);
      console.log('Redirect URL:', redirectUrl);
      console.log('Window origin:', window.location.origin);
      
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        console.error('Erro ao enviar email:', error);
        toast.error(`${t('forgotPassword.errorSending')}: ${error.message}`);
        return;
      }

      console.log('Email enviado com sucesso!');
      console.log('Data:', data);
      setEmailSent(true);
      toast.success(t('forgotPassword.emailSentSuccess'));
    } catch (error: any) {
      console.error('Exceção ao enviar email:', error);
      toast.error(`${t('forgotPassword.errorSending')}: ${error.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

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
            <CardTitle className="text-2xl font-bold">{t('forgotPassword.title')}</CardTitle>
            <CardDescription>
              {emailSent 
                ? t('forgotPassword.emailSent')
                : t('forgotPassword.enterEmail')
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emailSent ? (
              <div className="space-y-4">
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground">
                      {t('forgotPassword.sentTo')}
                    </p>
                    <p className="font-medium">{email}</p>
                    <p className="text-xs text-muted-foreground pt-2">
                      {t('forgotPassword.checkInbox')}
                    </p>
                  </div>
                </div>                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setEmailSent(false)}
                >
                  {t('forgotPassword.sendAgain')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">{t('forgotPassword.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <Button type="submit" className="w-full h-12 text-base" disabled={loading}>
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    t('forgotPassword.sendLink')
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
        <div className="flex items-center justify-center">
          <Link 
            to="/login" 
            className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('forgotPassword.backToLogin')}
          </Link>
        </div>
      </div>
    </div>
  );
}
