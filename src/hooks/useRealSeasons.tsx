import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { RealSeason, RealTeam } from '@/types/database';

export function useRealSeasons(series?: 'F1' | 'F2') {
  const { data: seasons = [], isLoading: seasonsLoading } = useQuery({
    queryKey: ['real_seasons', series],
    queryFn: async () => {
      let query = supabase
        .from('real_seasons')
        .select('*')
        .order('year', { ascending: false });
      
      if (series) {
        query = query.eq('series', series);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as RealSeason[];
    },
  });

  return { seasons, seasonsLoading };
}

export function useRealTeams(realSeasonId: string | undefined) {
  const { data: teams = [], isLoading: teamsLoading } = useQuery({
    queryKey: ['real_teams', realSeasonId],
    queryFn: async () => {
      if (!realSeasonId) return [];
      const { data, error } = await supabase
        .from('real_teams')
        .select('*')
        .eq('real_season_id', realSeasonId)
        .order('name');
      
      if (error) throw error;
      return data as RealTeam[];
    },
    enabled: !!realSeasonId,
  });
  return { teams, teamsLoading };
}
