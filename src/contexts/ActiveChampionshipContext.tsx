import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/client';
import { Championship } from '@/types/database';
import { useSession } from '@/hooks/useSession';
import { toast } from 'sonner';

const STORAGE_KEY = 'pithall_active_championship';

export interface ActiveChampionship extends Championship {
  role: 'owner' | 'editor' | 'spectator';
}

interface ActiveChampionshipContextType {
  activeChampionship: ActiveChampionship | null;
  isLoading: boolean;
  hasActiveChampionship: boolean;
  setActiveChampionship: (championship: Championship) => Promise<void>;
  clearActiveChampionship: () => void;
  leaveChampionship: () => Promise<boolean>;
  deleteChampionship: () => Promise<boolean>;
  refreshActiveChampionship: () => Promise<void>;
}

const ActiveChampionshipContext = createContext<ActiveChampionshipContextType | undefined>(undefined);

export function ActiveChampionshipProvider({ children }: { children: ReactNode }) {
  const { user, loading: sessionLoading } = useSession();
  const queryClient = useQueryClient();
  const [activeChampionship, setActiveChampionshipState] = useState<ActiveChampionship | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [hasValidated, setHasValidated] = useState(false);

  useEffect(() => {
    const initializeActiveChampionship = async () => {
      if (sessionLoading) return;
      if (!user?.id) {
        localStorage.removeItem(STORAGE_KEY);
        setActiveChampionshipState(null);
        setIsInitializing(false);
        setHasValidated(true);
        return;
      }

      const stored = localStorage.getItem(STORAGE_KEY);
      
      if (!stored) {
        await autoSelectFirstChampionship();
        setIsInitializing(false);
        setHasValidated(true);
        return;
      }

      try {
        const parsed = JSON.parse(stored) as ActiveChampionship;  
        const { data: roleData } = await supabase
          .rpc('get_user_championship_role', { championship_uuid: parsed.id });

        if (roleData) {
          const role = roleData as 'owner' | 'editor' | 'spectator';
          const updated = { ...parsed, role };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          setActiveChampionshipState(updated);
        } else {
          localStorage.removeItem(STORAGE_KEY);
          await autoSelectFirstChampionship();
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
        await autoSelectFirstChampionship();
      }

      setIsInitializing(false);
      setHasValidated(true);
    };

    const autoSelectFirstChampionship = async () => {
      if (!user?.id) return;

      const { data: memberships } = await supabase
        .from('championship_members')
        .select('championship_id')
        .eq('user_id', user.id)
        .limit(1);

      if (!memberships || memberships.length === 0) return;

      const { data: championship } = await supabase
        .from('championships')
        .select('*')
        .eq('id', memberships[0].championship_id)
        .single();

      if (!championship) return;

      const { data: roleData } = await supabase
        .rpc('get_user_championship_role', { championship_uuid: championship.id });
      const role = (roleData as 'owner' | 'editor' | 'spectator') || 'spectator';
      const active: ActiveChampionship = {
        ...championship as Championship,
        role,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(active));
      setActiveChampionshipState(active);
    };

    initializeActiveChampionship();
  }, [user?.id, sessionLoading]);

  const setActiveChampionship = useCallback(async (championship: Championship) => {
    if (!user?.id) return;

    const { data: roleData } = await supabase
      .rpc('get_user_championship_role', { championship_uuid: championship.id });
    const role = (roleData as 'owner' | 'editor' | 'spectator') || 'spectator';
    const active: ActiveChampionship = {
      ...championship,
      role,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(active));
    setActiveChampionshipState(active);
  }, [user?.id]);

  const clearActiveChampionship = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setActiveChampionshipState(null);
  }, []);
  const leaveChampionship = useCallback(async () => {
    if (!activeChampionship || !user?.id) return false;
    if (activeChampionship.role === 'owner') {
      toast.error('Você é o dono deste campeonato', {
        description: 'Para sair, você precisa deletar o campeonato'
      });
      return false;
    }

    const { error } = await supabase
      .from('championship_members')
      .delete()
      .eq('championship_id', activeChampionship.id)
      .eq('user_id', user.id);

    if (error) {
      toast.error('Erro ao sair do campeonato');
      return false;
    }

    clearActiveChampionship();
    queryClient.invalidateQueries({ queryKey: ['championships'] });
    toast.success('Você saiu do campeonato');
    return true;
  }, [activeChampionship, user?.id, clearActiveChampionship, queryClient]);

  const deleteChampionship = useCallback(async () => {
    if (!activeChampionship || !user?.id) return false;
    if (activeChampionship.role !== 'owner') {
      toast.error('Apenas o dono pode deletar o campeonato');
      return false;
    }

    const { error } = await supabase
      .from('championships')
      .delete()
      .eq('id', activeChampionship.id);

    if (error) {
      toast.error('Erro ao deletar campeonato');
      return false;
    }

    clearActiveChampionship();
    queryClient.invalidateQueries({ queryKey: ['championships'] });
    toast.success('Campeonato deletado');
    return true;
  }, [activeChampionship, user?.id, clearActiveChampionship, queryClient]);

  const refreshActiveChampionship = useCallback(async () => {
    if (!activeChampionship?.id || !user?.id) return;

    const { data: championship } = await supabase
      .from('championships')
      .select('*')
      .eq('id', activeChampionship.id)
      .single();

    if (championship) {
      const { data: roleData } = await supabase
        .rpc('get_user_championship_role', { championship_uuid: championship.id });
      const role = (roleData as 'owner' | 'editor' | 'spectator') || 'spectator';
      const active: ActiveChampionship = {
        ...championship as Championship,
        role,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(active));
      setActiveChampionshipState(active);
    }
  }, [activeChampionship?.id, user?.id]);

  const isLoading = sessionLoading || isInitializing || !hasValidated;

  return (
    <ActiveChampionshipContext.Provider
      value={{
        activeChampionship,
        isLoading,
        hasActiveChampionship: !!activeChampionship,
        setActiveChampionship,
        clearActiveChampionship,
        leaveChampionship,
        deleteChampionship,
        refreshActiveChampionship,
      }}
    >
      {children}
    </ActiveChampionshipContext.Provider>
  );
}

export function useActiveChampionship() {
  const context = useContext(ActiveChampionshipContext);
  if (context === undefined) {
    throw new Error('useActiveChampionship must be used within an ActiveChampionshipProvider');
  }
  return context;
}
