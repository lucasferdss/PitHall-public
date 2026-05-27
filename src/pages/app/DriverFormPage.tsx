import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useDrivers } from '@/hooks/useDrivers';
import { useTeams } from '@/hooks/useTeams';
import { useLanguage } from '@/contexts/LanguageContext';

export default function DriverFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const isEditing = !!id;
  const { activeChampionship, canEdit, isLoading: authLoading } = useChampionshipAuth();
  const { drivers, isLoading: driversLoading, createDriver, updateDriver } = useDrivers(activeChampionship?.id);
  const { teams, isLoading: teamsLoading } = useTeams(activeChampionship?.id);
  const isLoading = authLoading || driversLoading || teamsLoading;
  const driver = isEditing ? drivers.find(d => d.id === id) : null;
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [teamId, setTeamId] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const driversPerTeam = useMemo(() => {
    const counts: Record<string, number> = {};
    drivers.forEach((d) => {
      if (d.team_id) {
        counts[d.team_id] = (counts[d.team_id] || 0) + 1;
      }
    });
    return counts;
  }, [drivers]);

  useEffect(() => {
    if (isLoading) return;
    if (!canEdit) {
      toast.error(t('toast.noPermission'));
      navigate('/app/drivers');
    }
  }, [canEdit, isLoading, navigate, t]);

  useEffect(() => {
    if (isEditing && driver) {
      setName(driver.name);
      setNumber(driver.number.toString());
      setTeamId(driver.team_id || '');
    }
  }, [driver, isEditing]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error(t('driverForm.enterName'));
      return;
    }
    if (!number || isNaN(parseInt(number))) {
      toast.error(t('driverForm.enterValidNumber'));
      return;
    }
    if (!isEditing && !teamId) {
      toast.error(t('driverForm.selectTeamRequired'));
      return;
    }

    if (!isEditing && driversPerTeam[teamId] >= 2) {
      toast.error(t('driverForm.teamIsFull'));
      return;
    }

    if (!activeChampionship) return;

    setIsSaving(true);
    try {
      if (isEditing && driver) {
        await updateDriver.mutateAsync({
          id: driver.id,
          name: name.trim(),
          number: parseInt(number),
        });
        toast.success(t('driverForm.driverUpdated'));
      } else {
        await createDriver.mutateAsync({
          championship_id: activeChampionship.id,
          name: name.trim(),
          number: parseInt(number),
          team_id: teamId,
          photo_url: null,
        });
        toast.success(t('driverForm.driverCreated'));
      }
      navigate('/app/drivers');
    } catch (error: any) {
      if (error?.message?.includes('unique') || error?.code === '23505') {
        toast.error(t('driverForm.duplicateNumber'));
      } else {
        toast.error(t('driverForm.errorSaving'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={isEditing ? t('driverForm.editTitle') : t('driverForm.title')} />
        <div className="p-4 w-full">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (isEditing && !driver) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={t('driverForm.notFound')} />
        <div className="p-4 text-center">
          <p className="text-muted-foreground">{t('driverForm.notFoundDesc')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-20">
      <PageHeader 
        title={isEditing ? t('driverForm.editTitle') : t('driverForm.title')}
      />

      <div className="flex-1 p-4 w-full">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <Label>{t('driverForm.name')} *</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('driverForm.namePlaceholder')}
                />
              </div>
              <div className="space-y-2">
                <Label>{t('driverForm.number')} *</Label>
                <Input
                  type="number"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  min={1}
                  max={99}
                />
              </div>
            </div>
            {!isEditing && (
              <div className="space-y-2">
                <Label>{t('drivers.team')} *</Label>
                <Select value={teamId} onValueChange={setTeamId}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('driverForm.selectTeam')} />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: team.color || '#666' }}
                          />
                          {team.name}
                          {driversPerTeam[team.id] >= 2 && (
                            <span className="text-xs text-muted-foreground">{t('driverForm.teamFull')}</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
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
                {isSaving ? t('driverForm.saving') : isEditing ? t('common.save') : t('driverForm.createDriver')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
