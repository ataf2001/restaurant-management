import { motion } from 'framer-motion';
import { ShoppingBag, CreditCard, Banknote } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  pending: { ar: 'معلق', en: 'Pending' },
  confirmed: { ar: 'مؤكد', en: 'Confirmed' },
  preparing: { ar: 'قيد التحضير', en: 'Preparing' },
  ready: { ar: 'جاهز', en: 'Ready' },
  delivered: { ar: 'تم التسليم', en: 'Delivered' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' },
};
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  preparing: 'bg-orange-500/20 text-orange-400',
  ready: 'bg-green-500/20 text-green-400',
  delivered: 'bg-primary/20 text-primary',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function AdminOrders() {
  const { lang } = useLanguage();
  const utils = trpc.useUtils();
  const { data: orders, isLoading } = trpc.orders.list.useQuery();
  const updateStatus = trpc.orders.updateStatus.useMutation({ onSuccess: () => utils.orders.list.invalidate() });

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, status: status as any });
      toast.success(lang === 'ar' ? 'تم تحديث حالة الطلب' : 'Order status updated');
    } catch (err: any) { toast.error(err.message); }
  };

  const stats = {
    total: orders?.length || 0,
    pending: orders?.filter(o => o.status === 'pending').length || 0,
    preparing: orders?.filter(o => o.status === 'preparing').length || 0,
    delivered: orders?.filter(o => o.status === 'delivered').length || 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">{lang === 'ar' ? 'إدارة الطلبات' : 'Orders Management'}</h1>
        <p className="text-muted-foreground text-sm mt-1">{stats.total} {lang === 'ar' ? 'طلب' : 'orders'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: lang === 'ar' ? 'الإجمالي' : 'Total', value: stats.total, color: 'text-primary' },
          { label: lang === 'ar' ? 'معلقة' : 'Pending', value: stats.pending, color: 'text-yellow-400' },
          { label: lang === 'ar' ? 'قيد التحضير' : 'Preparing', value: stats.preparing, color: 'text-orange-400' },
          { label: lang === 'ar' ? 'تم التسليم' : 'Delivered', value: stats.delivered, color: 'text-green-400' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl p-4 text-center">
            <p className={`text-3xl font-bold font-serif ${s.color}`}>{s.value}</p>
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
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'رقم الطلب' : 'Order #'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'المبلغ' : 'Amount'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الدفع' : 'Payment'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                <th className="text-start p-4 text-sm font-medium text-muted-foreground">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="border-b border-border/30">{[...Array(6)].map((_, j) => <td key={j} className="p-4"><div className="h-4 shimmer rounded" /></td>)}</tr>)
              ) : !orders?.length ? (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground"><ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-30" />{lang === 'ar' ? 'لا توجد طلبات' : 'No orders yet'}</td></tr>
              ) : orders.map((order, i) => (
                <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-border/30 hover:bg-white/2 transition-colors">
                  <td className="p-4 font-mono text-sm text-primary">#{order.id}</td>
                  <td className="p-4">
                    <p className="text-sm font-medium">{order.customerName || '-'}</p>
                    <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                  </td>
                  <td className="p-4 text-sm font-bold">{parseFloat(order.totalAmount).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</td>
                  <td className="p-4">
                    <span className="flex items-center gap-1.5 text-sm">
                      {order.paymentMethod === 'visa' ? <CreditCard className="w-4 h-4 text-blue-400" /> : <Banknote className="w-4 h-4 text-green-400" />}
                      {order.paymentMethod === 'visa' ? 'Visa' : (lang === 'ar' ? 'نقداً' : 'Cash')}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-full font-medium border-0 focus:outline-none cursor-pointer ${STATUS_COLORS[order.status]}`}
                      style={{ background: 'transparent' }}
                    >
                      {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k} className="bg-card text-foreground">{v[lang]}</option>)}
                    </select>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
