import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { useChampionshipMembers } from '@/hooks/useChampionshipMembers';
import { toast } from 'sonner';
import { Copy, Check, Users, Home, Crown, Edit3, Eye } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';

type MemberRole = 'owner' | 'editor' | 'spectator';

export default function InvitePage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { 
    activeChampionship, 
    hasActiveChampionship, 
    isLoading: authLoading,
    hasRequiredRole,
  } = useChampionshipAuth();
  
  const { members, isLoading: membersLoading, updateRole } = useChampionshipMembers(activeChampionship?.id);
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    if (!activeChampionship?.join_code) return;
    
    try {
      await navigator.clipboard.writeText(activeChampionship.join_code);
      setCopied(true);
      toast.success(t('invite.copied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Erro ao copiar código');
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: MemberRole) => {
    try {
      await updateRole.mutateAsync({ memberId, newRole });
      toast.success(t('invite.roleUpdated'));
    } catch {
      toast.error(t('invite.errorUpdatingRole'));
    }
  };

  const getRoleBadge = (roleValue: string) => {
    switch (roleValue) {
      case 'owner':
        return <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30 gap-1"><Crown className="w-3 h-3" />{t('invite.owner')}</Badge>;
      case 'editor':
        return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30 gap-1"><Edit3 className="w-3 h-3" />{t('invite.editor')}</Badge>;
      default:
        return <Badge variant="secondary" className="gap-1"><Eye className="w-3 h-3" />{t('invite.spectator')}</Badge>;
    }
  };

  const sortedMembers = [...members].sort((a, b) => {
    const order = { owner: 0, editor: 1, spectator: 2 };
    return (order[a.member_role as keyof typeof order] ?? 3) - (order[b.member_role as keyof typeof order] ?? 3);
  });

  if (authLoading) {
    return (
      <div>
        <AppHeader title={t('invite.title')} showBack />
        <div className="p-4 space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!hasRequiredRole('owner') && hasActiveChampionship) {
    toast.error(t('toast.noPermission'));
    navigate('/app', { replace: true });
    return null;
  }

  if (!hasActiveChampionship || !activeChampionship) {
    return (
      <div>
        <AppHeader title={t('invite.title')} showBack />
        <div className="p-4">
          <Card className="text-center">
            <CardContent className="p-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-semibold">{t('invite.noActiveChampionship')}</h2>
                <p className="text-sm text-muted-foreground">
                  {t('invite.selectChampionship')}
                </p>
              </div>
              <Button onClick={() => navigate('/app')} className="gap-2">
                <Home className="w-4 h-4" />
                {t('invite.goHome')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AppHeader title={t('invite.title')} showBack />
      
      <div className="p-4 space-y-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-bold text-foreground">
              {activeChampionship.title}
            </h2>
            <Badge variant={activeChampionship.role === 'owner' ? 'default' : activeChampionship.role === 'editor' ? 'secondary' : 'outline'}>
              {activeChampionship.role === 'owner' ? t('common.owner') : 
               activeChampionship.role === 'editor' ? t('common.editor') : t('common.spectator')}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline" className="text-xs">
              {activeChampionship.series}
            </Badge>
            {activeChampionship.season_year && (
              <span>{activeChampionship.season_year}</span>
            )}
          </div>
        </div>
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              {t('invite.inviteCode')}
            </CardTitle>
            <CardDescription>
              {t('invite.shareCode')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-background rounded-xl p-6 text-center border">
              <span className="text-4xl font-mono font-bold tracking-[0.4em] text-primary">
                {activeChampionship.join_code}
              </span>
            </div>
            <Button 
              variant="outline" 
              className="w-full gap-2"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" />
                  {t('invite.copied')}
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  {t('invite.copyCode')}
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              {t('invite.instructions')}{' '}
              <span className="font-medium text-foreground">{t('invite.instructionsPath')}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t('invite.members')}
              <Badge variant="secondary" className="ml-auto">{members.length}</Badge>
            </CardTitle>
            <CardDescription>
              {t('invite.manageRoles')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {membersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            ) : sortedMembers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                {t('invite.noMembers')}
              </p>
            ) : (
              <div className="space-y-2">
                {sortedMembers.map((member) => (
                  <div 
                    key={member.id} 
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border"
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={member.profile?.avatar_url || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {member.profile?.name?.charAt(0).toUpperCase() || '?'}
                      </AvatarFallback>
                    </Avatar>                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {member.profile?.name || 'Usuário'}
                      </p>
                    </div>
                    {member.member_role === 'owner' ? (
                      getRoleBadge('owner')
                    ) : (
                      <Select
                        value={member.member_role}
                        onValueChange={(value) => handleUpdateRole(member.id, value as MemberRole)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="editor">
                            <div className="flex items-center gap-2">
                              <Edit3 className="w-3 h-3" />
                              {t('invite.editor')}
                            </div>
                          </SelectItem>
                          <SelectItem value="spectator">
                            <div className="flex items-center gap-2">
                              <Eye className="w-3 h-3" />
                              {t('invite.spectator')}
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
