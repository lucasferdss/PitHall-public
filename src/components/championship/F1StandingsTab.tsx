import { useState } from 'react';
import { useF1Standings } from '@/hooks/useF1Standings';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Users } from 'lucide-react';
interface F1StandingsTabProps {
  championshipId: string;
}

export function F1StandingsTab({ championshipId }: F1StandingsTabProps) {
  const { driverStandings, constructorStandings, isLoading } = useF1Standings(championshipId);
  const [standingsType, setStandingsType] = useState<'drivers' | 'constructors'>('drivers');

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Tabs value={standingsType} onValueChange={(v) => setStandingsType(v as any)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="drivers" className="gap-2">
            <Trophy className="w-4 h-4" />
            Pilotos
          </TabsTrigger>
          <TabsTrigger value="constructors" className="gap-2">
            <Users className="w-4 h-4" />
            Construtores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="drivers" className="mt-4">
          {driverStandings.length === 0 ? (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Nenhum piloto cadastrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">Pos</TableHead>
                    <TableHead>Piloto</TableHead>
                    <TableHead className="text-center w-16">Pts</TableHead>
                    <TableHead className="text-center w-12">V</TableHead>
                    <TableHead className="text-center w-12">P</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {driverStandings.map((standing) => (
                    <TableRow key={standing.driver.id}>
                      <TableCell className="text-center">
                        <span className={`font-bold ${standing.position <= 3 ? 'text-primary' : ''}`}>
                          {standing.position}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ backgroundColor: standing.driver.team?.color || '#333' }}
                          >
                            {standing.driver.number}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{standing.driver.name}</p>
                            {standing.driver.team && (
                              <p className="text-xs text-muted-foreground truncate">
                                {standing.driver.team.name}
                              </p>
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
              <Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Nenhuma equipe cadastrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12 text-center">Pos</TableHead>
                    <TableHead>Equipe</TableHead>
                    <TableHead className="text-center w-16">Pts</TableHead>
                    <TableHead className="text-center w-12">V</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {constructorStandings.map((standing) => (
                    <TableRow key={standing.team.id}>
                      <TableCell className="text-center">
                        <span className={`font-bold ${standing.position <= 3 ? 'text-primary' : ''}`}>
                          {standing.position}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-6 h-6 rounded shrink-0"
                            style={{ backgroundColor: standing.team.color || '#333' }}
                          />
                          <span className="font-medium truncate">{standing.team.name}</span>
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
  );
}
