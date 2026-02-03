import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { supabase } from '@/integrations/supabase/client';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  CreditCard, 
  Settings, 
  LogOut, 
  Search, 
  Bell,
  Menu
} from 'lucide-react';
import { toast } from 'sonner';

interface UserWithRole {
  id: string;
  full_name: string | null;
  created_at: string;
  roles: string[];
}

interface DocumentGeneration {
  id: string;
  user_id: string;
  document_type: string;
  document_title: string;
  status: string;
  created_at: string;
  user_name?: string;
}

interface Stats {
  totalUsers: number;
  totalDocuments: number;
  weeklyRevenue: number;
}

type NavSection = 'overview' | 'users' | 'documents' | 'subscriptions' | 'settings';

const Admin = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useRole();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [documents, setDocuments] = useState<DocumentGeneration[]>([]);
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalDocuments: 0, weeklyRevenue: 0 });
  const [loadingData, setLoadingData] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authLoading && !roleLoading) {
      if (!user) {
        navigate('/auth');
      } else if (!isAdmin) {
        toast.error('Acesso negado. Apenas administradores.');
        navigate('/');
      }
    }
  }, [user, isAdmin, authLoading, roleLoading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!isAdmin) return;

      try {
        // Fetch profiles
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, full_name, created_at')
          .order('created_at', { ascending: false });

        if (profilesError) throw profilesError;

        // Fetch roles
        const { data: roles, error: rolesError } = await supabase
          .from('user_roles')
          .select('user_id, role');

        if (rolesError) throw rolesError;

        // Fetch document generations
        const { data: docs, error: docsError } = await supabase
          .from('document_generations')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

        if (docsError) throw docsError;

        // Combine user data
        const usersWithRoles: UserWithRole[] = (profiles || []).map(profile => {
          const userRoles = (roles || [])
            .filter(r => r.user_id === profile.user_id)
            .map(r => r.role);

          return {
            id: profile.user_id,
            full_name: profile.full_name,
            created_at: profile.created_at,
            roles: userRoles,
          };
        });

        // Map user names to documents
        const docsWithNames: DocumentGeneration[] = (docs || []).map(doc => {
          const userProfile = profiles?.find(p => p.user_id === doc.user_id);
          return {
            ...doc,
            user_name: userProfile?.full_name || 'Usuário desconhecido',
          };
        });

        setUsers(usersWithRoles);
        setDocuments(docsWithNames);
        setStats({
          totalUsers: usersWithRoles.length,
          totalDocuments: docs?.length || 0,
          weeklyRevenue: 0, // Será implementado com pagamentos
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Erro ao carregar dados');
      } finally {
        setLoadingData(false);
      }
    };

    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const toggleAdminRole = async (userId: string, currentRoles: string[]) => {
    const hasAdmin = currentRoles.includes('admin');

    try {
      if (hasAdmin) {
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', 'admin');

        if (error) throw error;
        toast.success('Role de admin removida');
      } else {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role: 'admin' });

        if (error) throw error;
        toast.success('Role de admin adicionada');
      }

      setUsers(prev =>
        prev.map(u => {
          if (u.id === userId) {
            return {
              ...u,
              roles: hasAdmin
                ? u.roles.filter(r => r !== 'admin')
                : [...u.roles, 'admin'],
            };
          }
          return u;
        })
      );
    } catch (error) {
      console.error('Error toggling role:', error);
      toast.error('Erro ao alterar role');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return '';
      case 'pending':
        return 'bg-foreground text-background';
      case 'error':
        return 'italic';
      default:
        return '';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Concluído';
      case 'pending':
        return 'Pendente';
      case 'error':
        return 'Erro';
      default:
        return status;
    }
  };

  // Filter data based on search
  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.roles.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredDocuments = documents.filter(d =>
    d.document_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.document_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const navItems = [
    { id: 'overview' as NavSection, label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'users' as NavSection, label: 'Usuários', icon: Users },
    { id: 'documents' as NavSection, label: 'Documentos', icon: FileText },
    { id: 'subscriptions' as NavSection, label: 'Assinaturas', icon: CreditCard },
    { id: 'settings' as NavSection, label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'} flex-shrink-0 border-r border-foreground bg-background flex flex-col justify-between transition-all duration-300`}>
        <div className="flex flex-col">
          {/* Brand */}
          <div className="p-8 border-b border-foreground flex items-center gap-3">
            <div className="w-8 h-8 bg-foreground flex items-center justify-center">
              <FileText className="w-5 h-5 text-background" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter uppercase">Docly Admin</h1>
              <p className="text-[10px] font-medium tracking-widest uppercase opacity-50">v1.0.2</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col mt-4">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-4 px-8 py-4 text-left transition-colors ${
                  activeSection === item.id
                    ? 'bg-foreground text-background'
                    : 'hover:bg-foreground/5'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-tight">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Logout */}
        <div className="border-t border-foreground">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-4 px-8 py-6 w-full text-left hover:bg-foreground hover:text-background transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-tight">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 border-b border-foreground flex items-center justify-between px-10 bg-background flex-shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hover:opacity-70 transition-opacity"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-black uppercase tracking-tighter">
              {navItems.find(n => n.id === activeSection)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 opacity-60" />
              </div>
              <input
                type="text"
                placeholder="BUSCAR..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-foreground bg-transparent py-2 pl-10 pr-4 text-xs font-bold uppercase tracking-widest focus:ring-0 focus:outline-none w-64"
              />
            </div>
            <div className="flex items-center gap-4">
              <button className="w-10 h-10 border border-foreground flex items-center justify-center hover:bg-foreground hover:text-background transition-colors">
                <Bell className="w-4 h-4" />
              </button>
              <div className="w-10 h-10 border border-foreground bg-foreground flex items-center justify-center text-background font-black text-sm">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-10 space-y-10 flex-1">
          {loadingData ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-6 h-6 border-2 border-foreground border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <>
                  {/* Stats Grid */}
                  <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="border border-foreground p-8 flex flex-col gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Total de Usuários</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black">{stats.totalUsers}</span>
                      </div>
                    </div>
                    <div className="border border-foreground p-8 flex flex-col gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Documentos Gerados</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black">{stats.totalDocuments}</span>
                      </div>
                    </div>
                    <div className="border border-foreground p-8 flex flex-col gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Receita Semanal</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black">R$ {stats.weeklyRevenue.toLocaleString('pt-BR')}</span>
                      </div>
                    </div>
                  </section>

                  {/* Recent Activities Table */}
                  <section className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black uppercase tracking-tighter">Atividades Recentes</h3>
                      <button 
                        onClick={() => setActiveSection('documents')}
                        className="border border-foreground px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-foreground hover:text-background transition-all"
                      >
                        Ver Todos
                      </button>
                    </div>
                    <div className="border border-foreground bg-background">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-foreground">
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Documento</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Usuário</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Data</th>
                            <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {documents.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-10 text-center opacity-60">
                                Nenhum documento gerado ainda
                              </td>
                            </tr>
                          ) : (
                            documents.slice(0, 5).map((doc, idx) => (
                              <tr 
                                key={doc.id} 
                                className={`${idx < Math.min(documents.length, 5) - 1 ? 'border-b border-foreground' : ''} hover:bg-foreground/5 transition-colors`}
                              >
                                <td className="p-4 text-sm font-bold uppercase tracking-tight">{doc.document_title}</td>
                                <td className="p-4 text-sm opacity-70">{doc.user_name}</td>
                                <td className="p-4 text-sm opacity-70">{formatDate(doc.created_at)}</td>
                                <td className="p-4 text-right">
                                  <span className={`inline-block border border-foreground px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getStatusStyle(doc.status)}`}>
                                    {getStatusLabel(doc.status)}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}

              {activeSection === 'users' && (
                <section className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black uppercase tracking-tighter">
                      Gerenciar Usuários ({filteredUsers.length})
                    </h3>
                  </div>
                  <div className="border border-foreground bg-background">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-foreground">
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Nome</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Criado em</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Roles</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="p-10 text-center opacity-60">
                              Nenhum usuário encontrado
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u, idx) => (
                            <tr 
                              key={u.id} 
                              className={`${idx < filteredUsers.length - 1 ? 'border-b border-foreground' : ''} hover:bg-foreground/5 transition-colors`}
                            >
                              <td className="p-4 text-sm font-bold">{u.full_name || 'Sem nome'}</td>
                              <td className="p-4 text-sm opacity-70">
                                {new Date(u.created_at).toLocaleDateString('pt-BR')}
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2">
                                  {u.roles.map(role => (
                                    <span 
                                      key={role} 
                                      className={`inline-block border border-foreground px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                                        role === 'admin' ? 'bg-foreground text-background' : ''
                                      }`}
                                    >
                                      {role}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => toggleAdminRole(u.id, u.roles)}
                                  disabled={u.id === user?.id}
                                  className={`border border-foreground px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                                    u.roles.includes('admin')
                                      ? 'hover:bg-red-500 hover:border-red-500 hover:text-white'
                                      : 'hover:bg-foreground hover:text-background'
                                  }`}
                                >
                                  {u.roles.includes('admin') ? 'Remover Admin' : 'Tornar Admin'}
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {activeSection === 'documents' && (
                <section className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black uppercase tracking-tighter">
                      Todos os Documentos ({filteredDocuments.length})
                    </h3>
                  </div>
                  <div className="border border-foreground bg-background">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-foreground">
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Documento</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Tipo</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Usuário</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60">Data</th>
                          <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-60 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredDocuments.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-10 text-center opacity-60">
                              Nenhum documento gerado ainda
                            </td>
                          </tr>
                        ) : (
                          filteredDocuments.map((doc, idx) => (
                            <tr 
                              key={doc.id} 
                              className={`${idx < filteredDocuments.length - 1 ? 'border-b border-foreground' : ''} hover:bg-foreground/5 transition-colors`}
                            >
                              <td className="p-4 text-sm font-bold">{doc.document_title}</td>
                              <td className="p-4 text-sm opacity-70 uppercase">{doc.document_type}</td>
                              <td className="p-4 text-sm opacity-70">{doc.user_name}</td>
                              <td className="p-4 text-sm opacity-70">{formatDate(doc.created_at)}</td>
                              <td className="p-4 text-right">
                                <span className={`inline-block border border-foreground px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getStatusStyle(doc.status)}`}>
                                  {getStatusLabel(doc.status)}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {activeSection === 'subscriptions' && (
                <section className="flex flex-col gap-6">
                  <h3 className="text-lg font-black uppercase tracking-tighter">Assinaturas</h3>
                  <div className="border border-foreground p-10 text-center">
                    <p className="opacity-60">Integração de pagamentos em desenvolvimento...</p>
                  </div>
                </section>
              )}

              {activeSection === 'settings' && (
                <section className="flex flex-col gap-6">
                  <h3 className="text-lg font-black uppercase tracking-tighter">Configurações</h3>
                  <div className="border border-foreground p-10 text-center">
                    <p className="opacity-60">Configurações em desenvolvimento...</p>
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-auto p-10 border-t border-foreground flex justify-between items-center text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">
          <span>© 2024 Docly Systems Inc.</span>
          <div className="flex gap-4">
            <Link to="#" className="hover:underline">Privacidade</Link>
            <Link to="#" className="hover:underline">Termos</Link>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Admin;
