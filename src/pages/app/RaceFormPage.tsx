import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useRaces } from '@/hooks/useRaces';
import { useLanguage } from '@/contexts/LanguageContext';

export default function RaceFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const { t } = useLanguage();
  const { activeChampionship, canEdit, isLoading: authLoading } = useChampionshipAuth();
  const { races, isLoading: racesLoading, createRace, updateRace } = useRaces(activeChampionship?.id);
  const isLoading = authLoading || racesLoading;
  const race = isEditing ? races.find(r => r.id === id) : null;
  const existingRounds = races.map(r => r.round).filter(r => !isEditing || r !== race?.round);
  const [name, setName] = useState('');
  const [circuit, setCircuit] = useState('');
  const [raceDate, setRaceDate] = useState('');
  const [round, setRound] = useState<number | ''>('');
  const [hasSprint, setHasSprint] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!canEdit) {
      toast.error(t('raceForm.noPermission'));
      navigate('/app/calendar');
    }
  }, [canEdit, isLoading, navigate, t]);

  useEffect(() => {
    if (isEditing && race) {
      setName(race.name);
      setCircuit(race.circuit || '');
      const dateOnly = race.race_date.split('T')[0];
      setRaceDate(dateOnly);
      setRound(race.round);
      setHasSprint(race.has_sprint);
    } else if (!isEditing && !isLoading) {
      const maxRound = races.length > 0 ? Math.max(...races.map(r => r.round)) : 0;
      setRound(maxRound + 1);
    }
  }, [race, races, isEditing, isLoading]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error(t('raceForm.enterGPName'));
      return;
    }
    if (!raceDate) {
      toast.error(t('raceForm.selectRaceDate'));
      return;
    }
    if (!round) {
      toast.error(t('raceForm.enterRound'));
      return;
    }

    if (existingRounds.includes(Number(round))) {
      toast.error(t('raceForm.roundExists'));
      return;
    }

    if (!activeChampionship) return;

    setIsSaving(true);
    try {
      const raceDateFormatted = raceDate.includes('T') 
        ? raceDate 
        : `${raceDate}T12:00:00`;
      
      const raceData = {
        championship_id: activeChampionship.id,
        round: Number(round),
        name: name.trim(),
        circuit: circuit.trim() || null,
        race_date: raceDateFormatted,
        quali_date: null,
        sprint_date: null,
        has_sprint: hasSprint,
        status: race?.status || 'scheduled',
        fastest_lap_driver_id: race?.fastest_lap_driver_id || null,
      };

      if (isEditing && race) {
        await updateRace.mutateAsync({ id: race.id, ...raceData });
        toast.success(t('raceForm.gpUpdated'));
      } else {
        await createRace.mutateAsync(raceData);
        toast.success(t('raceForm.gpCreated'));
      }
      navigate('/app/calendar');
    } catch (error: any) {
      if (error?.message?.includes('unique')) {
        toast.error(t('raceForm.roundExists'));
      } else {
        toast.error(t('raceForm.errorSaving'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={isEditing ? t('raceForm.editTitle') : t('raceForm.title')} />
        <div className="p-4 w-full">
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (isEditing && !race) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={t('raceForm.notFound')} />
        <div className="p-4 text-center">
          <p className="text-muted-foreground">{t('raceForm.notFoundDesc')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-20">
      <PageHeader 
        title={isEditing ? t('raceForm.editTitle') : t('raceForm.title')}
      />
      <div className="flex-1 p-4 w-full">
        <Card className="overflow-visible">
          <CardContent className="pt-6 space-y-4 overflow-visible">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>{t('raceForm.round')}</Label>
                <Input
                  type="number"
                  min={1}
                  value={round}
                  onChange={(e) => setRound(e.target.value ? Number(e.target.value) : '')}
                />
              </div>
              <div className="space-y-2 col-span-3">
                <Label>{t('raceForm.gpName')} *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('raceForm.gpNamePlaceholder')}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('raceForm.circuit')}</Label>
              <Input
                value={circuit}
                onChange={(e) => setCircuit(e.target.value)}
                placeholder={t('raceForm.circuitPlaceholder')}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('raceForm.raceDate')} *</Label>
              <Input
                type="date"
                value={raceDate}
                onChange={(e) => setRaceDate(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <Label htmlFor="sprint">{t('raceForm.sprintRace')}</Label>
              <Switch
                id="sprint"
                checked={hasSprint}
                onCheckedChange={setHasSprint}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => navigate(-1)} 
                className="flex-1"
              >
                {t('common.cancel')}
              </Button>
              <Button 
                onClick={handleSubmit} 
                className="flex-1" 
                disabled={isSaving}
              >
                {isSaving ? t('common.saving') : isEditing ? t('common.save') : t('raceForm.createGP')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
