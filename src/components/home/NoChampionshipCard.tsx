import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Hash, Plus } from 'lucide-react';
export function NoChampionshipCard() {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-10 text-center">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Trophy className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg mb-1">
          Nenhum campeonato ativo
        </h3>
        <p className="text-sm text-muted-foreground mb-6 max-w-[260px]">
          Entre por código ou crie o seu campeonato
        </p>
        <div className="flex flex-col gap-3 w-full max-w-[240px]">
          <Link to="/app/join">
            <Button className="w-full">
              <Hash className="w-4 h-4" />
              Entrar por código
            </Button>
          </Link>
          <Link to="/app/championships/new">
            <Button variant="outline" className="w-full">
              <Plus className="w-4 h-4" />
              Criar novo
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
