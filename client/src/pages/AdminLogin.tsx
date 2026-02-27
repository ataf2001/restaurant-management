import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ChefHat, Mail, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function AdminLogin() {
  const { lang } = useLanguage();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = trpc.auth.adminLogin.useMutation();
  const utils = trpc.useUtils();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await loginMutation.mutateAsync({ email, password });
      toast.success(lang === 'ar' ? `مرحباً ${result.user.name || ''}` : `Welcome ${result.user.name || ''}`);
      // Use full page reload to ensure cookie is picked up by the auth context
      setTimeout(() => {
        window.location.href = '/admin';
      }, 500);
    } catch (err: any) {
      toast.error(lang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 hero-bg" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-primary/8 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Card */}
        <div className="glass-card rounded-3xl p-8 shadow-2xl border border-primary/10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gold-gradient flex items-center justify-center mx-auto mb-4 shadow-lg">
              <ChefHat className="w-8 h-8 text-background" />
            </div>
            <h1 className="text-2xl font-bold font-serif gold-text">Savoria</h1>
            <p className="text-muted-foreground text-sm mt-1">{t(lang, 'adminLoginTitle')}</p>
          </div>

          {/* Security badge */}
          <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10 mb-6">
            <Shield className="w-4 h-4 text-primary flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              {lang === 'ar' ? 'منطقة محمية - للموظفين المخولين فقط' : 'Protected area - Authorized staff only'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                {t(lang, 'email')}
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@savoria.com"
                className="bg-input border-border/50 focus:border-primary/50 h-12"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                {t(lang, 'password')}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-input border-border/50 focus:border-primary/50 h-12 pe-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full gold-gradient text-background font-bold h-12 rounded-xl text-base"
            >
              {loginMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                  {lang === 'ar' ? 'جاري الدخول...' : 'Logging in...'}
                </span>
              ) : t(lang, 'login')}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            {lang === 'ar' ? 'للمساعدة تواصل مع مدير النظام' : 'Contact system administrator for help'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
