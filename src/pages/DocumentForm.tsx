import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocumentById } from '@/lib/documentTypes';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { toast } from 'sonner';
import { ArrowLeft, Loader2, Sparkles, Lock } from 'lucide-react';

const DocumentForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isActive: hasActiveSubscription, loading: subscriptionLoading } = useSubscription();
  const document = getDocumentById(id || '');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      toast.error('Você precisa estar logado para usar esta ferramenta.');
      navigate('/auth', { state: { returnTo: `/document/${id}` } });
    }
  }, [user, authLoading, navigate, id]);

  // Show loading while checking auth or subscription
  if (authLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen bg-background noise-bg">
        <Header />
        <div className="pt-32 px-6 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Don't render form if not authenticated
  if (!user) {
    return null;
  }

  // Show paywall if no active subscription
  if (!hasActiveSubscription) {
    return (
      <div className="min-h-screen bg-background noise-bg">
        <Header />
        <main className="pt-28 pb-20 px-6">
          <div className="container mx-auto max-w-lg text-center animate-fade-in">
            <div className="border border-foreground bg-background p-10 shadow-[8px_8px_0px_0px_hsl(var(--foreground))]">
              <Lock className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
              <h1 className="text-3xl font-black uppercase tracking-tight mb-4 text-foreground">
                Acesso Bloqueado
              </h1>
              <p className="text-muted-foreground mb-8">
                Você precisa de uma assinatura ativa para gerar documentos com IA.
              </p>
              <Button 
                onClick={() => navigate('/pricing')}
                className="w-full h-14 text-base font-black uppercase tracking-widest"
              >
                Ver Planos
              </Button>
              <button 
                onClick={() => navigate('/')}
                className="mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Voltar ao início
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-background noise-bg">
        <Header />
        <div className="pt-32 px-6 text-center animate-fade-in">
          <p className="text-xl text-foreground mb-6">Documento não encontrado.</p>
          <Button onClick={() => navigate('/')}>
            Voltar ao início
          </Button>
        </div>
      </div>
    );
  }

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('generate-document', {
        body: {
          documentType: document.id,
          documentTitle: document.title,
          formData,
        },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const generatedContent = response.data?.content;
      
      if (generatedContent) {
        // Registrar geração do documento no banco
        await supabase.from('document_generations').insert({
          user_id: user.id,
          document_type: document.id,
          document_title: document.title,
          status: 'completed',
        });

        navigate('/result', { 
          state: { 
            content: generatedContent, 
            title: document.title 
          } 
        });
      } else {
        throw new Error('Nenhum conteúdo gerado');
      }
    } catch (error) {
      console.error('Error generating document:', error);
      
      // Registrar erro na geração
      if (user) {
        await supabase.from('document_generations').insert({
          user_id: user.id,
          document_type: document.id,
          document_title: document.title,
          status: 'error',
        });
      }
      
      toast.error('Erro ao gerar documento. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background noise-bg">
      <Header />
      
      <main className="pt-28 pb-20 px-6">
        <div className="container mx-auto max-w-2xl">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-10 group animate-fade-in"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Voltar
          </button>

          <div className="animate-fade-in">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground mb-4 block">
              Formulário
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3 text-foreground">
              {document.title}
            </h1>
            <p className="text-muted-foreground mb-12">{document.description}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
            {document.fields.map((field, index) => (
              <div 
                key={field.name} 
                className="space-y-3"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Label htmlFor={field.name} className="text-foreground font-medium text-sm uppercase tracking-wider">
                  {field.label}
                  {field.required && <span className="text-muted-foreground ml-1">*</span>}
                </Label>
                
                {field.type === 'text' && (
                  <Input
                    id={field.name}
                    type="text"
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    className="bg-background border-border/50 focus:border-foreground transition-colors h-12 text-base"
                  />
                )}
                
                {field.type === 'textarea' && (
                  <Textarea
                    id={field.name}
                    placeholder={field.placeholder}
                    required={field.required}
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    className="bg-background border-border/50 focus:border-foreground transition-colors min-h-[140px] text-base resize-none"
                  />
                )}
                
                {field.type === 'select' && field.options && (
                  <Select
                    required={field.required}
                    value={formData[field.name] || ''}
                    onValueChange={(value) => handleInputChange(field.name, value)}
                  >
                    <SelectTrigger className="bg-background border-border/50 focus:border-foreground transition-colors h-12">
                      <SelectValue placeholder="Selecione uma opção" />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}

            <div className="pt-6">
              <Button 
                type="submit" 
                size="lg" 
                className="w-full h-14 text-base font-semibold hover:scale-[1.02] transition-transform"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Gerando documento...
                  </span>
                ) : (
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    Gerar com IA
                  </span>
                )}
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-4">
                Seu documento será gerado em segundos
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default DocumentForm;
