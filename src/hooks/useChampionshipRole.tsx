import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { useSession } from './useSession';

export type ChampionshipRole = 'owner' | 'editor' | 'spectator' | null;
export function useChampionshipRole(championshipId: string | undefined) {
  const { user } = useSession();

  const { data: role, isLoading, error } = useQuery({
    queryKey: ['championship-role', championshipId, user?.id],
    queryFn: async (): Promise<ChampionshipRole> => {
      if (!championshipId || !user?.id) return null;
      
      const { data, error } = await supabase
        .rpc('get_user_championship_role', { championship_uuid: championshipId });
      
      if (error) throw error;
      return data as ChampionshipRole;
    },
    enabled: !!championshipId && !!user?.id,
  });

  const canEdit = role === 'owner' || role === 'editor';
  const isOwner = role === 'owner';
  const isSpectator = role === 'spectator';

  return { 
    role, 
    isLoading, 
    error, 
    canEdit, 
    isOwner, 
    isSpectator,
    isEditor: role === 'editor',
    roleLabel: role === 'owner' ? 'Dono' : role === 'editor' ? 'Editor' : role === 'spectator' ? 'Espectador' : null
  };
}
