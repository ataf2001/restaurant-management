import { useState } from 'react';
import { motion } from 'framer-motion';
import { Receipt, CheckCircle2, Clock, CreditCard, Banknote, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function AdminInvoices() {
  const { lang } = useLanguage();
  const utils = trpc.useUtils();
  const { data: invoices, isLoading } = trpc.invoices.list.useQuery();
  const markPaid = trpc.invoices.markPaid.useMutation({ onSuccess: () => utils.invoices.list.invalidate() });
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const stats = {
    total: invoices?.length || 0,
    paid: invoices?.filter(i => i.paymentStatus === 'paid').length || 0,
    pending: invoices?.filter(i => i.paymentStatus === 'pending').length || 0,
    revenue: invoices?.filter(i => i.paymentStatus === 'paid').reduce((sum, i) => sum + parseFloat(i.totalAmount), 0) || 0,
  };

  const handleMarkPaid = async (id: number) => {
    try { await markPaid.mutateAsync({ id }); toast.success(lang === 'ar' ? 'تم تحديث حالة الدفع' : 'Payment status updated'); }
    catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">{lang === 'ar' ? 'الفواتير' : 'Invoices'}</h1>
        <p className="text-muted-foreground text-sm mt-1">{stats.total} {lang === 'ar' ? 'فاتورة' : 'invoices'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: lang === 'ar' ? 'إجمالي الفواتير' : 'Total Invoices', value: stats.total, color: 'text-primary' },
          { label: lang === 'ar' ? 'مدفوعة' : 'Paid', value: stats.paid, color: 'text-green-400' },
          { label: lang === 'ar' ? 'معلقة' : 'Pending', value: stats.pending, color: 'text-yellow-400' },
          { label: lang === 'ar' ? 'الإيرادات' : 'Revenue', value: `${stats.revenue.toFixed(0)} ${lang === 'ar' ? 'ريال' : 'SAR'}`, color: 'text-primary' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold font-serif ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice #'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'طريقة الدفع' : 'Payment'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="border-b border-border/30">{[...Array(7)].map((_, j) => <td key={j} className="p-4"><div className="h-4 shimmer rounded" /></td>)}</tr>)
              ) : !invoices?.length ? (
                <tr><td colSpan={7} className="text-center py-12 text-muted-foreground"><Receipt className="w-10 h-10 mx-auto mb-2 opacity-30" />{lang === 'ar' ? 'لا توجد فواتير' : 'No invoices yet'}</td></tr>
              ) : invoices.map((inv, i) => (
                <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-border/30 hover:bg-white/2 transition-colors">
                  <td className="p-4 font-mono text-sm text-primary">{inv.invoiceNumber}</td>
                  <td className="p-4">
                    <p className="text-sm font-medium">{inv.customerName || '-'}</p>
                    <p className="text-xs text-muted-foreground">{inv.customerPhone}</p>
                  </td>
                  <td className="p-4 text-sm font-bold">{parseFloat(inv.totalAmount).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</td>
                  <td className="p-4">
                    <span className="flex items-center gap-1.5 text-sm">
                      {inv.paymentMethod === 'visa' ? <CreditCard className="w-4 h-4 text-blue-400" /> : <Banknote className="w-4 h-4 text-green-400" />}
                      {inv.paymentMethod === 'visa' ? 'Visa' : (lang === 'ar' ? 'نقداً' : 'Cash')}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${inv.paymentStatus === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      {inv.paymentStatus === 'paid' ? (lang === 'ar' ? 'مدفوع' : 'Paid') : (lang === 'ar' ? 'معلق' : 'Pending')}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{new Date(inv.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedInvoice(inv)} className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors"><Eye className="w-4 h-4" /></button>
                      {inv.paymentStatus === 'pending' && (
                        <button onClick={() => handleMarkPaid(inv.id)} className="p-2 rounded-lg hover:bg-green-500/10 text-green-400 transition-colors"><CheckCircle2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Dialog */}
      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="bg-card border-border/50 max-w-md">
          <DialogHeader><DialogTitle>{lang === 'ar' ? 'تفاصيل الفاتورة' : 'Invoice Details'}</DialogTitle></DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4 mt-4">
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
                <p className="text-xs text-muted-foreground">{lang === 'ar' ? 'رقم الفاتورة' : 'Invoice Number'}</p>
                <p className="text-xl font-bold font-mono text-primary">{selectedInvoice.invoiceNumber}</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">{lang === 'ar' ? 'العميل' : 'Customer'}</span><span>{selectedInvoice.customerName || '-'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{lang === 'ar' ? 'الهاتف' : 'Phone'}</span><span>{selectedInvoice.customerPhone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span><span>{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{lang === 'ar' ? 'الضريبة' : 'Tax'}</span><span>{parseFloat(selectedInvoice.tax).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{lang === 'ar' ? 'الخصم' : 'Discount'}</span><span>{parseFloat(selectedInvoice.discount).toFixed(2)}</span></div>
                <div className="section-divider" />
                <div className="flex justify-between font-bold text-base"><span>{lang === 'ar' ? 'الإجمالي' : 'Total'}</span><span className="text-primary">{parseFloat(selectedInvoice.totalAmount).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</span></div>
              </div>
              {selectedInvoice.paymentStatus === 'pending' && (
                <Button onClick={() => { handleMarkPaid(selectedInvoice.id); setSelectedInvoice(null); }} className="w-full gold-gradient text-background font-bold">
                  <CheckCircle2 className="w-4 h-4 me-2" />
                  {lang === 'ar' ? 'تأكيد الدفع' : 'Mark as Paid'}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
