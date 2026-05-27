import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Languages, Palette } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Accessibility() {
  const { language, setLanguage: setContextLanguage, t } = useLanguage();
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
  }, []);

  const handleLanguageChange = (value: string) => {
    setContextLanguage(value as 'pt-BR' | 'en' | 'es');
  };

  const handleThemeChange = (value: string) => {
    setTheme(value);
    localStorage.setItem('theme', value);
    
    if (value === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (value === 'light') {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader title={t('accessibility.title')} backTo="/app/profile" />
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('accessibility.preferences')}</CardTitle>
            <CardDescription>
              {t('accessibility.customizeExperience')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4" />
                <Label className="text-sm font-semibold">{t('accessibility.language')}</Label>
              </div>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t('accessibility.selectLanguage')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                <Label className="text-sm font-semibold">{t('accessibility.theme')}</Label>
              </div>
              <Select value={theme} onValueChange={handleThemeChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t('accessibility.selectTheme')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">{t('accessibility.dark')}</SelectItem>
                  <SelectItem value="light">{t('accessibility.light')}</SelectItem>
                  <SelectItem value="auto">{t('accessibility.auto')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('accessibility.info')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {t('accessibility.infoText')}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

