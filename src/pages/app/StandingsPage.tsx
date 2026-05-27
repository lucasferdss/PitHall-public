import { useActiveChampionship } from '@/hooks/useActiveChampionship';
import { useF1Standings } from '@/hooks/useF1Standings';
import { AppHeader } from '@/components/layout/AppHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Users, BarChart3 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function StandingsPage() {
  const { t } = useLanguage();
  const { activeChampionship } = useActiveChampionship();
  const { driverStandings, constructorStandings, isLoading } = useF1Standings(activeChampionship?.id);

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
  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full pb-20">
        <AppHeader title={t('standings.title')} />
        <div className="flex-1 p-4 space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col min-h-full pb-20">
      <AppHeader title={t('standings.title')} />      
      <div className="flex-1 p-4 space-y-4">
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
        <Tabs defaultValue="drivers" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="drivers" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t('standings.drivers')}
            </TabsTrigger>
            <TabsTrigger value="constructors" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              {t('standings.constructors')}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="drivers" className="mt-4">
            {driverStandings.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  {t('standings.noResults')}
                </p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  {t('standings.addResults')}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 text-center">#</TableHead>
                      <TableHead>{t('standings.drivers').slice(0, -1)}</TableHead>
                      <TableHead className="text-center w-14">{t('standings.points')}</TableHead>
                      <TableHead className="text-center w-10">{t('standings.wins')}</TableHead>
                      <TableHead className="text-center w-10">{t('standings.podiums')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {driverStandings.map((standing) => (
                      <TableRow key={standing.driver.id}>
                        <TableCell className="text-center font-bold">
                          {standing.position}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {standing.driver.team && (
                              <div 
                                className="w-1 h-6 rounded-full shrink-0"
                                style={{ backgroundColor: standing.driver.team.color || '#666' }}
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-medium truncate">
                                {standing.driver.name}
                              </div>
                              {standing.driver.team && (
                                <div className="text-xs text-muted-foreground truncate">
                                  {standing.driver.team.name}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-bold text-primary">
                          {standing.points}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">
                          {standing.wins}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">
                          {standing.podiums}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
          <TabsContent value="constructors" className="mt-4">
            {constructorStandings.length === 0 ? (
              <div className="text-center py-8">
                <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  {t('standings.noTeamsOrResults')}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 text-center">#</TableHead>
                      <TableHead>{t('drivers.team')}</TableHead>
                      <TableHead className="text-center w-14">{t('standings.points')}</TableHead>
                      <TableHead className="text-center w-10">{t('standings.wins')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {constructorStandings.map((standing) => (
                      <TableRow key={standing.team.id}>
                        <TableCell className="text-center font-bold">
                          {standing.position}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-6 h-6 rounded shrink-0"
                              style={{ backgroundColor: standing.team.color || '#666' }}
                            />
                            <span className="font-medium truncate">
                              {standing.team.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center font-bold text-primary">
                          {standing.points}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground">
                          {standing.wins}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
