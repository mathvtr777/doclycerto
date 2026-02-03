import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const KIRVANO_CHECKOUT_URL = 'https://pay.kirvano.com/d63f91f4-1480-4f77-8c0f-87b230900392';

const Pricing = () => {
  const handleSubscribe = () => {
    window.open(KIRVANO_CHECKOUT_URL, '_blank');
  };

  return (
    <div className="min-h-screen bg-background noise-bg">
      <Header />
      
      <main className="pt-28 pb-20 px-6">
        <div className="container mx-auto max-w-4xl">
          {/* Headline */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-4 text-foreground leading-none">
              Planos simples e transparentes
            </h1>
            <p className="text-muted-foreground text-lg font-medium">
              A ferramenta definitiva para geração de documentos com IA.
            </p>
          </div>

          {/* Pricing Card */}
          <div className="max-w-[460px] mx-auto border border-foreground bg-background p-10 md:p-14 shadow-[12px_12px_0px_0px_hsl(var(--foreground))] animate-fade-in">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
                  O Essencial
                </span>
                <h2 className="text-2xl font-bold uppercase text-foreground">
                  Plano Semanal
                </h2>
              </div>

              <div className="flex flex-col items-start">
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl md:text-7xl font-black tracking-tighter text-foreground">
                    R$ 9,90
                  </span>
                </div>
                <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground mt-1">
                  por semana
                </span>
              </div>

              {/* Divider */}
              <div className="h-px w-full bg-border" />

              {/* Benefits */}
              <div className="flex flex-col gap-5">
                {[
                  'Acesso total à IA',
                  'Documentos ilimitados',
                  'Exportação em PDF',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-center gap-4">
                    <Check className="w-5 h-5 text-foreground" strokeWidth={3} />
                    <span className="text-sm font-bold uppercase tracking-tight text-foreground">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <Button 
                className="w-full h-16 text-base font-black uppercase tracking-[0.2em] hover:bg-transparent hover:text-foreground border border-transparent hover:border-foreground transition-all duration-300"
                onClick={handleSubscribe}
              >
                Assinar Agora
              </Button>

              <p className="text-[10px] text-center uppercase tracking-widest text-muted-foreground/50">
                Cancele a qualquer momento. Sem taxas ocultas.
              </p>
            </div>
          </div>

          {/* Social Proof */}
          <div className="mt-20 flex flex-wrap justify-center gap-8 opacity-30 pointer-events-none animate-fade-in">
            <span className="font-black italic text-xl text-foreground">FINANCE</span>
            <span className="font-black italic text-xl text-foreground">TECHCORP</span>
            <span className="font-black italic text-xl text-foreground">LEGAL.IO</span>
            <span className="font-black italic text-xl text-foreground">STARTUP</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 px-6">
        <div className="container mx-auto max-w-4xl flex flex-col items-center gap-8">
          <div className="flex flex-wrap justify-center gap-12">
            <a className="text-xs font-black uppercase tracking-widest hover:underline text-foreground" href="#">
              Termos de Uso
            </a>
            <a className="text-xs font-black uppercase tracking-widest hover:underline text-foreground" href="#">
              Privacidade
            </a>
            <a className="text-xs font-black uppercase tracking-widest hover:underline text-foreground" href="#">
              Contato
            </a>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-4 h-4 bg-foreground" />
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              © 2024 Docly. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;
