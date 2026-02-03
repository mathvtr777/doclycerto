import Header from '@/components/Header';
import DocumentCard from '@/components/DocumentCard';
import { documentTypes } from '@/lib/documentTypes';
import { Button } from '@/components/ui/button';
import { ArrowDown, Sparkles, Zap, Clock, FileText } from 'lucide-react';

const Index = () => {
  const scrollToDocuments = () => {
    document.getElementById('documents')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background noise-bg">
      <Header />
      
      {/* Hero Section - pt accounts for fixed header */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-20 relative overflow-hidden">
        {/* Static background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] border border-border/30 rounded-full" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] border border-border/20 rounded-full" />
          <div className="absolute top-1/3 right-1/3 w-[200px] h-[200px] bg-gradient-to-br from-foreground/5 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto max-w-5xl text-center relative z-10">
          <div className="mb-8 animate-fade-in">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground border border-border/50 px-5 py-2.5 bg-secondary/50 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              Gerado por IA em segundos
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-[-0.04em] mb-10 text-foreground leading-[0.85] animate-fade-in">
            <span className="block">Documentos</span>
            <span className="block text-muted-foreground/80 italic font-light tracking-[-0.02em]">profissionais.</span>
          </h1>

          <p className="text-lg md:text-2xl text-muted-foreground mb-14 max-w-2xl mx-auto leading-relaxed font-light animate-fade-in">
            Cartas, bios, apresentações e textos prontos com inteligência artificial. 
            <span className="text-foreground font-medium"> Sem templates. Sem fricção.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center animate-fade-in">
            <Button 
              size="lg" 
              onClick={scrollToDocuments}
              className="text-base px-10 py-7 font-bold hover:scale-105 transition-transform duration-200 shadow-[0_4px_20px_-4px_hsl(var(--foreground)/0.3)] hover:shadow-[0_8px_30px_-4px_hsl(var(--foreground)/0.4)]"
            >
              Começar agora
              <Zap className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <button
          onClick={scrollToDocuments}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer group animate-fade-in"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Explorar</span>
          <ArrowDown className="w-5 h-5 animate-bounce" />
        </button>
      </section>

      {/* Document Types Section */}
      <section id="documents" className="py-32 px-6 border-t border-border/50 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-20">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground mb-6 block">
              Tipos de documento
            </span>
            <h2 className="text-5xl md:text-7xl font-black tracking-[-0.03em] text-foreground mb-6">
              Escolha. Preencha.
              <br />
              <span className="text-muted-foreground/70 italic font-light">Pronto.</span>
            </h2>
            <p className="text-muted-foreground max-w-lg text-lg font-light">
              Selecione o tipo de documento que precisa e deixe a IA fazer o resto.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {documentTypes.map((doc, index) => (
              <DocumentCard key={doc.id} document={doc} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-28 px-6 border-t border-border/50 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {[
              { value: '9', label: 'Tipos de documentos', icon: FileText },
              { value: '30s', label: 'Tempo médio', icon: Clock },
              { value: 'IA', label: 'Tecnologia', icon: Sparkles },
            ].map((stat) => (
              <div
                key={stat.label}
                className="text-center group"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 mb-6 border border-border/50 bg-secondary/50 text-muted-foreground group-hover:bg-foreground group-hover:text-background transition-colors duration-200">
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className="text-5xl md:text-6xl font-black text-foreground mb-3 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground uppercase tracking-[0.2em] font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-16 px-6 bg-secondary/20">
        <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black tracking-[-0.05em]">Docly</span>
            <span className="w-2 h-2 bg-foreground rounded-full" />
          </div>
          <p className="text-sm text-muted-foreground font-light">
            © 2024 Docly. Documentos profissionais com IA.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
