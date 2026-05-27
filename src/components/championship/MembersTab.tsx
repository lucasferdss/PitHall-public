import { useState } from 'react';
import { useChampionshipMembers } from '@/hooks/useChampionshipMembers';
import { useChampionshipRole } from '@/hooks/useChampionshipRole';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { MoreVertical, Crown, Edit3, Eye, UserMinus, Loader2 } from 'lucide-react';
interface MembersTabProps {
  championshipId: string;
}

type MemberRole = 'owner' | 'editor' | 'spectator';

export function MembersTab({ championshipId }: MembersTabProps) {
  const { members, isLoading, updateRole, removeMember } = useChampionshipMembers(championshipId);
  const { isOwner } = useChampionshipRole(championshipId);
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30"><Crown className="w-3 h-3 mr-1" />Dono</Badge>;
      case 'editor':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Edit3 className="w-3 h-3 mr-1" />Editor</Badge>;
      default:
        return <Badge variant="secondary"><Eye className="w-3 h-3 mr-1" />Espectador</Badge>;
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: MemberRole) => {
    try {
      await updateRole.mutateAsync({ memberId, newRole });
      toast.success(`Papel alterado para ${newRole === 'editor' ? 'Editor' : 'Espectador'}`);
    } catch {
      toast.error('Erro ao alterar papel');
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    try {
      await removeMember.mutateAsync(memberToRemove);
      toast.success('Membro removido do campeonato');
      setMemberToRemove(null);
    } catch {
      toast.error('Erro ao remover membro');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{members.length} membros</p>
      </div>

      {members.map((member) => (
        <Card key={member.id} className="bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={member.profile?.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {member.profile?.name?.charAt(0).toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{member.profile?.name || 'Usuário'}</p>
                  {getRoleBadge(member.member_role)}
                </div>
              </div>

              {isOwner && member.member_role !== 'owner' && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {member.member_role === 'spectator' && (
                      <DropdownMenuItem onClick={() => handleUpdateRole(member.id, 'editor')}>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Promover a Editor
                      </DropdownMenuItem>
                    )}
                    {member.member_role === 'editor' && (
                      <DropdownMenuItem onClick={() => handleUpdateRole(member.id, 'spectator')}>
                        <Eye className="w-4 h-4 mr-2" />
                        Rebaixar a Espectador
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={() => setMemberToRemove(member.id)}
                    >
                      <UserMinus className="w-4 h-4 mr-2" />
                      Remover do campeonato
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      <AlertDialog open={!!memberToRemove} onOpenChange={() => setMemberToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover membro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O membro perderá acesso ao campeonato.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveMember} className="bg-destructive text-destructive-foreground">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
