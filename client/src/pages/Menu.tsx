import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Clock, Search, UtensilsCrossed, Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { t } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function Menu() {
  const { lang } = useLanguage();
  const { addItem, items } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [addedItems, setAddedItems] = useState<Set<number>>(new Set());

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: dishes, isLoading } = trpc.dishes.list.useQuery({ categoryId: selectedCategory });

  const filteredDishes = dishes?.filter(d => {
    if (!search) return true;
    const name = lang === 'ar' ? d.nameAr : d.nameEn;
    return name.toLowerCase().includes(search.toLowerCase());
  }) || [];

  const handleAddToCart = (dish: typeof filteredDishes[0]) => {
    addItem({
      dishId: dish.id,
      nameAr: dish.nameAr,
      nameEn: dish.nameEn,
      price: dish.price,
      imageUrl: dish.imageUrl,
    });
    setAddedItems(prev => { const s = new Set(Array.from(prev)); s.add(dish.id); return s; });
    setTimeout(() => setAddedItems(prev => { const s = new Set(prev); s.delete(dish.id); return s; }), 1500);
    toast.success(lang === 'ar' ? `تمت إضافة ${dish.nameAr} للسلة` : `${dish.nameEn} added to cart`);
  };

  const cartCount = (dishId: number) => items.find(i => i.dishId === dishId)?.quantity || 0;

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <div className="relative py-16 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-primary text-sm font-medium uppercase tracking-widest">
              {lang === 'ar' ? 'قائمة الطعام' : 'Our Menu'}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold font-serif mt-2 mb-4">
              {lang === 'ar' ? 'اكتشف أطباقنا' : 'Discover Our Dishes'}
            </h1>
            <div className="section-divider w-24 mx-auto" />
          </motion.div>
        </div>
      </div>

      <div className="container pb-20">
        {/* Search */}
        <div className="relative max-w-md mx-auto mb-8">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={lang === 'ar' ? 'ابحث عن طبق...' : 'Search dishes...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="ps-10 bg-card border-border/50 focus:border-primary/50"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          <button
            onClick={() => setSelectedCategory(undefined)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              selectedCategory === undefined
                ? 'gold-gradient text-background font-bold shadow-lg'
                : 'border border-border/50 text-muted-foreground hover:border-primary/40 hover:text-primary'
            }`}
          >
            {t(lang, 'allCategories')}
          </button>
          {categories?.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedCategory === cat.id
                  ? 'gold-gradient text-background font-bold shadow-lg'
                  : 'border border-border/50 text-muted-foreground hover:border-primary/40 hover:text-primary'
              }`}
            >
              {lang === 'ar' ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        {/* Dishes Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] shimmer" />
                <div className="p-4 space-y-2">
                  <div className="h-4 shimmer rounded w-3/4" />
                  <div className="h-3 shimmer rounded w-full" />
                  <div className="h-8 shimmer rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="text-center py-20">
            <UtensilsCrossed className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">
              {lang === 'ar' ? 'لا توجد أطباق متاحة' : 'No dishes available'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDishes.map((dish, i) => (
              <motion.div
                key={dish.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="dish-card glass-card rounded-2xl overflow-hidden group"
              >
                {/* Image */}
                <div className="aspect-[4/3] relative overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
                  {dish.imageUrl ? (
                    <img src={dish.imageUrl} alt={lang === 'ar' ? dish.nameAr : dish.nameEn} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <UtensilsCrossed className="w-12 h-12 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  {!dish.isAvailable && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-white font-medium">{t(lang, 'unavailable')}</span>
                    </div>
                  )}
                  {cartCount(dish.id) > 0 && (
                    <div className="absolute top-2 end-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                      {cartCount(dish.id)}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-foreground line-clamp-1">
                    {lang === 'ar' ? dish.nameAr : dish.nameEn}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {lang === 'ar' ? dish.descriptionAr : dish.descriptionEn}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{dish.preparationTime} {t(lang, 'minutes')}</span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-primary font-serif">
                      {parseFloat(dish.price).toFixed(2)} <span className="text-xs font-normal">{t(lang, 'currency')}</span>
                    </span>
                    <Button
                      size="sm"
                      disabled={!dish.isAvailable}
                      onClick={() => handleAddToCart(dish)}
                      className={`rounded-lg transition-all duration-300 ${
                        addedItems.has(dish.id)
                          ? 'bg-green-600 hover:bg-green-600 text-white'
                          : 'gold-gradient text-background hover:opacity-90'
                      }`}
                    >
                      {addedItems.has(dish.id) ? (
                        <><Check className="w-3.5 h-3.5 me-1" /> {lang === 'ar' ? 'تمت الإضافة' : 'Added'}</>
                      ) : (
                        <><Plus className="w-3.5 h-3.5 me-1" /> {t(lang, 'addToCart')}</>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
