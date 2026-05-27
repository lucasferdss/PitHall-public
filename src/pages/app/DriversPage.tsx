import { useState, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useDrivers } from '@/hooks/useDrivers';
import { useTeams } from '@/hooks/useTeams';
import { useRaceResults } from '@/hooks/useRaceResults';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Pencil, ArrowRightLeft, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { DriverWithTeam, Team } from '@/types/database';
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
import { useLanguage } from '@/contexts/LanguageContext';

export default function DriversPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { 
    activeChampionship, 
    hasActiveChampionship, 
    canEdit, 
    isLoading: authLoading,
    hasRequiredRole,
  } = useChampionshipAuth();
  
  const { drivers, isLoading: driversLoading, deleteDriver } = useDrivers(activeChampionship?.id);
  const { teams } = useTeams(activeChampionship?.id);
  const { results } = useRaceResults(activeChampionship?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTeamId, setFilterTeamId] = useState<string>('all');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<DriverWithTeam | null>(null);

  if (authLoading) {
    return (
      <div className="flex flex-col min-h-full pb-20">
        <AppHeader title={t('drivers.title')} />
        <div className="flex-1 p-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!hasActiveChampionship) {
    return <Navigate to="/app" replace />;
  }

  if (!hasRequiredRole('editor')) {
    toast.error(t('toast.noPermission'));
    return <Navigate to="/app" replace />;
  }

  const driverHasResults = (driverId: string) => {
    return results.some((r) => r.driver_id === driverId);
  };

  const filteredDrivers = drivers.filter((driver) => {
    const matchesSearch = 
      driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.number.toString().includes(searchTerm);
    const matchesTeam = filterTeamId === 'all' || driver.team_id === filterTeamId;
    return matchesSearch && matchesTeam;
  });

  const openDeleteDialog = (driver: DriverWithTeam) => {
    setDriverToDelete(driver);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!driverToDelete) return;

    if (driverHasResults(driverToDelete.id)) {
      toast.error(t('drivers.hasResults'));
      setDeleteOpen(false);
      return;
    }

    try {
      await deleteDriver.mutateAsync(driverToDelete.id);
      toast.success(t('drivers.driverRemoved'));
      setDeleteOpen(false);
      setDriverToDelete(null);
    } catch (error) {
      toast.error(t('toast.errorRemovingDriver'));
    }
  };

  const getTeamById = (teamId: string | null): Team | undefined => {
    return teams.find((t) => t.id === teamId);
  };

  return (
    <div className="flex flex-col min-h-full pb-20">
      <AppHeader 
        title={t('drivers.title')}
        subtitle={activeChampionship?.title}
        badge={`${activeChampionship?.series} ${activeChampionship?.season_year || ''}`}
      />
      <div className="flex-1 p-4 space-y-4">
        <div className="flex flex-col gap-3">
          {canEdit && (
            <Button onClick={() => navigate('/app/drivers/new')} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              {t('drivers.newDriver')}
            </Button>
          )}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterTeamId} onValueChange={setFilterTeamId}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder={t('drivers.team')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('common.all')}</SelectItem>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: team.color || '#666' }}
                      />
                      {team.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {driversLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : filteredDrivers.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="font-semibold text-lg mb-2">{t('drivers.noDrivers')}</h3>
            <p className="text-muted-foreground text-sm">
              {drivers.length === 0
                ? t('drivers.addFirstDriver')
                : t('drivers.adjustFilters')}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredDrivers.map((driver) => {
              const team = getTeamById(driver.team_id);
              return (
                <Card key={driver.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-white text-lg"
                          style={{ backgroundColor: team?.color || '#333' }}
                        >
                          {driver.number}
                        </div>
                        <div>
                          <p className="font-semibold">{driver.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {team && (
                              <Badge 
                                variant="outline" 
                                className="text-xs"
                                style={{ borderColor: team.color || undefined }}
                              >
                                {team.name}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>                      
                      {canEdit && (
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => navigate(`/app/drivers/${driver.id}/edit`)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => navigate(`/app/drivers/${driver.id}/transfer`)}
                          >
                            <ArrowRightLeft className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => openDeleteDialog(driver)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('drivers.deleteDriver')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('drivers.confirmDelete', { name: driverToDelete?.name || '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {driverToDelete && driverHasResults(driverToDelete.id) && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-destructive">
                {t('drivers.hasResults')}
              </p>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={driverToDelete ? driverHasResults(driverToDelete.id) : false}
            >
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
