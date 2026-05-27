import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { RaceResult, RaceResultWithDriver, SessionType } from '@/types/database';

export function useRaceResults(raceId: string | undefined) {
  const queryClient = useQueryClient();
  const { data: results = [], isLoading, error } = useQuery({
    queryKey: ['race_results', raceId],
    queryFn: async () => {
      if (!raceId) return [];
      
      const { data, error } = await supabase
        .from('race_results')
        .select(`
          *,
          driver:drivers(
            *,
            team:teams(*)
          )
        `)
        .eq('race_id', raceId)
        .order('session_type')
        .order('position', { ascending: true, nullsFirst: false });
      
      if (error) throw error;
      return data as RaceResultWithDriver[];
    },
    enabled: !!raceId,
  });

  const upsertResults = useMutation({
    mutationFn: async (resultsData: Array<Omit<RaceResult, 'id' | 'created_at'>>) => {
      const { data, error } = await supabase
        .from('race_results')
        .upsert(resultsData, { 
          onConflict: 'race_id,driver_id,session_type',
          ignoreDuplicates: false 
        })
        .select();
      
      if (error) throw error;
      return data as RaceResult[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['race_results', raceId] });
      queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });

  const deleteResult = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('race_results')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['race_results', raceId] });
      queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });

  const getResultsBySession = (sessionType: SessionType) => {
    return results.filter(r => r.session_type === sessionType);
  };

  return { 
    results, 
    isLoading, 
    error, 
    upsertResults, 
    deleteResult,
    getResultsBySession,
    qualiResults: getResultsBySession('quali'),
    sprintResults: getResultsBySession('sprint'),
    raceResults: getResultsBySession('race'),
  };
}
