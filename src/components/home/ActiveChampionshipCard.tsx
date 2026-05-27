import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trophy, LogOut, Trash2, Loader2 } from 'lucide-react';
import { ActiveChampionship } from '@/hooks/useActiveChampionship';
import { useLanguage } from '@/contexts/LanguageContext';

interface ActiveChampionshipCardProps {
  championship: ActiveChampionship;
  onLeave: () => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}

export function ActiveChampionshipCard({ 
  championship, 
  onLeave, 
  onDelete 
}: ActiveChampionshipCardProps) {
  const { t } = useLanguage();
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleLeave = async () => {
    setIsLeaving(true);
    await onLeave();
    setIsLeaving(false);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete();
    setIsDeleting(false);
  };

  const isOwner = championship.role === 'owner';
  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner':
        return t('common.owner');
      case 'editor':
        return t('common.editor');
      case 'spectator':
        return t('common.spectator');
      default:
        return role;
    }
  };

  return (
    <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
            <Trophy className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-lg truncate">{championship.title}</h3>
                <p className="text-sm text-muted-foreground">{championship.series} {championship.season_year}</p>
              </div>
              <Badge variant="success" className="shrink-0">
                {getRoleLabel(championship.role)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {isOwner ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="flex-1" disabled={isDeleting}>
                  {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4" /> {t('activeChampionship.delete')}</>}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('activeChampionship.deleteTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('activeChampionship.deleteDesc')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                    {t('activeChampionship.delete')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="secondary" className="flex-1" disabled={isLeaving}>
                  {isLeaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><LogOut className="w-4 h-4" /> {t('activeChampionship.leave')}</>}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('activeChampionship.leaveTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('activeChampionship.leaveDesc')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLeave}>{t('activeChampionship.leave')}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
