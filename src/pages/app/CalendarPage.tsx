import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useRaces } from '@/hooks/useRaces';
import { Race } from '@/types/database';
import { Plus, Flag, Trash2, MapPin, Calendar, Pencil, Trophy, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR, enUS, es } from 'date-fns/locale';
import { useLanguage } from '@/contexts/LanguageContext';

const formatRaceDate = (dateString: string, locale: any) => {
  const dateOnly = dateString.split('T')[0];
  const [year, month, day] = dateOnly.split('-');
  const localDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  return format(localDate, "dd MMM yyyy", { locale });
};
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function CalendarPage() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { activeChampionship, canEdit, isLoading: authLoading } = useChampionshipAuth();
  const { races, isLoading: racesLoading, deleteRace } = useRaces(activeChampionship?.id);
  const isLoading = authLoading || racesLoading;
  const [deleteConfirm, setDeleteConfirm] = useState<Race | null>(null);
  const dateLocale = language === 'pt-BR' ? ptBR : language === 'es' ? es : enUS;
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return <Badge variant="default">{t('common.owner')}</Badge>;
      case 'editor':
        return <Badge variant="secondary">{t('common.editor')}</Badge>;
      default:
        return <Badge variant="outline">{t('common.spectator')}</Badge>;
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteRace.mutateAsync(deleteConfirm.id);
      toast.success(t('calendar.gpRemoved'));
      setDeleteConfirm(null);
    } catch (error) {
      toast.error(t('toast.errorRemovingGP'));
    }
  };

  if (isLoading) {
    return (
      <div>
        <AppHeader title={t('calendar.title')} />
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <AppHeader 
        title={t('calendar.title')} 
        subtitle={activeChampionship?.title}
      />
      
      <div className="p-4 space-y-4 pb-24">
        {activeChampionship && (
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-foreground">
                {activeChampionship.title}
              </h2>
              {getRoleBadge(activeChampionship.role)}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline" className="text-xs">
                {activeChampionship.series}
              </Badge>
              {activeChampionship.season_year && (
                <span>{activeChampionship.season_year}</span>
              )}
            </div>
          </div>
        )}
        {canEdit && (
          <Button onClick={() => navigate('/app/races/new')} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            {t('calendar.newRace')}
          </Button>
        )}
        {races.length === 0 ? (
          <div className="text-center py-12">
            <Flag className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">{t('calendar.noRaces')}</p>
            {canEdit && (
              <p className="text-sm text-muted-foreground mt-1">
                {t('calendar.clickNewRace')}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {races.map((race) => {
              const isFinished = race.status === 'finished';    
              return (
                <Card 
                  key={race.id}
                  className={isFinished ? 'border-primary/30 bg-primary/5' : ''}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                          isFinished 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-primary/10 text-primary'
                        }`}>
                          R{race.round}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{race.name}</p>
                            {isFinished && (
                              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                            {race.circuit && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {race.circuit}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatRaceDate(race.race_date, dateLocale)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant={isFinished ? 'default' : 'outline'}>
                              {isFinished ? t('calendar.finished') : t('calendar.scheduled')}
                            </Badge>
                            {race.has_sprint && (
                              <Badge variant={race.has_sprint_completed ? 'default' : 'outline'}>
                                {t('calendar.sprint')}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button 
                          variant={isFinished ? "outline" : "ghost"}
                          size="icon"
                          onClick={() => navigate(`/app/races/${race.id}/results`)}
                          title={isFinished ? "Ver resultados" : "Resultados"}
                        >
                          <Trophy className="w-4 h-4" />
                        </Button>
                        
                        {canEdit && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => navigate(`/app/races/${race.id}/edit`)}
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => setDeleteConfirm(race)}
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('calendar.removeRace')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('calendar.removeRaceDesc', { name: deleteConfirm?.name || '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t('calendar.remove')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
