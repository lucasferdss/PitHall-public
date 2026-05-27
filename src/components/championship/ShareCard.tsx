import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Copy, Share2, Check } from 'lucide-react';

interface ShareCardProps {
  joinCode: string;
  championshipTitle: string;
}

export function ShareCard({ joinCode, championshipTitle }: ShareCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinCode);
      setCopied(true);
      toast.success('Código copiado!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Erro ao copiar código');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: championshipTitle,
      text: `Entre no campeonato "${championshipTitle}" usando o código: ${joinCode}`,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.text);
        toast.success('Link copiado para compartilhar!');
      }
    } catch {
    }
  };

  return (
    <Card className="bg-card/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Share2 className="w-4 h-4 text-primary" />
          Convidar participantes
        </CardTitle>
        <CardDescription>
          Compartilhe o código abaixo para convidar pessoas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-muted/50 rounded-lg p-3 text-center">
            <span className="text-2xl font-mono font-bold tracking-[0.3em] text-primary">
              {joinCode}
            </span>
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleCopy}
            className="shrink-0"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleShare}
            className="shrink-0"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
