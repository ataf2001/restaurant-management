import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Users, Search, UserCheck, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const ROLES = ['cashier', 'supervisor', 'waiter', 'chef', 'manager', 'other'] as const;
const ROLE_LABELS: Record<string, { ar: string; en: string }> = {
  cashier: { ar: 'كاشير', en: 'Cashier' },
  supervisor: { ar: 'مشرف', en: 'Supervisor' },
  waiter: { ar: 'نادل', en: 'Waiter' },
  chef: { ar: 'طاهي', en: 'Chef' },
  manager: { ar: 'مدير', en: 'Manager' },
  other: { ar: 'أخرى', en: 'Other' },
};

const ROLE_COLORS: Record<string, string> = {
  cashier: 'bg-green-500/20 text-green-400',
  supervisor: 'bg-orange-500/20 text-orange-400',
  waiter: 'bg-blue-500/20 text-blue-400',
  chef: 'bg-red-500/20 text-red-400',
  manager: 'bg-primary/20 text-primary',
  other: 'bg-muted text-muted-foreground',
};

export default function AdminEmployees() {
  const { lang } = useLanguage();
  const utils = trpc.useUtils();
  const { data: employees, isLoading } = trpc.employees.list.useQuery();
  const { data: stats } = trpc.employees.stats.useQuery();
  const createEmployee = trpc.employees.create.useMutation({ onSuccess: () => utils.employees.list.invalidate() });
  const updateEmployee = trpc.employees.update.useMutation({ onSuccess: () => utils.employees.list.invalidate() });
  const deleteEmployee = trpc.employees.delete.useMutation({ onSuccess: () => utils.employees.list.invalidate() });

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editingEmp, setEditingEmp] = useState<any>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', position: '', role: 'other' as typeof ROLES[number], salary: '', isActive: true });

  const filtered = employees?.filter(e => {
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || e.role === filterRole;
    return matchSearch && matchRole;
  }) || [];

  const openCreate = () => {
    setEditingEmp(null);
    setForm({ name: '', email: '', phone: '', position: '', role: 'other', salary: '', isActive: true });
    setShowDialog(true);
  };

  const openEdit = (emp: any) => {
    setEditingEmp(emp);
    setForm({ name: emp.name, email: emp.email || '', phone: emp.phone || '', position: emp.position || '', role: emp.role, salary: emp.salary || '', isActive: emp.isActive });
    setShowDialog(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast.error(lang === 'ar' ? 'يرجى إدخال الاسم' : 'Name is required'); return; }
    try {
      if (editingEmp) { await updateEmployee.mutateAsync({ id: editingEmp.id, ...form }); toast.success(lang === 'ar' ? 'تم التحديث' : 'Updated'); }
      else { await createEmployee.mutateAsync(form as any); toast.success(lang === 'ar' ? 'تم الإضافة' : 'Added'); }
      setShowDialog(false);
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(lang === 'ar' ? 'هل تريد حذف هذا الموظف؟' : 'Delete this employee?')) return;
    try { await deleteEmployee.mutateAsync({ id }); toast.success(lang === 'ar' ? 'تم الحذف' : 'Deleted'); }
    catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif">{lang === 'ar' ? 'إدارة الموظفين' : 'Employees Management'}</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} {lang === 'ar' ? 'موظف' : 'employees'}</p>
        </div>
        <Button onClick={openCreate} className="gold-gradient text-background font-bold">
          <Plus className="w-4 h-4 me-2" />
          {lang === 'ar' ? 'إضافة موظف' : 'Add Employee'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Users, label: lang === 'ar' ? 'إجمالي الموظفين' : 'Total', value: stats?.total || 0, color: 'bg-blue-500/20 text-blue-400' },
          { icon: CreditCard, label: lang === 'ar' ? 'الكاشيرات' : 'Cashiers', value: stats?.cashier || 0, color: 'bg-green-500/20 text-green-400' },
          { icon: UserCheck, label: lang === 'ar' ? 'المشرفون' : 'Supervisors', value: stats?.supervisor || 0, color: 'bg-orange-500/20 text-orange-400' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}><s.icon className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-2xl font-bold gold-text">{s.value}</p></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={lang === 'ar' ? 'بحث...' : 'Search...'} className="ps-10 bg-input border-border/50" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="h-10 px-3 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50">
          <option value="all">{lang === 'ar' ? 'جميع الأدوار' : 'All Roles'}</option>
          {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r][lang]}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الموظف' : 'Employee'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الدور' : 'Role'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الهاتف' : 'Phone'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الراتب' : 'Salary'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="border-b border-border/30">{[...Array(6)].map((_, j) => <td key={j} className="p-4"><div className="h-4 shimmer rounded" /></td>)}</tr>)
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground"><Users className="w-10 h-10 mx-auto mb-2 opacity-30" />{lang === 'ar' ? 'لا يوجد موظفون' : 'No employees found'}</td></tr>
              ) : filtered.map((emp, i) => (
                <motion.tr key={emp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-border/30 hover:bg-white/2 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">{emp.name[0]}</div>
                      <div><p className="font-medium text-sm">{emp.name}</p><p className="text-xs text-muted-foreground">{emp.email || '-'}</p></div>
                    </div>
                  </td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_COLORS[emp.role]}`}>{ROLE_LABELS[emp.role][lang]}</span></td>
                  <td className="p-4 text-sm text-muted-foreground">{emp.phone || '-'}</td>
                  <td className="p-4 text-sm font-medium">{emp.salary ? `${parseFloat(emp.salary).toFixed(0)} ${lang === 'ar' ? 'ريال' : 'SAR'}` : '-'}</td>
                  <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${emp.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{emp.isActive ? (lang === 'ar' ? 'نشط' : 'Active') : (lang === 'ar' ? 'غير نشط' : 'Inactive')}</span></td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(emp)} className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(emp.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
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
          <DialogHeader><DialogTitle>{editingEmp ? (lang === 'ar' ? 'تعديل موظف' : 'Edit Employee') : (lang === 'ar' ? 'إضافة موظف جديد' : 'Add New Employee')}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2"><Label>{lang === 'ar' ? 'الاسم' : 'Name'} *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الهاتف' : 'Phone'}</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'المنصب' : 'Position'}</Label><Input value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1"><Label>{lang === 'ar' ? 'الراتب' : 'Salary'}</Label><Input type="number" value={form.salary} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} className="bg-input border-border/50" /></div>
              <div className="space-y-1 col-span-2">
                <Label>{lang === 'ar' ? 'الدور' : 'Role'}</Label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as any }))} className="w-full h-10 px-3 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50">
                  {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r][lang]}</option>)}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="active" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} className="w-4 h-4 accent-primary" />
              <Label htmlFor="active">{lang === 'ar' ? 'موظف نشط' : 'Active employee'}</Label>
            </div>
            <div className="flex gap-3 pt-2">
              <Button onClick={handleSave} disabled={createEmployee.isPending || updateEmployee.isPending} className="flex-1 gold-gradient text-background font-bold">{lang === 'ar' ? 'حفظ' : 'Save'}</Button>
              <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1 border-border/50">{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
