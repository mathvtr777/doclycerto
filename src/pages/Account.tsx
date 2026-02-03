import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, User, CreditCard, FileText, LogOut, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface DocumentGeneration {
  id: string;
  document_type: string;
  document_title: string;
  status: string;
  created_at: string;
}

const Account = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
  const { subscription, isActive, loading: subscriptionLoading } = useSubscription();
  const [documents, setDocuments] = useState<DocumentGeneration[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('document_generations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setDocuments(data);
      }
      setLoadingDocs(false);
    };

    if (user) {
      fetchDocuments();
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    toast.success('Você saiu da sua conta');
    navigate('/');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDaysRemaining = (expiresAt: string | null) => {
    if (!expiresAt) return null;
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = Math.ceil((expires.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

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

  if (!user) return null;

  const daysRemaining = subscription?.expires_at ? getDaysRemaining(subscription.expires_at) : null;

  return (
    <div className="min-h-screen bg-background noise-bg">
      <Header />
      
      <main className="pt-28 pb-20 px-6">
        <div className="container mx-auto max-w-3xl">
          <div className="animate-fade-in">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground mb-4 block">
              Minha Conta
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-12 text-foreground">
              Configurações
            </h1>
          </div>

          <div className="space-y-8">
            {/* Profile Section */}
            <div className="border border-border bg-background p-6 animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-foreground text-background flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tight text-foreground">
                    Perfil
                  </h2>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={handleSignOut}
                className="gap-2 border-border hover:border-foreground"
              >
                <LogOut className="w-4 h-4" />
                Sair da conta
              </Button>
            </div>

            {/* Subscription Section */}
            <div className="border border-border bg-background p-6 animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-foreground text-background flex items-center justify-center">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tight text-foreground">
                    Assinatura
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Gerencie seu plano
                  </p>
                </div>
              </div>

              {isActive && subscription ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="font-bold text-foreground">Plano Ativo</span>
                  </div>
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-border">
                      <span className="text-muted-foreground">Status</span>
                      <span className="font-medium text-foreground uppercase">{subscription.status}</span>
                    </div>
                    {subscription.paid_at && (
                      <div className="flex justify-between py-2 border-b border-border">
                        <span className="text-muted-foreground">Pago em</span>
                        <span className="font-medium text-foreground">{formatDate(subscription.paid_at)}</span>
                      </div>
                    )}
                    {subscription.expires_at && (
                      <div className="flex justify-between py-2 border-b border-border">
                        <span className="text-muted-foreground">Expira em</span>
                        <span className="font-medium text-foreground">
                          {formatDate(subscription.expires_at)}
                          {daysRemaining !== null && daysRemaining > 0 && (
                            <span className="text-muted-foreground ml-2">
                              ({daysRemaining} dias restantes)
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-muted-foreground" />
                    <span className="font-bold text-foreground">Sem assinatura ativa</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Assine para ter acesso ilimitado às ferramentas de IA.
                  </p>
                  <Button onClick={() => navigate('/pricing')} className="gap-2">
                    <CreditCard className="w-4 h-4" />
                    Ver Planos
                  </Button>
                </div>
              )}
            </div>

            {/* Documents History Section */}
            <div className="border border-border bg-background p-6 animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-foreground text-background flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tight text-foreground">
                    Histórico
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Últimos documentos gerados
                  </p>
                </div>
              </div>

              {loadingDocs ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between py-3 border-b border-border last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        {doc.status === 'completed' ? (
                          <CheckCircle className="w-4 h-4 text-primary" />
                        ) : (
                          <Clock className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {doc.document_title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(doc.created_at)}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">
                        {doc.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhum documento gerado ainda.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Account;
