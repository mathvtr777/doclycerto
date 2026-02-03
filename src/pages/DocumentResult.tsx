import { useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import { ArrowLeft, Check, Copy, Download, RefreshCw, Home } from 'lucide-react';

const DocumentResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { content, title } = location.state || {};

  if (!content) {
    return (
      <div className="min-h-screen bg-background noise-bg">
        <Header />
        <div className="pt-32 px-6 text-center animate-fade-in">
          <p className="text-xl text-foreground mb-6">Nenhum documento gerado.</p>
          <Button onClick={() => navigate('/')}>
            Voltar ao início
          </Button>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Texto copiado para a área de transferência!');
    } catch (error) {
      toast.error('Erro ao copiar texto');
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 25;
    const maxWidth = pageWidth - margin * 2;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(title || 'Documento', margin, margin + 5);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text('Gerado por Docly', margin, margin + 12);
    
    doc.setDrawColor(200);
    doc.line(margin, margin + 18, pageWidth - margin, margin + 18);
    
    doc.setTextColor(0);
    doc.setFontSize(11);
    
    const lines = doc.splitTextToSize(content, maxWidth);
    let y = margin + 28;
    
    lines.forEach((line: string) => {
      if (y > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += 6;
    });

    doc.save(`${title || 'documento'}-docly.pdf`);
    toast.success('PDF baixado com sucesso!');
  };

  const handleRegenerate = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-background noise-bg">
      <Header />
      
      <main className="pt-28 pb-20 px-6">
        <div className="container mx-auto max-w-3xl">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-10 group animate-fade-in"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Voltar ao início
          </button>

          <div className="mb-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-foreground text-background flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Documento gerado
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
              {title}
            </h1>
          </div>
          
          {/* Document Content */}
          <div className="border border-border/50 p-8 md:p-12 mb-8 bg-background relative group animate-fade-in">
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleCopy}
                className="text-muted-foreground hover:text-foreground"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="whitespace-pre-wrap text-foreground leading-relaxed text-base">
              {content}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in">
            <Button 
              onClick={handleCopy} 
              variant="outline" 
              className="h-14 gap-2 border-border/50 hover:border-foreground hover:bg-transparent transition-all"
            >
              <Copy className="w-4 h-4" />
              Copiar
            </Button>
            <Button 
              onClick={handleDownloadPDF} 
              variant="outline" 
              className="h-14 gap-2 border-border/50 hover:border-foreground hover:bg-transparent transition-all"
            >
              <Download className="w-4 h-4" />
              PDF
            </Button>
            <Button 
              onClick={handleRegenerate} 
              variant="outline" 
              className="h-14 gap-2 border-border/50 hover:border-foreground hover:bg-transparent transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Refazer
            </Button>
            <Button 
              onClick={() => navigate('/')} 
              className="h-14 gap-2"
            >
              <Home className="w-4 h-4" />
              Início
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DocumentResult;
