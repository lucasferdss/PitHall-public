import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { Championship, Series } from '@/types/database';
import { useSession } from './useSession';

export function useChampionships() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { data: championships = [], isLoading, error } = useQuery({
    queryKey: ['championships', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data: memberData } = await supabase
        .from('championship_members')
        .select('championship_id')
        .eq('user_id', user.id);

      if (!memberData || memberData.length === 0) return [];

      const championshipIds = memberData.map(m => m.championship_id);
      const { data, error } = await supabase
        .from('championships')
        .select('*')
        .in('id', championshipIds)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return (data || []).map(c => ({
        ...c,
        series: c.series as Series,
        status: c.status as 'active' | 'finished',
      })) as Championship[];
    },
    enabled: !!user?.id,
  });

  const createChampionship = useMutation({
    mutationFn: async (
      championship: Omit<Championship, 'id' | 'created_at' | 'owner_id' | 'join_code'>,
    ) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { data, error } = await supabase.rpc('create_championship', {
        p_title: championship.title,
        p_series: championship.series,
        p_season_year: championship.season_year,
        p_status: championship.status,
        p_start_date: championship.start_date,
        p_end_date: championship.end_date,
        p_real_season_id: championship.real_season_id,
      });

      if (error) throw error;
      if (!data) throw new Error('Failed to create championship');

      const initFn = championship.series === 'F2' ? 'init_f2_scoring' : 'init_f1_scoring';
      await supabase.rpc(initFn, { champ_id: data.id });

      if (championship.real_season_id) {
        await supabase.rpc('copy_real_teams_to_championship', {
          p_championship_id: data.id,
          p_real_season_id: championship.real_season_id,
        });
      }

      return {
        ...data,
        series: data.series as Series,
        status: data.status as 'active' | 'finished',
      } as Championship;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['championships', user?.id] });
    },
  });

  const updateChampionship = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Championship> & { id: string }) => {
      const { data, error } = await supabase
        .from('championships')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return {
        ...data,
        series: data.series as Series,
        status: data.status as 'active' | 'finished',
      } as Championship;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['championships', user?.id] });
    },
  });

  return { championships, isLoading, error, createChampionship, updateChampionship };
}
