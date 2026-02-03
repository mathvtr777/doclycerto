import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Copy, Check, X } from 'lucide-react';
import pixQrCode from '@/assets/pix-qrcode.jpeg';

interface PixCheckoutProps {
  isOpen: boolean;
  onClose: () => void;
  value: number; // in centavos
  planName: string;
}

// PIX code estático para pagamento
const STATIC_PIX_CODE = "00020101021126330014br.gov.bcb.pix01110178603945152040000530398654049.905802BR5925MATHEUS VITOR DA SILVA SO6009SAO PAULO622905251KGGG9S5D251MYW1WG5SAGM926304F867";

const PixCheckout = ({ isOpen, onClose, value, planName }: PixCheckoutProps) => {
  const [showQrCode, setShowQrCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShowQrCode = () => {
    setShowQrCode(true);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(STATIC_PIX_CODE);
      setCopied(true);
      toast.success('Código PIX copiado!');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error('Erro ao copiar código');
    }
  };

  const handleClose = () => {
    setShowQrCode(false);
    setCopied(false);
    onClose();
  };

  const formatValue = (centavos: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(centavos / 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md border-foreground bg-background">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground">
            {showQrCode ? 'Pagamento PIX' : 'Confirmar Assinatura'}
          </DialogTitle>
        </DialogHeader>

        {!showQrCode ? (
          <div className="flex flex-col gap-6 py-4">
            <div className="border border-border p-6">
              <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Plano selecionado
              </p>
              <p className="text-xl font-black text-foreground">{planName}</p>
              <p className="text-3xl font-black text-foreground mt-2">
                {formatValue(value)}
              </p>
            </div>

            <Button
              onClick={handleShowQrCode}
              className="w-full h-14 text-base font-black uppercase tracking-widest"
            >
              Pagar com PIX
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Ao prosseguir, você concorda com os termos de uso.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-4">
            {/* QR Code */}
            <div className="bg-white p-4 border border-border">
              <img
                src={pixQrCode}
                alt="QR Code PIX"
                className="w-48 h-48"
              />
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Valor</p>
              <p className="text-2xl font-black text-foreground">
                {formatValue(value)}
              </p>
            </div>

            {/* Copy Code Button */}
            <Button
              variant="outline"
              onClick={handleCopyCode}
              className="w-full h-12 gap-2 border-foreground hover:bg-foreground hover:text-background"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Código Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar Código PIX
                </>
              )}
            </Button>

            <div className="text-center space-y-2">
              <p className="text-xs text-muted-foreground">
                Escaneie o QR Code ou copie o código para pagar
              </p>
            </div>

            <Button
              variant="ghost"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4 mr-2" />
              Fechar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PixCheckout;
