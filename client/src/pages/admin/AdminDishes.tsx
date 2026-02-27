import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, UtensilsCrossed, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function AdminDishes() {
  const { lang } = useLanguage();
  const utils = trpc.useUtils();
  const { data: dishes, isLoading } = trpc.dishes.list.useQuery({ categoryId: undefined });
  const { data: categories } = trpc.categories.list.useQuery();
  const createDish = trpc.dishes.create.useMutation({ onSuccess: () => utils.dishes.list.invalidate() });
  const updateDish = trpc.dishes.update.useMutation({ onSuccess: () => utils.dishes.list.invalidate() });
  const deleteDish = trpc.dishes.delete.useMutation({ onSuccess: () => utils.dishes.list.invalidate() });

  const [search, setSearch] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editingDish, setEditingDish] = useState<any>(null);
  const [form, setForm] = useState({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', price: '', categoryId: '', isAvailable: true, preparationTime: 15 });

  const filtered = dishes?.filter(d => {
    if (!search) return true;
    return d.nameAr.includes(search) || d.nameEn.toLowerCase().includes(search.toLowerCase());
  }) || [];

  const openCreate = () => {
    setEditingDish(null);
    setForm({ nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', price: '', categoryId: '', isAvailable: true, preparationTime: 15 });
    setShowDialog(true);
  };

  const openEdit = (dish: any) => {
    setEditingDish(dish);
    setForm({ nameAr: dish.nameAr, nameEn: dish.nameEn, descriptionAr: dish.descriptionAr || '', descriptionEn: dish.descriptionEn || '', price: dish.price, categoryId: dish.categoryId?.toString() || '', isAvailable: dish.isAvailable, preparationTime: dish.preparationTime || 15 });
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.nameAr || !form.nameEn || !form.price) { toast.error(lang === 'ar' ? 'يرجى ملء الحقول المطلوبة' : 'Please fill required fields'); return; }
    try {
      const data = { ...form, categoryId: form.categoryId ? Number(form.categoryId) : undefined };
      if (editingDish) { await updateDish.mutateAsync({ id: editingDish.id, ...data }); toast.success(lang === 'ar' ? 'تم تحديث الطبق' : 'Dish updated'); }
      else { await createDish.mutateAsync(data as any); toast.success(lang === 'ar' ? 'تم إضافة الطبق' : 'Dish added'); }
      setShowDialog(false);
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'ar' ? 'هل تريد حذف هذا الطبق؟' : 'Delete this dish?')) return;
    try { await deleteDish.mutateAsync({ id }); toast.success(lang === 'ar' ? 'تم الحذف' : 'Deleted'); }
    catch (err: any) { toast.error(err.message); }
  };

  const toggleAvailability = async (dish: any) => {
    await updateDish.mutateAsync({ id: dish.id, isAvailable: !dish.isAvailable });
    toast.success(lang === 'ar' ? 'تم التحديث' : 'Updated');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif">{lang === 'ar' ? 'إدارة الأطباق' : 'Dishes Management'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} {lang === 'ar' ? 'طبق' : 'dishes'}</p>
        </div>
        <Button onClick={openCreate} className="gold-gradient text-background font-bold">
          <Plus className="w-4 h-4 me-2" />
          {lang === 'ar' ? 'إضافة طبق' : 'Add Dish'}
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={lang === 'ar' ? 'بحث...' : 'Search...'} className="ps-10 bg-input border-border/50" />
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الطبق' : 'Dish'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الفئة' : 'Category'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'السعر' : 'Price'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-border/30">
                    {[...Array(5)].map((_, j) => <td key={j} className="p-4"><div className="h-4 shimmer rounded" /></td>)}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">
                  <UtensilsCrossed className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  {lang === 'ar' ? 'لا توجد أطباق' : 'No dishes found'}
                </td></tr>
              ) : filtered.map((dish, i) => (
                <motion.tr
                  key={dish.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-border/30 hover:bg-white/2 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {dish.imageUrl ? <img src={dish.imageUrl} alt="" className="w-full h-full object-cover" /> : <UtensilsCrossed className="w-5 h-5 text-primary/40" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{lang === 'ar' ? dish.nameAr : dish.nameEn}</p>
                        <p className="text-xs text-muted-foreground">{lang === 'ar' ? dish.nameEn : dish.nameAr}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {categories?.find(c => c.id === dish.categoryId)?.[lang === 'ar' ? 'nameAr' : 'nameEn'] || '-'}
                  </td>
                  <td className="p-4 text-sm font-bold text-primary">{parseFloat(dish.price).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</td>
                  <td className="p-4">
                    <button onClick={() => toggleAvailability(dish)} className="flex items-center gap-1.5 text-sm">
                      {dish.isAvailable
                        ? <><ToggleRight className="w-5 h-5 text-green-500" /><span className="text-green-400">{lang === 'ar' ? 'متاح' : 'Available'}</span></>
                        : <><ToggleLeft className="w-5 h-5 text-muted-foreground" /><span className="text-muted-foreground">{lang === 'ar' ? 'غير متاح' : 'Unavailable'}</span></>
                      }
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(dish)} className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(dish.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border/50 max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingDish ? (lang === 'ar' ? 'تعديل الطبق' : 'Edit Dish') : (lang === 'ar' ? 'إضافة طبق جديد' : 'Add New Dish')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الاسم بالعربي' : 'Arabic Name'} *</Label><Input value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الاسم بالإنجليزي' : 'English Name'} *</Label><Input value={form.nameEn} onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))} className="bg-input border-border/50" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الوصف عربي' : 'Arabic Desc'}</Label><Input value={form.descriptionAr} onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الوصف إنجليزي' : 'English Desc'}</Label><Input value={form.descriptionEn} onChange={e => setForm(f => ({ ...f, descriptionEn: e.target.value }))} className="bg-input border-border/50" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>{lang === 'ar' ? 'السعر' : 'Price'} *</Label><Input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'وقت التحضير (دقيقة)' : 'Prep Time (min)'}</Label><Input type="number" value={form.preparationTime} onChange={e => setForm(f => ({ ...f, preparationTime: Number(e.target.value) }))} className="bg-input border-border/50" /></div>
            </div>
            <div className="space-y-1">
              <Label>{lang === 'ar' ? 'الفئة' : 'Category'}</Label>
              <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="w-full h-10 px-3 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50">
                <option value="">{lang === 'ar' ? 'بدون فئة' : 'No category'}</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="available" checked={form.isAvailable} onChange={e => setForm(f => ({ ...f, isAvailable: e.target.checked }))} className="w-4 h-4 accent-primary" />
              <Label htmlFor="available">{lang === 'ar' ? 'متاح للطلب' : 'Available for order'}</Label>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={createDish.isPending || updateDish.isPending} className="flex-1 gold-gradient text-background font-bold">
                {lang === 'ar' ? 'حفظ' : 'Save'}
              </Button>
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1 border-border/50">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
