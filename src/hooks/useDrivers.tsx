import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { Driver, DriverWithTeam, Team } from '@/types/database';

export function useDrivers(championshipId: string | undefined) {
  const queryClient = useQueryClient();
  const { data: drivers = [], isLoading, error } = useQuery({
    queryKey: ['drivers', championshipId],
    queryFn: async () => {
      if (!championshipId) return [];
      
      const { data, error } = await supabase
        .from('drivers')
        .select(`
          *,
          team:teams(*)
        `)
        .eq('championship_id', championshipId)
        .order('number');
      
      if (error) throw error;
      return data as DriverWithTeam[];
    },
    enabled: !!championshipId,
  });

  const createDriver = useMutation({
    mutationFn: async (driver: Omit<Driver, 'id' | 'created_at' | 'country'> & { country?: string | null }) => {
      const { data, error } = await supabase
        .from('drivers')
        .insert(driver)
        .select()
        .single();
      
      if (error) throw error;
      return data as Driver;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers', championshipId] });
    },
  });

  const updateDriver = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Driver> & { id: string }) => {
      const { data, error } = await supabase
        .from('drivers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Driver;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers', championshipId] });
    },
  });

  const deleteDriver = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('drivers')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers', championshipId] });
    },
  });

  return { drivers, isLoading, error, createDriver, updateDriver, deleteDriver };
}
