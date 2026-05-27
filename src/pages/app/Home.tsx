import { Link } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useProfile } from '@/hooks/useProfile';
import { useChampionships } from '@/hooks/useChampionships';
import { useActiveChampionship } from '@/hooks/useActiveChampionship';
import { ActiveChampionshipCard } from '@/components/home/ActiveChampionshipCard';
import { ChampionshipSelector } from '@/components/home/ChampionshipSelector';
import { NoChampionshipCard } from '@/components/home/NoChampionshipCard';
import { Trophy, Plus, Hash } from 'lucide-react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const { t } = useLanguage();
  const { profile, isLoading: profileLoading } = useProfile();
  const { championships, isLoading: champLoading } = useChampionships();
  const { 
    activeChampionship, 
    hasActiveChampionship,
    setActiveChampionship,
    leaveChampionship,
    deleteChampionship,
    isLoading: activeLoading,
  } = useActiveChampionship();

  const handleSelectChampionship = async (champ: typeof championships[0]) => {
    await setActiveChampionship(champ);
    toast.success(t('toast.championshipActivated', { title: champ.title }));
  };

  const isLoading = profileLoading || champLoading || activeLoading;

  return (
    <div className="flex flex-col min-h-full">
      <AppHeader title={t('home.title')} />
      
      <div className="flex-1 px-4 py-5 space-y-6">
        <div className="text-center">
          {profileLoading ? (
            <Skeleton className="h-8 w-40 mx-auto" />
          ) : (
            <h2 className="text-2xl font-bold">
              {t('home.hello')}, {profile?.name?.split(' ')[0] || 'Piloto'}!
            </h2>
          )}
          <p className="text-muted-foreground text-sm mt-1">
            {t('home.manageChampionships')}
          </p>
        </div>
        {activeLoading ? (
          <Skeleton className="h-44 w-full rounded-2xl" />
        ) : hasActiveChampionship && activeChampionship ? (
          <ActiveChampionshipCard
            championship={activeChampionship}
            onLeave={leaveChampionship}
            onDelete={deleteChampionship}
          />
        ) : (
          <NoChampionshipCard />
        )}
        <div className="grid grid-cols-2 gap-3">
          <Link to="/app/championships/new" className="block">
            <Card className="h-full border-dashed border-primary/30 bg-primary/5 active:scale-[0.98] transition-transform">
              <CardContent className="flex flex-col items-center justify-center p-5 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-primary" />
                </div>
                <span className="text-sm font-semibold text-center">{t('home.createChampionship')}</span>
              </CardContent>
            </Card>
          </Link>
          <Link to="/app/join" className="block">
            <Card className="h-full border-dashed border-border active:scale-[0.98] transition-transform">
              <CardContent className="flex flex-col items-center justify-center p-5 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center">
                  <Hash className="w-6 h-6 text-muted-foreground" />
                </div>
                <span className="text-sm font-semibold text-center">{t('home.joinByCode')}</span>
              </CardContent>
            </Card>
          </Link>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            <h3 className="font-semibold">{t('home.myChampionships')}</h3>
          </div>
          <ChampionshipSelector
            championships={championships}
            isLoading={champLoading}
            activeChampionshipId={activeChampionship?.id}
            onSelect={handleSelectChampionship}
          />
        </div>
      </div>
    </div>
  );
}
