import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, MessageCircle, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Support() {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title={t('support.title')} backTo="/app/profile" />
      <div className="p-4 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{t('support.helpCenter')}</CardTitle>
            <CardDescription>
              {t('support.needHelp')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.open('mailto:pithallsuporte@gmail.com', '_blank')}
            >
              <Mail className="w-4 h-4 mr-2" />
              {t('support.sendEmail')}
              <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
            </Button>

            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => window.open('https://wa.me/5534999062105', '_blank')}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              {t('support.whatsapp')}
              <ExternalLink className="w-3 h-3 ml-auto opacity-50" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('support.faq')}</CardTitle>
            <CardDescription>
              {t('support.faqDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">{t('support.howToCreate')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('support.howToCreateAnswer')}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">{t('support.howToInvite')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('support.howToInviteAnswer')}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">{t('support.howToAddResults')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('support.howToAddResultsAnswer')}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">{t('support.howToAddDrivers')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('support.howToAddDriversAnswer')}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('support.aboutPithall')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              {t('support.aboutText')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('support.version')}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
