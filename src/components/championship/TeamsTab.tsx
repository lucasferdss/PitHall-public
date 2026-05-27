import { useTeams } from '@/hooks/useTeams';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Car, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
interface TeamsTabProps {
  championshipId: string;
  isManager: boolean;
}

export function TeamsTab({ championshipId, isManager }: TeamsTabProps) {
  const { teams, isLoading } = useTeams(championshipId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  const hasRealTeams = teams.some(t => t.real_team_id);

  return (
    <div className="space-y-4">
      {hasRealTeams && (
        <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
          <CheckCircle2 className="w-4 h-4 text-primary" />
          <span className="text-sm">Grid importado da temporada oficial</span>
        </div>
      )}

      {teams.length === 0 ? (
        <div className="text-center py-8">
          <Car className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">Nenhuma equipe cadastrada</p>
        </div>
      ) : (
        <div className="space-y-2">
          {teams.map((team) => (
            <Card key={team.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: team.color || '#888' }}
                  >
                    <Car className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <span className="font-medium">{team.name}</span>
                    {team.real_team_id && (
                      <Badge variant="outline" className="ml-2 text-xs">Oficial</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
