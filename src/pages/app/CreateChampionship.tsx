import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useChampionships } from '@/hooks/useChampionships';
import { useActiveChampionship } from '@/hooks/useActiveChampionship';
import { useRealSeasons, useRealTeams } from '@/hooks/useRealSeasons';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Car, AlertCircle } from 'lucide-react';
import { Series } from '@/types/database';
import { useLanguage } from '@/contexts/LanguageContext';

export default function CreateChampionship() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { createChampionship } = useChampionships();
  const { setActiveChampionship } = useActiveChampionship();
  const [title, setTitle] = useState('');
  const [series, setSeries] = useState<Series>('F1');
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>('');
  const { seasons, seasonsLoading } = useRealSeasons(series);
  const { teams: previewTeams, teamsLoading } = useRealTeams(selectedSeasonId || undefined);
  useEffect(() => {
    if (seasons.length > 0) {
      setSelectedSeasonId(seasons[0].id);
    } else {
      setSelectedSeasonId('');
    }
  }, [seasons]);

  const selectedSeason = seasons.find(s => s.id === selectedSeasonId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error(t('createChampionship.enterSeasonName'));
      return;
    }

    if (!selectedSeasonId) {
      toast.error(t('createChampionship.selectRealSeason'));
      return;
    }

    try {
      const result = await createChampionship.mutateAsync({
        title: title.trim(),
        series,
        season_year: selectedSeason?.year || null,
        real_season_id: selectedSeasonId,
        status: 'active',
        start_date: null,
        end_date: null,
      });

      await setActiveChampionship(result);

      toast.success(t('createChampionship.seasonCreated'));
      navigate('/app');
    } catch (error) {
      toast.error(t('createChampionship.errorCreating'));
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
            <h1 className="text-xl font-bold">{t('createChampionship.title')}</h1>
          </div>
        </div>
      </header>
      <div className="p-4 space-y-4">
        <Card>
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">{t('createChampionship.seasonName')} *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('createChampionship.seasonNamePlaceholder')}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>{t('createChampionship.category')} *</Label>
                <Select value={series} onValueChange={(v) => setSeries(v as Series)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('createChampionship.selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="F1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-primary">F1</span>
                        <span className="text-muted-foreground">Formula 1</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="F2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-secondary-foreground">F2</span>
                        <span className="text-muted-foreground">Formula 2</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('createChampionship.realSeason')} *</Label>
                {seasonsLoading ? (
                  <div className="flex items-center gap-2 p-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-muted-foreground text-sm">{t('createChampionship.loadingSeasons')}</span>
                  </div>
                      ) : seasons.length === 0 ? (
                        <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg">
                          <AlertCircle className="w-4 h-4 text-destructive" />
                          <span className="text-sm">{t('createChampionship.noSeasons', { series })}</span>
                        </div>
                      ) : (
                  <Select value={selectedSeasonId} onValueChange={setSelectedSeasonId}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('createChampionship.selectSeason')} />
                    </SelectTrigger>
                    <SelectContent>
                      {seasons.map((season) => (
                        <SelectItem key={season.id} value={season.id}>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{season.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={createChampionship.isPending || !selectedSeasonId}
              >
                {createChampionship.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  t('createChampionship.createSeason')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        {selectedSeasonId && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{t('createChampionship.gridPreview')}</h3>
                {teamsLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Badge variant="outline">{previewTeams.length} {t('createChampionship.teams')}</Badge>
                )}
              </div>
              {teamsLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-8 bg-muted animate-pulse rounded" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {previewTeams.map((team) => (
                    <div 
                      key={team.id} 
                      className="flex items-center gap-2 p-2 rounded-lg bg-muted/50"
                    >
                      <div 
                        className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: team.color || '#888' }}
                      >
                        <Car className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-sm truncate">{team.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
