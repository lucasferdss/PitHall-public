import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
interface AppHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string | null;
  showBack?: boolean;
  actions?: React.ReactNode;
}

export function AppHeader({ title, showBack = false }: AppHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 safe-top">
      <div className="flex items-center justify-between h-16 px-4">
        {showBack ? (
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        ) : (
          <div className="w-10" />
        )}
        
        <h1 className="text-xl font-bold absolute left-1/2 -translate-x-1/2">{title}</h1>
        
        <div className="w-10" />
      </div>
    </header>
  );
}
