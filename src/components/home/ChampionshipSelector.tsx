import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Check } from 'lucide-react';
import { Championship } from '@/types/database';
import { cn } from '@/lib/utils';

interface ChampionshipSelectorProps {
  championships: Championship[];
  isLoading: boolean;
  activeChampionshipId?: string;
  onSelect: (championship: Championship) => void;
}
export function ChampionshipSelector({
  championships,
  isLoading,
  activeChampionshipId,
  onSelect,
}: ChampionshipSelectorProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-20 w-full rounded-2xl" />
      </div>
    );
  }

  if (championships.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Nenhum campeonato ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {championships.map((champ) => {
        const isActive = champ.id === activeChampionshipId;
        return (
          <Card 
            key={champ.id}
            className={cn(
              "active:scale-[0.98] transition-all cursor-pointer",
              isActive 
                ? "border-green-500/50 bg-green-500/10" 
                : "opacity-60"
            )}
            onClick={() => onSelect(champ)}
          >
            <CardContent className="flex items-center gap-4 p-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                isActive ? "bg-green-500/20" : "bg-secondary"
              )}>
                <Trophy className={cn(
                  "w-6 h-6",
                  isActive ? "text-green-500" : "text-muted-foreground"
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold truncate">{champ.title}</p>
                  {isActive && <Check className="w-4 h-4 text-green-500 shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground">{champ.series}</p>
              </div>
              <Badge variant={isActive ? "success" : "outline"} className="shrink-0">
                {isActive ? 'Ativo' : 'Inativo'}
              </Badge>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
