import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';

interface ScoringPreset {
  id: string;
  championship_id: string;
  session_type: string;
  position: number;
  points: number;
  created_at: string;
}

export function useScoringPresets(championshipId: string | undefined) {
  const { data: presets = [], isLoading, error } = useQuery({
    queryKey: ['scoring_presets', championshipId],
    queryFn: async () => {
      if (!championshipId) return [];
      
      const { data, error } = await supabase
        .from('scoring_presets')
        .select('*')
        .eq('championship_id', championshipId)
        .order('session_type')
        .order('position');
      
      if (error) throw error;
      return data as ScoringPreset[];
    },
    enabled: !!championshipId,
  });

  const getPointsForPosition = (sessionType: string, position: number): number => {
    const preset = presets.find(
      p => p.session_type === sessionType && p.position === position
    );
    return preset?.points ?? 0;
  };
  const racePresets = presets.filter(p => p.session_type === 'race');
  const sprintPresets = presets.filter(p => p.session_type === 'sprint');

  return { 
    presets, 
    isLoading, 
    error, 
    getPointsForPosition,
    racePresets,
    sprintPresets,
  };
}
