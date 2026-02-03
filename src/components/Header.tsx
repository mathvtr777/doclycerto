import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { Button } from '@/components/ui/button';
import { LogOut, User, Shield } from 'lucide-react';

const Header = () => {
  const { user, signOut, loading } = useAuth();
  const { isAdmin } = useRole();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 animate-fade-in">
      <div className="container mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="group flex items-center gap-2">
          <span className="text-2xl font-black tracking-tighter text-foreground">
            Docly
          </span>
          <span className="w-2 h-2 bg-foreground rounded-full animate-pulse" />
        </Link>
        
        <nav className="flex items-center gap-6">
          <Link 
            to="/#documents"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
          >
            Documentos
          </Link>
          <Link 
            to="/pricing"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
          >
            Preços
          </Link>
          
          {!loading && (
            <>
              {user ? (
                <div className="flex items-center gap-4">
                  {isAdmin && (
                    <Link to="/admin">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-muted-foreground hover:text-foreground"
                      >
                        <Shield className="w-4 h-4" />
                        <span className="hidden sm:inline">Admin</span>
                      </Button>
                    </Link>
                  )}
                  <Link to="/account">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-2 text-muted-foreground hover:text-foreground"
                    >
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline">Conta</span>
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    className="gap-2 text-muted-foreground hover:text-foreground"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Sair</span>
                  </Button>
                </div>
              ) : (
                <Link to="/auth">
                  <Button variant="outline" size="sm" className="font-bold uppercase tracking-wider">
                    Entrar
                  </Button>
                </Link>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
