import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
interface PageHeaderProps {
  title: string;
  backTo?: string;
  onBack?: () => void;
}

export function PageHeader({ title, backTo, onBack }: PageHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 safe-top">
      <div className="flex items-center justify-between h-16 px-4">
        <Button variant="ghost" size="icon" onClick={handleBack} className="shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <h1 className="text-xl font-bold absolute left-1/2 -translate-x-1/2">{title}</h1>
        
        <div className="w-10" />
      </div>
    </header>
  );
}
