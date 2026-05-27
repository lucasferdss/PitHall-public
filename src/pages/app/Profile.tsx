import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useSession } from '@/hooks/useSession';
import { useProfile } from '@/hooks/useProfile';
import { useChampionshipAuth } from '@/hooks/useChampionshipAuth';
import { toast } from 'sonner';
import { Loader2, LogOut, User, Users, ChevronRight, Lock, Eye, EyeOff, HelpCircle, Accessibility } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/client';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Profile() {
  const navigate = useNavigate();
  const { user, signOut } = useSession();
  const { profile, isLoading, updateProfile } = useProfile();
  const { hasActiveChampionship, isOwner } = useChampionshipAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error(t('profile.enterYourName'));
      return;
    }

    try {
      await updateProfile.mutateAsync({ name: name.trim() });
      toast.success(t('profile.profileUpdated'));
      setEditing(false);
    } catch (error) {
      toast.error(t('toast.errorUpdatingProfile'));
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast.success(t('toast.goodbye'));
    navigate('/login');
  };

  const startEditing = () => {
    setName(profile?.name || '');
    setEditing(true);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error(t('profile.passwordMustBe6'));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t('profile.passwordsDoNotMatch'));
      return;
    }

    setSavingPassword(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        toast.error(t('toast.errorChangingPassword'));
        return;
      }

      toast.success(t('profile.passwordChangedSuccess'));
      setChangingPassword(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error(t('toast.errorChangingPassword'));
    } finally {
      setSavingPassword(false);
    }
  };

  const startChangingPassword = () => {
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setChangingPassword(true);
  };

  return (
    <div>
      <AppHeader title={t('profile.title')} />
      <div className="p-4 space-y-4">
        <Card>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex flex-col items-center gap-4">
                <Skeleton className="w-20 h-20 rounded-full" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                    {profile?.name ? getInitials(profile.name) : <User className="w-8 h-8" />}
                  </AvatarFallback>
                </Avatar>
                {editing ? (
                  <div className="w-full space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t('auth.name')}</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('profile.yourName')}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => setEditing(false)}
                      >
                        {t('common.cancel')}
                      </Button>
                      <Button 
                        className="flex-1"
                        onClick={handleSave}
                        disabled={updateProfile.isPending}
                      >
                        {updateProfile.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          t('common.save')
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="text-center">
                      <h2 className="text-xl font-bold">{profile?.name}</h2>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                    <Button variant="outline" onClick={startEditing}>
                      {t('profile.editProfile')}
                    </Button>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="w-4 h-4" />
              {t('profile.changePassword')}
            </CardTitle>
            <CardDescription className="text-xs">
              {changingPassword ? t('profile.typeNewPassword') : t('profile.changePasswordDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {changingPassword ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm">{t('profile.newPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t('profile.passwordMinLength')}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm">{t('profile.confirmNewPassword')}</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('profile.typePasswordAgain')}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-sm text-destructive">{t('profile.passwordsDoNotMatch')}</p>
                )}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setChangingPassword(false)}
                    disabled={savingPassword}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={handleChangePassword}
                    disabled={savingPassword || newPassword !== confirmPassword || newPassword.length < 6}
                  >
                    {savingPassword ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      t('profile.savePassword')
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="w-full"
                onClick={startChangingPassword}
              >
                {t('profile.changePassword')}
              </Button>
            )}
          </CardContent>
        </Card>
        {hasActiveChampionship && isOwner && (
          <Card>
            <CardContent className="p-2">
              <Button 
                variant="ghost" 
                className="w-full justify-between"
                onClick={() => navigate('/app/invite')}
              >
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {t('profile.invitePeople')}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </Button>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardContent className="p-2">
            <Button 
              variant="ghost" 
              className="w-full justify-between py-3"
              onClick={() => navigate('/app/accessibility')}
            >
              <span className="flex items-center gap-2">
                <Accessibility className="w-4 h-4" />
                {t('profile.accessibility')}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-2">
            <Button 
              variant="ghost" 
              className="w-full justify-between py-3"
              onClick={() => navigate('/app/support')}
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                {t('profile.support')}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-2">
            <Button 
              variant="ghost" 
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              {t('auth.logout')}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
