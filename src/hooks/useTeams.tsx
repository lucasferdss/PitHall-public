import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { Team } from '@/types/database';

export function useTeams(championshipId: string | undefined) {
  const queryClient = useQueryClient();
  const { data: teams = [], isLoading, error } = useQuery({
    queryKey: ['teams', championshipId],
    queryFn: async () => {
      if (!championshipId) return [];
      
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('championship_id', championshipId)
        .order('name');
      
      if (error) throw error;
      return data as Team[];
    },
    enabled: !!championshipId,
  });

  const createTeam = useMutation({
    mutationFn: async (team: Omit<Team, 'id' | 'created_at' | 'real_team_id'>) => {
      const { data, error } = await supabase
        .from('teams')
        .insert({ ...team, real_team_id: null })
        .select()
        .single();
      
      if (error) throw error;
      return data as Team;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams', championshipId] });
    },
  });

  const updateTeam = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Team> & { id: string }) => {
      const { data, error } = await supabase
        .from('teams')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Team;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams', championshipId] });
    },
  });

  const deleteTeam = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('teams')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams', championshipId] });
    },
  });

  return { teams, isLoading, error, createTeam, updateTeam, deleteTeam };
}
