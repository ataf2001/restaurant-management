import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Clock, UtensilsCrossed, ChevronDown, Award, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

export default function Home() {
  const { lang, isRTL } = useLanguage();
  const { data: dishes } = trpc.dishes.list.useQuery({ categoryId: undefined });
  const featuredDishes = dishes?.filter(d => d.isAvailable).slice(0, 3) || [];

  const stats = [
    { icon: UtensilsCrossed, value: '200+', label: lang === 'ar' ? 'طبق شهي' : 'Delicious Dishes' },
    { icon: Users, value: '50K+', label: lang === 'ar' ? 'زبون سعيد' : 'Happy Customers' },
    { icon: Award, value: '15+', label: lang === 'ar' ? 'جائزة مطعم' : 'Restaurant Awards' },
    { icon: Clock, value: '10+', label: lang === 'ar' ? 'سنوات خبرة' : 'Years of Experience' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 hero-bg" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-primary/8 blur-3xl" />
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-px h-32 bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
        <div className="absolute top-20 right-10 w-px h-32 bg-gradient-to-b from-transparent via-primary/40 to-transparent" />

        <div className="container relative z-10 text-center">
          <motion.div {...stagger} className="flex flex-col items-center gap-6">
            {/* Badge */}
            <motion.div {...fadeUp}>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                {lang === 'ar' ? 'تجربة طعام لا مثيل لها' : 'Unparalleled Dining Experience'}
              </span>
            </motion.div>

            {/* Title */}
            <motion.div {...fadeUp} className="space-y-2">
              <p className="text-muted-foreground text-lg">{t(lang, 'heroTitle')}</p>
              <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold gold-text font-serif tracking-tight">
                Savoria
              </h1>
              <p className="text-xl sm:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {t(lang, 'heroSubtitle')}
              </p>
            </motion.div>

            {/* Stars */}
            <motion.div {...fadeUp} className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-primary text-primary" />
              ))}
              <span className="text-muted-foreground text-sm ms-2">4.9 (2,400+ {lang === 'ar' ? 'تقييم' : 'reviews'})</span>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div {...fadeUp} className="flex flex-col sm:flex-row items-center gap-4">
              <Link href="/menu">
                <Button size="lg" className="gold-gradient text-background font-bold px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-primary/25 hover:scale-105 transition-all duration-300">
                  {t(lang, 'orderNow')}
                  <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180 ms-2' : 'ms-2'}`} />
                </Button>
              </Link>
              <Link href="/reservations">
                <Button size="lg" variant="outline" className="border-primary/40 text-primary hover:bg-primary/10 px-8 py-6 text-lg rounded-xl">
                  {t(lang, 'reserveTable')}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-6 h-6 text-primary/50" />
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border/50">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-3">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl font-bold gold-text font-serif">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Dishes */}
      {featuredDishes.length > 0 && (
        <section className="py-20">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="text-primary text-sm font-medium uppercase tracking-widest">
                {lang === 'ar' ? 'أبرز أطباقنا' : 'Featured Dishes'}
              </span>
              <h2 className="text-4xl font-bold mt-2 font-serif">
                {lang === 'ar' ? 'الأطباق المميزة' : 'Our Signature Dishes'}
              </h2>
              <div className="section-divider w-24 mx-auto mt-4" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredDishes.map((dish, i) => (
                <motion.div
                  key={dish.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  viewport={{ once: true }}
                  className="dish-card glass-card rounded-2xl overflow-hidden group"
                >
                  <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-primary/5 relative overflow-hidden">
                    {dish.imageUrl ? (
                      <img src={dish.imageUrl} alt={lang === 'ar' ? dish.nameAr : dish.nameEn} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <UtensilsCrossed className="w-16 h-16 text-primary/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 start-3">
                      <span className="text-2xl font-bold text-white font-serif">
                        {parseFloat(dish.price).toFixed(0)} {t(lang, 'currency')}
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-foreground">
                      {lang === 'ar' ? dish.nameAr : dish.nameEn}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {lang === 'ar' ? dish.descriptionAr : dish.descriptionEn}
                    </p>
                    <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{dish.preparationTime} {t(lang, 'minutes')}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link href="/menu">
                <Button variant="outline" size="lg" className="border-primary/40 text-primary hover:bg-primary/10">
                  {lang === 'ar' ? 'عرض القائمة الكاملة' : 'View Full Menu'}
                  <ArrowRight className={`w-4 h-4 ms-2 ${isRTL ? 'rotate-180' : ''}`} />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 bg-card/30">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🍽️', title: t(lang, 'feature1Title'), desc: t(lang, 'feature1Desc') },
              { icon: '📅', title: t(lang, 'feature2Title'), desc: t(lang, 'feature2Desc') },
              { icon: '⚡', title: t(lang, 'feature3Title'), desc: t(lang, 'feature3Desc') },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl p-8 text-center hover:border-primary/30 transition-all duration-300"
              >
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10" />
        <div className="container relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto"
          >
            <h2 className="text-4xl font-bold font-serif mb-4">
              {lang === 'ar' ? 'احجز طاولتك الآن' : 'Reserve Your Table Now'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {lang === 'ar' ? 'استمتع بتجربة عشاء لا تُنسى مع عائلتك وأصدقائك' : 'Enjoy an unforgettable dining experience with your family and friends'}
            </p>
            <Link href="/reservations">
              <Button size="lg" className="gold-gradient text-background font-bold px-10 py-6 text-lg rounded-xl">
                {t(lang, 'reserveTable')}
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="container text-center text-muted-foreground text-sm">
          <p>© 2024 Savoria Restaurant. {lang === 'ar' ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</p>
        </div>
      </footer>
    </div>
  );
}
