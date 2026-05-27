import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { SessionType } from '@/types/database';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useRaces } from '@/hooks/useRaces';
import { useDrivers } from '@/hooks/useDrivers';
import { useRaceResults } from '@/hooks/useRaceResults';
import { useScoringPresets } from '@/hooks/useScoringPresets';
import { useTeams } from '@/hooks/useTeams';
import { useQueryClient } from '@tanstack/react-query';
import { Trophy, Zap, Timer, Flame, Eye, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/client';
import { useLanguage } from '@/contexts/LanguageContext';

type PositionValue = number | 'DSQ' | 'DT' | null;

interface DriverResult {
  driverId: string;
  position: PositionValue;
}

export default function RaceResultsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { activeChampionship, canEdit, isLoading: authLoading } = useChampionshipAuth();
  const { races, isLoading: racesLoading, updateRace } = useRaces(activeChampionship?.id);
  const { drivers, isLoading: driversLoading } = useDrivers(activeChampionship?.id);
  const { teams, isLoading: teamsLoading } = useTeams(activeChampionship?.id);
  const { results, isLoading: resultsLoading, upsertResults } = useRaceResults(id);
  const { getPointsForPosition, isLoading: presetsLoading } = useScoringPresets(activeChampionship?.id);
  const race = races.find(r => r.id === id);
  const [activeTab, setActiveTab] = useState<SessionType>('race');
  const [racePositions, setRacePositions] = useState<DriverResult[]>([]);
  const [sprintPositions, setSprintPositions] = useState<DriverResult[]>([]);
  const [qualiPositions, setQualiPositions] = useState<DriverResult[]>([]);
  const [fastestLapDriverId, setFastestLapDriverId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isLoading = authLoading || racesLoading || driversLoading || teamsLoading || resultsLoading || presetsLoading;

  useEffect(() => {
    if (race && results.length > 0) {
      const fastestLapResult = results.find(r => r.session_type === 'race' && r.fastest_lap === true);
      
      if (fastestLapResult) {
        if (fastestLapResult.driver_id === null) {
          setFastestLapDriverId(`ghost-${fastestLapResult.id}`);
        } else {
          setFastestLapDriverId(fastestLapResult.driver_id);
        }
      } else {
        setFastestLapDriverId(race.fastest_lap_driver_id || null);
      }
    }
  }, [race, results]);

  useEffect(() => {
    if (!isLoading) {
      const initPositions = (sessionType: SessionType): DriverResult[] => {
        const positions: DriverResult[] = [];
        
        const convertPositionFromDb = (dbPosition: number | null): PositionValue => {
          if (dbPosition === null) return null;
          if (dbPosition === -1) return 'DSQ';
          if (dbPosition === -2) return 'DT';
          return dbPosition;
        };
        
        drivers.forEach(driver => {
          const existing = results.find(
            r => r.driver_id === driver.id && r.session_type === sessionType
          );
          positions.push({
            driverId: driver.id,
            position: convertPositionFromDb(existing?.position ?? null),
          });
        });
        
        results.forEach(result => {
          if (result.session_type === sessionType && result.driver_id === null && result.driver_name) {
            const existsActive = drivers.some(d => d.name === result.driver_name);
            if (!existsActive) {
              positions.push({
                driverId: `ghost-${result.id}`,
                position: convertPositionFromDb(result.position ?? null),
              });
            }
          }
        });
        
        return positions;
      };

      setRacePositions(initPositions('race'));
      setSprintPositions(initPositions('sprint'));
      setQualiPositions(initPositions('quali'));
    }
  }, [drivers, results, isLoading]);

  useEffect(() => {
    if (!isLoading && results.length > 0 && drivers.length > 0 && canEdit) {
      const resultsNeedingUpdate = results.filter(r => 
        r.driver_id !== null && r.team_id === null && r.position !== null
      );

      if (resultsNeedingUpdate.length > 0) {
        console.warn(` ${resultsNeedingUpdate.length} resultados antigos sem team_id detectados`);
        console.warn(' Ao salvar novamente, a equipe ATUAL será registrada');
        console.warn(' Se o piloto mudou de equipe, verifique se está correto!');
      }
    }
  }, [isLoading, results, drivers, canEdit]);

  const getPositionsForTab = (tab: SessionType) => {
    switch (tab) {
      case 'race': return racePositions;
      case 'sprint': return sprintPositions;
      case 'quali': return qualiPositions;
    }
  };

  const setPositionsForTab = (tab: SessionType, positions: DriverResult[]) => {
    switch (tab) {
      case 'race': setRacePositions(positions); break;
      case 'sprint': setSprintPositions(positions); break;
      case 'quali': setQualiPositions(positions); break;
    }
  };

  const handlePositionChange = (driverId: string, position: PositionValue) => {
    const currentPositions = getPositionsForTab(activeTab);
    
    if (position !== null) {
      if (position === 'DSQ' || position === 'DT') {
        const newPositions = currentPositions.map(p =>
          p.driverId === driverId ? { ...p, position } : p
        );
        setPositionsForTab(activeTab, newPositions);
      } else {
        const driverWithPosition = currentPositions.find(
          p => p.position === position && p.driverId !== driverId
        );
        
        const currentDriverPosition = currentPositions.find(p => p.driverId === driverId)?.position;
        const newPositions = currentPositions.map(p => {
          if (p.driverId === driverId) {
            return { ...p, position };
          }
          if (driverWithPosition && p.driverId === driverWithPosition.driverId) {
            return { ...p, position: currentDriverPosition ?? null };
          }
          return p;
        });
        
        setPositionsForTab(activeTab, newPositions);
      }
    } else {
      const newPositions = currentPositions.map(p =>
        p.driverId === driverId ? { ...p, position: null } : p
      );
      setPositionsForTab(activeTab, newPositions);
    }
  };

  const handleSaveSession = async () => {
    if (!race) return;
    
    const positions = getPositionsForTab(activeTab);
    const assignedPositions = positions.filter(p => p.position !== null);
    
    if (assignedPositions.length === 0) {
      toast.error(t('raceResults.assignPosition'));
      return;
    }

    const numericPositions = assignedPositions.filter(p => typeof p.position === 'number').map(p => p.position);
    const positionSet = new Set(numericPositions);
    if (positionSet.size !== numericPositions.length) {
      toast.error(t('raceResults.duplicatePositions'));
      return;
    }

    setIsSaving(true);
    try {
      let fastestLapBonusDriverId: string | null = null;
      if (activeTab === 'race' && fastestLapDriverId) {
        const fastestLapPosition = assignedPositions.find(p => p.driverId === fastestLapDriverId)?.position;
        if (fastestLapPosition && typeof fastestLapPosition === 'number' && fastestLapPosition <= 10) {
          fastestLapBonusDriverId = fastestLapDriverId;
        } else if (fastestLapPosition && typeof fastestLapPosition === 'number') {
          toast.info(t('raceResults.fastestLapOutsideTop10'));
        }
      }

      const activeDriverResults: any[] = [];
      const ghostDriverUpdates: any[] = [];
      
      assignedPositions.forEach(p => {
        let positionForDb: number;
        if (p.position === 'DSQ') {
          positionForDb = -1;
        } else if (p.position === 'DT') {
          positionForDb = -2;
        } else {
          positionForDb = p.position as number;
        }
        
        const points = typeof p.position === 'number' ? getPointsForPosition(activeTab, p.position) : 0;
        const bonusPoint = (activeTab === 'race' && p.driverId === fastestLapBonusDriverId) ? 1 : 0;
        const isGhost = p.driverId.startsWith('ghost-');
        const isFastestLap = (activeTab === 'race' && p.driverId === fastestLapDriverId);
        
        if (isGhost) {
          const ghostResultId = p.driverId.replace('ghost-', '');
          ghostDriverUpdates.push({
            id: ghostResultId,
            position: positionForDb,
            points: points + bonusPoint,
            fastest_lap: isFastestLap,
          });
        } else {
          const driver = drivers.find(d => d.id === p.driverId);
          const teamId = driver?.team_id || null;
          
          activeDriverResults.push({
            race_id: race.id,
            driver_id: p.driverId,
            team_id: teamId,
            driver_name: driver?.name || '',
            driver_number: driver?.number || null,
            driver_country: driver?.country || null,
            session_type: activeTab,
            position: positionForDb,
            points: points + bonusPoint,
            fastest_lap: isFastestLap,
            dnf: false,
          });
        }
      });

      console.log('Saving results:', {
        activeDriverResults: activeDriverResults.length,
        ghostDriverUpdates: ghostDriverUpdates.length,
        fastestLapDriverId,
      });

      if (activeDriverResults.length > 0) {
        console.log('Saving active drivers:', activeDriverResults);
        await upsertResults.mutateAsync(activeDriverResults);
      }
      
      if (ghostDriverUpdates.length > 0) {
        console.log('Updating ghost drivers:', ghostDriverUpdates);
        
        for (const ghostUpdate of ghostDriverUpdates) {
          console.log('Updating ghost:', ghostUpdate);
          const { error } = await supabase
            .from('race_results')
            .update({
              position: ghostUpdate.position,
              points: ghostUpdate.points,
              fastest_lap: ghostUpdate.fastest_lap,
            })
            .eq('id', ghostUpdate.id);
          
          if (error) {
            console.error('Error updating ghost driver:', error);
            throw error;
          }
        }
      }
      
      await queryClient.invalidateQueries({ queryKey: ['race_results', id] });
      await queryClient.invalidateQueries({ queryKey: ['standings'] });
      
      if (activeTab === 'race') {
        const fastestLapDriverIdToSave = fastestLapDriverId?.startsWith('ghost-') 
          ? null 
          : fastestLapDriverId;
          
        await updateRace.mutateAsync({
          id: race.id,
          status: 'finished',
          fastest_lap_driver_id: fastestLapDriverIdToSave,
        });
        
        toast.success(t('raceResults.resultsSaved'));
      } else {
        const sessionName = activeTab === 'sprint' ? t('raceResults.sprint') : t('raceResults.quali');
        toast.success(t('raceResults.sessionSaved', { session: sessionName }));
      }
    } catch (error) {
      console.error('Error saving results:', error);
      toast.error(t('raceResults.errorSaving'));
    } finally {
      setIsSaving(false);
    }
  };

  const allDriversToDisplay = useMemo(() => {
    const driversList = [...drivers];
    
    results.forEach(result => {
      if (result.session_type === activeTab && result.driver_id === null && result.driver_name) {
        const team = result.team_id ? teams.find(t => t.id === result.team_id) : null;
        const ghostDriver = {
          id: `ghost-${result.id}`,
          name: result.driver_name,
          number: result.driver_number || 0,
          country: result.driver_country || null,
          team_id: result.team_id,
          team: team || null,
          championship_id: activeChampionship?.id || '',
          photo_url: null,
          created_at: result.created_at,
          _isDeleted: true,
          _resultPosition: result.position,
          _resultId: result.id
        };
        
        const existsActive = driversList.some(d => d.name === result.driver_name);
        if (!existsActive) {
          driversList.push(ghostDriver as any);
        }
      }
    });
    
    return driversList;
  }, [drivers, results, activeTab, activeChampionship?.id, teams]);

  const sortedDrivers = useMemo(() => {
    const positions = getPositionsForTab(activeTab);
    return [...allDriversToDisplay].sort((a, b) => {
      const posA = positions.find(p => p.driverId === a.id)?.position ?? 999;
      const posB = positions.find(p => p.driverId === b.id)?.position ?? 999;
      const numA = typeof posA === 'number' ? posA : (posA === 'DSQ' ? 998 : posA === 'DT' ? 997 : 999);
      const numB = typeof posB === 'number' ? posB : (posB === 'DSQ' ? 998 : posB === 'DT' ? 997 : 999);
      
      return numA - numB;
    });
  }, [allDriversToDisplay, activeTab, racePositions, sprintPositions, qualiPositions]);

  const getDriverPosition = (driverId: string) => {
    return getPositionsForTab(activeTab).find(p => p.driverId === driverId)?.position ?? null;
  };

  const hasResultsForSession = (sessionType: SessionType) => {
    return results.some(r => r.session_type === sessionType && r.position !== null);
  };

  const tabs = useMemo(() => {
    const tabsArray: { value: SessionType; label: string; icon: React.ReactNode; hasSaved: boolean }[] = [];
    
    if (race?.has_sprint) {
      tabsArray.push({ 
        value: 'sprint', 
        label: t('raceResults.sprint'), 
        icon: <Zap className="w-4 h-4" />,
        hasSaved: hasResultsForSession('sprint')
      });
    }
    
    tabsArray.push({ 
      value: 'quali', 
      label: t('raceResults.quali'), 
      icon: <Timer className="w-4 h-4" />,
      hasSaved: hasResultsForSession('quali')
    });
    
    tabsArray.push({ 
      value: 'race', 
      label: t('raceResults.race'), 
      icon: <Trophy className="w-4 h-4" />,
      hasSaved: hasResultsForSession('race')
    });
    
    return tabsArray;
  }, [race?.has_sprint, results, t]);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={t('raceResults.title')} />
        <div className="p-4 w-full space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!race) {
    return (
      <div className="flex flex-col min-h-full">
        <PageHeader title={t('raceResults.raceNotFound')} />
        <div className="p-4 text-center">
          <p className="text-muted-foreground">{t('raceResults.raceNotFoundDesc')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full pb-20">
      <PageHeader 
        title={`${t('raceResults.title')} - ${race.name}`}
      />
      <div className="flex-1 p-4 w-full"> 
        {!canEdit && (
          <Card className="mb-4 border-muted">
            <CardContent className="p-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Eye className="w-4 h-4" />
              <span>{t('raceResults.viewOnly')}</span>
            </CardContent>
          </Card>
        )}
        {canEdit && results.some(r => r.driver_id !== null && r.team_id === null && r.position !== null) && (
          <Card className="mb-4 border-orange-500/50 bg-orange-500/5">
            <CardContent className="p-3 flex items-start gap-2 text-sm">
              <span className="text-orange-500 mt-0.5">⚠️</span>
              <div>
                <p className="font-medium text-orange-500">{t('raceResults.oldResultsWarning')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('raceResults.oldResultsDesc')}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
        {drivers.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>{t('raceResults.noDrivers')}</p>
              <p className="text-sm mt-1">{t('raceResults.addDriversFirst')}</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-4">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SessionType)}>
                <TabsList className="w-full">
                  {tabs.map(tab => (
                    <TabsTrigger key={tab.value} value={tab.value} className="flex-1 gap-1">
                      {tab.hasSaved && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                      )}
                      {tab.icon}
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {tabs.map(tab => (
                  <TabsContent key={tab.value} value={tab.value} className="mt-4">
                    <div className="space-y-2">
                      {sortedDrivers.map((driver) => {
                        const isDeleted = (driver as any)._isDeleted;
                        const position = getDriverPosition(driver.id);
                        const points = position && typeof position === 'number' ? getPointsForPosition(tab.value, position) : 0;
                        
                        let displayTeam = driver.team;
                        let needsTeamUpdate = false;
                        
                        if (!isDeleted) {
                          const savedResult = results.find(
                            r => r.driver_id === driver.id && r.session_type === tab.value
                          );
                          if (savedResult?.team_id) {
                            const historicalTeam = teams.find(t => t.id === savedResult.team_id);
                            if (historicalTeam) {
                              displayTeam = historicalTeam;
                            }
                          } else if (savedResult && !savedResult.team_id) {
                            needsTeamUpdate = true;
                            displayTeam = driver.team;
                          }
                        }
                        
                        return (
                          <div
                            key={driver.id}
                            className={`flex items-center gap-3 p-3 rounded-lg ${isDeleted ? 'bg-muted/30 opacity-75' : 'bg-muted/50'}`}
                          >
                            <div
                              className="w-8 h-8 rounded flex items-center justify-center text-sm font-bold text-background"
                              style={{ backgroundColor: displayTeam?.color || 'hsl(var(--muted-foreground))' }}
                            >
                              {driver.number || '-'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate flex items-center gap-2">
                                {driver.name}
                                {isDeleted && (
                                  <span className="text-xs text-muted-foreground italic">{t('raceResults.deleted')}</span>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                                {displayTeam?.name || t('raceResults.noTeam')}
                                {needsTeamUpdate && canEdit && (
                                  <span className="text-xs text-orange-500" title="Equipe pode estar desatualizada. Salve novamente para atualizar.">
                                    ⚠️
                                  </span>
                                )}
                              </p>
                            </div>
                            {canEdit ? (
                              <Select
                                value={position?.toString() || 'none'}
                                onValueChange={(v) => {
                                  if (v === 'none') {
                                    handlePositionChange(driver.id, null);
                                  } else if (v === 'DSQ' || v === 'DT') {
                                    handlePositionChange(driver.id, v);
                                  } else {
                                    handlePositionChange(driver.id, parseInt(v));
                                  }
                                }}
                              >
                                <SelectTrigger className="w-20">
                                  <SelectValue placeholder={t('raceResults.position')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">-</SelectItem>
                                  {Array.from({ length: sortedDrivers.length }, (_, i) => i + 1).map(pos => (
                                    <SelectItem key={pos} value={pos.toString()}>
                                      P{pos}
                                    </SelectItem>
                                  ))}
                                  <SelectItem value="DSQ">DSQ</SelectItem>
                                  <SelectItem value="DT">DT</SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <Badge variant={position ? 'default' : 'outline'}>
                                {position ? (typeof position === 'number' ? `P${position}` : position) : '-'}
                              </Badge>
                            )}
                            {position && points > 0 && (
                              <Badge variant="secondary" className="w-14 justify-center">
                                {points} {t('raceResults.points')}
                              </Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {canEdit && tab.value === 'race' && (
                      <div className="mt-4 p-3 rounded-lg border border-border bg-muted/30">
                        <div className="flex items-center gap-2 mb-2">
                          <Flame className="w-4 h-4 text-orange-500" />
                          <Label className="font-medium">{t('raceResults.fastestLap')}</Label>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {t('raceResults.fastestLapBonus')}
                        </p>
                        <Select
                          value={fastestLapDriverId || 'none'}
                          onValueChange={(v) => setFastestLapDriverId(v === 'none' ? null : v)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={t('raceResults.selectDriver')} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">{t('raceResults.none')}</SelectItem>
                            {sortedDrivers.map(driver => {
                              const isDeleted = (driver as any)._isDeleted;
                              return (
                                <SelectItem key={driver.id} value={driver.id}>
                                  #{driver.number} - {driver.name}{isDeleted ? ` ${t('raceResults.deleted')}` : ''}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    {!canEdit && tab.value === 'race' && fastestLapDriverId && (
                      <div className="mt-4 p-3 rounded-lg border border-orange-500/30 bg-orange-500/10">
                        <div className="flex items-center gap-2">
                          <Flame className="w-4 h-4 text-orange-500" />
                          <span className="text-sm font-medium">{t('raceResults.fastestLap')}:</span>
                          <span className="text-sm">
                            {sortedDrivers.find(d => d.id === fastestLapDriverId)?.name || 'N/A'}
                          </span>
                        </div>
                      </div>
                    )}
                    {canEdit && (
                      <Button 
                        onClick={handleSaveSession} 
                        className="w-full mt-4"
                        disabled={isSaving}
                      >
                        {isSaving ? t('raceResults.saving') : t('raceResults.save', { session: tab.label })}
                      </Button>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
