import { useState } from 'react';
import { Link, useLocation, useRoute } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, UtensilsCrossed, Table, Users, Receipt, ShoppingBag,
  ChefHat, LogOut, Menu, X, Globe, ChevronRight
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { t } from '@/lib/i18n';
import { toast } from 'sonner';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, labelAr: 'لوحة التحكم', labelEn: 'Dashboard', exact: true },
  { href: '/admin/dishes', icon: UtensilsCrossed, labelAr: 'الأطباق', labelEn: 'Dishes' },
  { href: '/admin/tables', icon: Table, labelAr: 'الطاولات', labelEn: 'Tables' },
  { href: '/admin/employees', icon: Users, labelAr: 'الموظفون', labelEn: 'Employees' },
  { href: '/admin/orders', icon: ShoppingBag, labelAr: 'الطلبات', labelEn: 'Orders' },
  { href: '/admin/invoices', icon: Receipt, labelAr: 'الفواتير', labelEn: 'Invoices' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { lang, setLang } = useLanguage();
  const { user } = useAuth();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation();
  const utils = trpc.useUtils();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    await utils.auth.me.invalidate();
    toast.success(lang === 'ar' ? 'تم تسجيل الخروج' : 'Logged out');
    window.location.href = '/';
  };

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return location === href;
    return location.startsWith(href) && href !== '/admin' || location === href;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center">
            <ChefHat className="w-5 h-5 text-background" />
          </div>
          <div>
            <p className="font-bold gold-text font-serif">Savoria</p>
            <p className="text-xs text-muted-foreground">{lang === 'ar' ? 'لوحة الإدارة' : 'Admin Panel'}</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
            {user?.name?.[0] || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || 'Admin'}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}>
            <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group ${
              isActive(item.href, item.exact)
                ? 'bg-primary/15 text-primary border border-primary/20'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            }`}>
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
              {isActive(item.href, item.exact) && <ChevronRight className="w-4 h-4 ms-auto opacity-60" />}
            </div>
          </Link>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-border/50 space-y-2">
        <button
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
        >
          <Globe className="w-5 h-5" />
          <span className="text-sm">{lang === 'ar' ? 'English' : 'العربية'}</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">{t(lang, 'logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-e border-border/50 bg-sidebar flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed start-0 top-0 bottom-0 w-72 bg-sidebar border-e border-border/50 z-50 lg:hidden flex flex-col"
            >
              <button onClick={() => setSidebarOpen(false)} className="absolute top-4 end-4 p-2 rounded-lg hover:bg-white/5">
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-border/50 bg-sidebar/50 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-white/5">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold gold-text font-serif">Savoria Admin</span>
          <div className="w-9" />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
