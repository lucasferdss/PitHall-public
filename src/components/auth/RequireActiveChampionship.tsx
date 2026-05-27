import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useActiveChampionship } from '@/contexts/ActiveChampionshipContext';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
interface RequireActiveChampionshipProps {
  children: React.ReactNode;
}

export function RequireActiveChampionship({ children }: RequireActiveChampionshipProps) {
  const { hasActiveChampionship, isLoading } = useActiveChampionship();
  const location = useLocation();
  const hasShownToast = useRef(false);

  useEffect(() => {
    if (!isLoading && !hasActiveChampionship && !hasShownToast.current) {
      hasShownToast.current = true;
      toast.info('Selecione ou entre em um campeonato para acessar esta área');
    }
  }, [isLoading, hasActiveChampionship]);

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!hasActiveChampionship) {
    return <Navigate to="/app" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
