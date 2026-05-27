import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';

interface MemberWithProfile {
  id: string;
  user_id: string;
  championship_id: string;
  member_role: 'owner' | 'editor' | 'spectator';
  created_at: string;
  profile?: {
    id: string;
    name: string;
    avatar_url: string | null;
  } | null;
}

export function useChampionshipMembers(championshipId: string | undefined) {
  const queryClient = useQueryClient();

  const { data: members = [], isLoading, error } = useQuery({
    queryKey: ['championship-members', championshipId],
    queryFn: async (): Promise<MemberWithProfile[]> => {
      if (!championshipId) return [];
      
      const { data: membersData, error: membersError } = await supabase
        .from('championship_members')
        .select('*')
        .eq('championship_id', championshipId)
        .order('created_at');
      
      if (membersError) throw membersError;
      if (!membersData) return [];

      const userIds = membersData.map(m => m.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, name, avatar_url')
        .in('id', userIds);

      return membersData.map(member => ({
        ...member,
        member_role: member.member_role as 'owner' | 'editor' | 'spectator',
        profile: profiles?.find(p => p.id === member.user_id) || null
      }));
    },
    enabled: !!championshipId,
  });

  const updateRole = useMutation({
    mutationFn: async ({ memberId, newRole }: { memberId: string; newRole: 'owner' | 'editor' | 'spectator' }) => {
      const { error } = await supabase
        .from('championship_members')
        .update({ member_role: newRole })
        .eq('id', memberId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['championship-members', championshipId] });
    },
  });

  const removeMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from('championship_members')
        .delete()
        .eq('id', memberId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['championship-members', championshipId] });
    },
  });

  return { members, isLoading, error, updateRole, removeMember };
}
