import { useActiveChampionship, ActiveChampionship } from '@/contexts/ActiveChampionshipContext';
import { useChampionshipRole, ChampionshipRole } from '@/hooks/useChampionshipRole';

export type RequiredRole = 'member' | 'editor' | 'owner';

interface ChampionshipAuthResult {
  activeChampionship: ActiveChampionship | null;
  hasActiveChampionship: boolean;
  role: ChampionshipRole;
  roleLabel: string | null;
  isOwner: boolean;
  isEditor: boolean;
  isSpectator: boolean;
  canEdit: boolean;
  isLoading: boolean;
  isRoleResolved: boolean;
  hasRequiredRole: (required: RequiredRole) => boolean;
}

export function useChampionshipAuth(): ChampionshipAuthResult {
  const {
    activeChampionship,
    hasActiveChampionship,
    isLoading: champLoading,
  } = useActiveChampionship();

  const {
    role: fetchedRole,
    isLoading: roleLoading,
    roleLabel: fetchedRoleLabel,
  } = useChampionshipRole(activeChampionship?.id);

  const effectiveRole: ChampionshipRole = fetchedRole ?? activeChampionship?.role ?? null;
  const isRoleResolved = !roleLoading || effectiveRole !== null;
  const isLoading = champLoading || !isRoleResolved;
  const isOwner = effectiveRole === 'owner';
  const isEditor = effectiveRole === 'editor';
  const isSpectator = effectiveRole === 'spectator';
  const canEdit = isOwner || isEditor;
  const roleLabel = fetchedRoleLabel ?? (
    effectiveRole === 'owner' ? 'Dono' :
    effectiveRole === 'editor' ? 'Editor' :
    effectiveRole === 'spectator' ? 'Espectador' : null
  );

  const hasRequiredRole = (required: RequiredRole): boolean => {
    if (!effectiveRole) return false;
    
    switch (required) {
      case 'member':
        return true;
      case 'editor':
        return canEdit;
      case 'owner':
        return isOwner;
      default:
        return false;
    }
  };

  return {
    activeChampionship,
    hasActiveChampionship,
    role: effectiveRole,
    roleLabel,
    isOwner,
    isEditor,
    isSpectator,
    canEdit,
    isLoading,
    isRoleResolved,
    hasRequiredRole,
  };
}
