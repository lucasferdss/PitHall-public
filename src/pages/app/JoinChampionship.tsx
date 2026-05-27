import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSession } from '@/hooks/useSession';
import { useActiveChampionship } from '@/hooks/useActiveChampionship';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Hash } from 'lucide-react';
import { Championship, Series } from '@/types/database';
import { useLanguage } from '@/contexts/LanguageContext';

export default function JoinChampionship() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();
  const { user } = useSession();
  const { setActiveChampionship } = useActiveChampionship();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [loading, setLoading] = useState(false);
  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error(t('joinChampionship.enterCode'));
      return;
    }

    if (!user?.id) {
      toast.error(t('joinChampionship.mustBeLoggedIn'));
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .rpc('join_championship_by_code', { p_code: code.toUpperCase().trim() });

      if (error) {
        if (error.message.includes('invalid_code')) {
          toast.error(t('joinChampionship.invalidCode'));
        } else {
          throw error;
        }
        return;
      }

      const championshipId = data as string;
      const { data: championship } = await supabase
        .from('championships')
        .select('*')
        .eq('id', championshipId)
        .single();

      if (championship) {
        const champ: Championship = {
          ...championship,
          status: championship.status as 'active' | 'finished',
          series: championship.series as Series,
        };
        await setActiveChampionship(champ);
        toast.success(t('joinChampionship.joined'), {
          description: t('joinChampionship.joinedAsSpectator')
        });
      }

      navigate('/app');
    } catch (error) {
      console.error('Error joining championship:', error);
      toast.error(t('joinChampionship.errorProcessing'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 safe-top">
        <div className="relative flex items-center h-16 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="-ml-2 h-10 w-10"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <h1 className="text-xl font-bold">{t('joinChampionship.title')}</h1>
          </div>
        </div>
      </header>
      <div className="p-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Hash className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-1">
                <CardTitle>{t('joinChampionship.seasonCode')}</CardTitle>
                <CardDescription>
                  {t('joinChampionship.codeDesc')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">{t('joinChampionship.code')}</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder={t('joinChampionship.codePlaceholder')}
                  className="text-center text-lg tracking-widest uppercase font-mono"
                  maxLength={6}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || code.length < 6}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  t('joinChampionship.enter')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
