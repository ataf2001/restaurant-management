import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  available: { ar: 'متاحة', en: 'Available' },
  reserved: { ar: 'محجوزة', en: 'Reserved' },
  occupied: { ar: 'مشغولة', en: 'Occupied' },
};
const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-500/20 text-green-400',
  reserved: 'bg-yellow-500/20 text-yellow-400',
  occupied: 'bg-red-500/20 text-red-400',
};

export default function AdminTables() {
  const { lang } = useLanguage();
  const utils = trpc.useUtils();
  const { data: tables, isLoading } = trpc.tables.list.useQuery();
  const createTable = trpc.tables.create.useMutation({ onSuccess: () => utils.tables.list.invalidate() });
  const updateTable = trpc.tables.update.useMutation({ onSuccess: () => utils.tables.list.invalidate() });
  const deleteTable = trpc.tables.delete.useMutation({ onSuccess: () => utils.tables.list.invalidate() });

  const [showDialog, setShowDialog] = useState(false);
  const [editingTable, setEditingTable] = useState<any>(null);
  const [form, setForm] = useState({ tableNumber: '', capacity: '4', status: 'available' as 'available' | 'reserved' | 'occupied', location: '' });

  const openCreate = () => {
    setEditingTable(null);
    setForm({ tableNumber: '', capacity: '4', status: 'available', location: '' });
    setShowDialog(true);
  };

  const openEdit = (table: any) => {
    setEditingTable(table);
    setForm({ tableNumber: table.tableNumber.toString(), capacity: table.capacity.toString(), status: table.status, location: table.location || '' });
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.tableNumber) { toast.error(lang === 'ar' ? 'يرجى إدخال رقم الطاولة' : 'Table number required'); return; }
    try {
      const data = { tableNumber: Number(form.tableNumber), capacity: Number(form.capacity), status: form.status, location: form.location || undefined };
      if (editingTable) { await updateTable.mutateAsync({ id: editingTable.id, ...data }); toast.success(lang === 'ar' ? 'تم التحديث' : 'Updated'); }
      else { await createTable.mutateAsync(data as any); toast.success(lang === 'ar' ? 'تم الإضافة' : 'Added'); }
      setShowDialog(false);
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'ar' ? 'هل تريد حذف هذه الطاولة؟' : 'Delete this table?')) return;
    try { await deleteTable.mutateAsync({ id }); toast.success(lang === 'ar' ? 'تم الحذف' : 'Deleted'); }
    catch (err: any) { toast.error(err.message); }
  };

  const stats = {
    total: tables?.length || 0,
    available: tables?.filter(t => t.status === 'available').length || 0,
    reserved: tables?.filter(t => t.status === 'reserved').length || 0,
    occupied: tables?.filter(t => t.status === 'occupied').length || 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif">{lang === 'ar' ? 'إدارة الطاولات' : 'Tables Management'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{stats.total} {lang === 'ar' ? 'طاولة' : 'tables'}</p>
        </div>
        <Button onClick={openCreate} className="gold-gradient text-background font-bold">
          <Plus className="w-4 h-4 me-2" />
          {lang === 'ar' ? 'إضافة طاولة' : 'Add Table'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: lang === 'ar' ? 'الإجمالي' : 'Total', value: stats.total, color: 'bg-primary/20 text-primary' },
          { label: lang === 'ar' ? 'متاحة' : 'Available', value: stats.available, color: 'bg-green-500/20 text-green-400' },
          { label: lang === 'ar' ? 'محجوزة' : 'Reserved', value: stats.reserved, color: 'bg-yellow-500/20 text-yellow-400' },
          { label: lang === 'ar' ? 'مشغولة' : 'Occupied', value: stats.occupied, color: 'bg-red-500/20 text-red-400' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl p-4 text-center">
            <p className={`text-3xl font-bold font-serif ${s.color.split(' ')[1]}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {isLoading ? (
          [...Array(10)].map((_, i) => <div key={i} className="glass-card rounded-xl p-4 aspect-square shimmer" />)
        ) : tables?.map((table, i) => (
          <motion.div
            key={table.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`glass-card rounded-xl p-4 text-center relative group border-2 transition-all ${
              table.status === 'available' ? 'border-green-500/20' :
              table.status === 'reserved' ? 'border-yellow-500/20' : 'border-red-500/20'
            }`}
          >
            <div className="text-3xl mb-2">🪑</div>
            <p className="font-bold text-lg">{table.tableNumber}</p>
            <p className="text-xs text-muted-foreground">{table.capacity} {lang === 'ar' ? 'أشخاص' : 'persons'}</p>
            {table.location && <p className="text-xs text-primary mt-1">{table.location}</p>}
            <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[table.status]}`}>
              {STATUS_LABELS[table.status][lang]}
            </span>
            <div className="absolute top-2 end-2 hidden group-hover:flex gap-1">
              <button onClick={() => openEdit(table)} className="p-1 rounded bg-primary/20 text-primary hover:bg-primary/30 transition-colors"><Edit2 className="w-3 h-3" /></button>
              <button onClick={() => handleDelete(table.id)} className="p-1 rounded bg-destructive/20 text-destructive hover:bg-destructive/30 transition-colors"><Trash2 className="w-3 h-3" /></button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card border-border/50 max-w-md">
          <DialogHeader><DialogTitle>{editingTable ? (lang === 'ar' ? 'تعديل الطاولة' : 'Edit Table') : (lang === 'ar' ? 'إضافة طاولة جديدة' : 'Add New Table')}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>{lang === 'ar' ? 'رقم الطاولة' : 'Table Number'} *</Label><Input type="number" value={form.tableNumber} onChange={e => setForm(f => ({ ...f, tableNumber: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'السعة' : 'Capacity'}</Label><Input type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} className="bg-input border-border/50" /></div>
            </div>
            <div className="space-y-1">
              <Label>{lang === 'ar' ? 'الحالة' : 'Status'}</Label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))} className="w-full h-10 px-3 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50">
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v[lang]}</option>)}
              </select>
            </div>
            <div className="space-y-1"><Label>{lang === 'ar' ? 'الموقع' : 'Location'}</Label><Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder={lang === 'ar' ? 'مثال: داخلي، خارجي، VIP' : 'e.g., Indoor, Outdoor, VIP'} className="bg-input border-border/50" /></div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={createTable.isPending || updateTable.isPending} className="flex-1 gold-gradient text-background font-bold">{lang === 'ar' ? 'حفظ' : 'Save'}</Button>
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1 border-border/50">{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
