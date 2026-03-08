import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { LogIn, UserPlus, KeyRound } from 'lucide-react';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/', { replace: true });
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate('/', { replace: true });
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;

        // If user provided an invite code (household ID), join that household instead
        if (inviteCode.trim() && data.user) {
          const { error: joinError } = await supabase
            .from('household_members')
            .insert({ household_id: inviteCode.trim(), user_id: data.user.id, role: 'member' });
          
          if (joinError) {
            toast({
              title: 'Código de invitación no válido',
              description: 'Se ha creado un hogar nuevo para ti.',
              variant: 'destructive',
            });
          } else {
            // Delete the auto-created household
            const { data: autoHousehold } = await supabase
              .from('household_members')
              .select('household_id')
              .eq('user_id', data.user.id)
              .neq('household_id', inviteCode.trim());
            
            if (autoHousehold && autoHousehold.length > 0) {
              await supabase
                .from('households')
                .delete()
                .eq('id', autoHousehold[0].household_id);
            }
          }
        }

        toast({
          title: 'Cuenta creada',
          description: 'Revisa tu email para confirmar la cuenta.',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-display font-bold tracking-tight">MisCuentas</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {isLogin ? 'Inicia sesión para continuar' : 'Crea una cuenta nueva'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="bg-card border-border"
          />
          <Input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
            className="bg-card border-border"
          />

          {!isLogin && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowInvite(!showInvite)}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <KeyRound className="w-3 h-3" />
                {showInvite ? 'Ocultar código de invitación' : '¿Tienes código de invitación?'}
              </button>
              {showInvite && (
                <Input
                  placeholder="Código de invitación (opcional)"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value)}
                  className="bg-card border-border text-sm"
                />
              )}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {isLogin ? <LogIn className="w-4 h-4 mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
            {loading ? 'Cargando...' : isLogin ? 'Iniciar sesión' : 'Registrarse'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary hover:underline font-medium"
          >
            {isLogin ? 'Regístrate' : 'Inicia sesión'}
          </button>
        </p>
      </div>
    </div>
  );
}
