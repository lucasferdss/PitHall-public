import { Home, BarChart3, Calendar, Users, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from 'sonner';

type NavItem = {
  icon: typeof Home;
  labelKey: string;
  path: string;
  requiresChampionship: boolean;
  minRole?: 'member' | 'editor' | 'owner';
};

const navItems: NavItem[] = [
  { icon: Home, labelKey: 'nav.home', path: '/app', requiresChampionship: false },
  { icon: BarChart3, labelKey: 'nav.standings', path: '/app/standings', requiresChampionship: true },
  { icon: Calendar, labelKey: 'nav.calendar', path: '/app/calendar', requiresChampionship: true },
  { icon: Users, labelKey: 'nav.drivers', path: '/app/drivers', requiresChampionship: true, minRole: 'editor' },
  { icon: User, labelKey: 'nav.profile', path: '/app/profile', requiresChampionship: false },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { hasActiveChampionship, hasRequiredRole, isLoading } = useChampionshipAuth();
  const visibleNavItems = navItems.filter((item) => {
    if (!item.minRole) return true;
    return hasRequiredRole(item.minRole);
  });

  const handleNavClick = (e: React.MouseEvent, item: NavItem) => {
    if (item.requiresChampionship && !hasActiveChampionship && !isLoading) {
      e.preventDefault();
      toast.info(t('nav.selectChampionship'));
      navigate('/app');
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/50 pb-safe">
      <div className="flex items-stretch justify-around h-16">
        {visibleNavItems.map(({ icon: Icon, labelKey, path, requiresChampionship }) => {
          const isActive = location.pathname === path || 
            (path !== '/app' && location.pathname.startsWith(path));
          
          const isDisabled = requiresChampionship && !hasActiveChampionship && !isLoading;
          
          return (
            <Link
              key={path}
              to={isDisabled ? '#' : path}
              onClick={(e) => handleNavClick(e, { icon: Icon, labelKey, path, requiresChampionship })}
              className={cn(
                'flex flex-col items-center justify-center gap-1 flex-1 min-h-[56px] transition-all duration-200 active:scale-95',
                isDisabled 
                  ? 'text-muted-foreground/30 cursor-not-allowed'
                  : isActive 
                    ? 'text-primary' 
                    : 'text-muted-foreground'
              )}
              aria-disabled={isDisabled}
            >
              <div className={cn(
                'flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200',
                isActive && 'bg-primary/15'
              )}>
                <Icon className={cn(
                  'w-5 h-5 transition-transform duration-200',
                  isActive && 'scale-110'
                )} />
              </div>
              <span className={cn(
                'text-[10px] font-medium leading-none',
                isActive && 'font-semibold'
              )}>{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
