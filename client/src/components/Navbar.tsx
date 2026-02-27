import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ShoppingCart, Menu, X, Globe, ChefHat } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { t } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { lang, setLang, isRTL } = useLanguage();
  const { totalItems } = useCart();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t(lang, 'home') },
    { href: '/menu', label: t(lang, 'menu') },
    { href: '/reservations', label: t(lang, 'reservations') },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 nav-blur">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg gold-gradient flex items-center justify-center shadow-lg">
              <ChefHat className="w-5 h-5 text-background" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-bold gold-text font-serif">Savoria</span>
              <span className="text-xs text-muted-foreground block leading-none">
                {lang === 'ar' ? 'مطعم' : 'Restaurant'}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href}>
                <button className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location === link.href
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}>
                  {link.label}
                </button>
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            {/* Cart */}
            <Link href="/cart">
              <button className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </button>
            </Link>

            {/* Admin Login */}
            <Link href="/admin/login">
              <Button variant="outline" size="sm" className="hidden sm:flex border-primary/40 text-primary hover:bg-primary/10 hover:text-primary">
                {t(lang, 'adminLogin')}
              </Button>
            </Link>

            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/50"
          >
            <div className="container py-4 flex flex-col gap-2">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                  <button className={`w-full text-start px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    location === link.href ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }`}>
                    {link.label}
                  </button>
                </Link>
              ))}
              <Link href="/admin/login" onClick={() => setMobileOpen(false)}>
                <button className="w-full text-start px-4 py-3 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-all">
                  {t(lang, 'adminLogin')}
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
