import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { Race } from '@/types/database';

export function useRaces(championshipId: string | undefined) {
  const queryClient = useQueryClient();
  const { data: races = [], isLoading, error } = useQuery({
    queryKey: ['races', championshipId],
    queryFn: async () => {
      if (!championshipId) return [];
      
      const { data: racesData, error: racesError } = await supabase
        .from('races')
        .select('*')
        .eq('championship_id', championshipId)
        .order('round', { ascending: true });
      
      if (racesError) throw racesError;
      
      const { data: sprintCounts, error: sprintError } = await supabase
        .from('race_results')
        .select('race_id')
        .eq('session_type', 'sprint')
        .in('race_id', racesData.map(r => r.id));
      
      if (sprintError) throw sprintError;
          
      const sprintCompletedMap = new Set(sprintCounts?.map(s => s.race_id) || []);
      const racesWithSprintStatus = racesData.map(race => ({
        ...race,
        has_sprint_completed: race.has_sprint && sprintCompletedMap.has(race.id),
      }));
      
      return racesWithSprintStatus as Race[];
    },
    enabled: !!championshipId,
  });

  const createRace = useMutation({
    mutationFn: async (race: Omit<Race, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('races')
        .insert(race)
        .select()
        .single();
      
      if (error) throw error;
      return data as Race;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['races', championshipId] });
    },
  });

  const updateRace = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Race> & { id: string }) => {
      const { data, error } = await supabase
        .from('races')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Race;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['races', championshipId] });
    },
  });

  const deleteRace = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('races')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['races', championshipId] });
    },
  });

  return { races, isLoading, error, createRace, updateRace, deleteRace };
}
