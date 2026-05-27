import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useDrivers } from '@/hooks/useDrivers';
import { useTeams } from '@/hooks/useTeams';
import { useLanguage } from '@/contexts/LanguageContext';

export default function DriverTransferPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { activeChampionship, canEdit, isLoading: authLoading } = useChampionshipAuth();
  const { drivers, isLoading: driversLoading, updateDriver } = useDrivers(activeChampionship?.id);
  const { teams, isLoading: teamsLoading } = useTeams(activeChampionship?.id);
  const isLoading = authLoading || driversLoading || teamsLoading;
  const driver = drivers.find(d => d.id === id);
  const currentTeam = teams.find(t => t.id === driver?.team_id);
  const [newTeamId, setNewTeamId] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!canEdit) {
      toast.error(t('driverTransfer.noPermission'));
      navigate('/app/drivers');
    }
  }, [canEdit, isLoading, navigate, t]);

  const driversPerTeam = useMemo(() => {
    const counts: Record<string, number> = {};
    drivers.forEach((d) => {
      if (d.team_id) {
        counts[d.team_id] = (counts[d.team_id] || 0) + 1;
      }
    });
    return counts;
  }, [drivers]);

  const availableTeams = teams.filter(t => t.id !== driver?.team_id);
  const handleTransfer = async () => {
    if (!driver || !newTeamId) {
      toast.error(t('driverTransfer.selectTeamRequired'));
      return;
    }
    if (driversPerTeam[newTeamId] >= 2) {
      toast.error(t('driverTransfer.newTeamIsFull'));
      return;
    }

    setIsSaving(true);
    try {
      await updateDriver.mutateAsync({
        id: driver.id,
        team_id: newTeamId,
      });
      toast.success(t('driverTransfer.transferred'));
      navigate('/app/drivers');
    } catch (error) {
      toast.error(t('driverTransfer.errorTransferring'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={t('driverTransfer.title')} />
        <div className="p-4 w-full">
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (!driver) {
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
        title={t('driverTransfer.title')}
      />

      <div className="flex-1 p-4 w-full">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground mb-1">{t('driverTransfer.currentTeam')}</p>
              <div className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: currentTeam?.color || '#666' }}
                />
                <span className="font-medium">
                  {currentTeam?.name || t('driverTransfer.noTeam')}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('driverTransfer.newTeam')} *</Label>
              <Select value={newTeamId} onValueChange={setNewTeamId}>
                <SelectTrigger>
                  <SelectValue placeholder={t('driverTransfer.selectNewTeam')} />
                </SelectTrigger>
                <SelectContent>
                  {availableTeams.map((team) => (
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
            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => navigate(-1)} 
                className="flex-1"
              >
                {t('common.cancel')}
              </Button>
              <Button 
                onClick={handleTransfer} 
                className="flex-1" 
                disabled={isSaving || !newTeamId}
              >
                {isSaving ? t('driverTransfer.transferring') : t('driverTransfer.confirmTransfer')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
