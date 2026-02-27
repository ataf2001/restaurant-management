import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  Users, UtensilsCrossed, Table, CreditCard, Receipt, TrendingUp,
  ShoppingBag, UserCheck, ClipboardList, ChefHat, BarChart3
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';

const StatCard = ({ icon: Icon, label, value, color, href }: any) => (
  <Link href={href || '#'}>
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className="glass-card rounded-2xl p-6 cursor-pointer hover:border-primary/30 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm mb-1">{label}</p>
          <p className="text-4xl font-bold font-serif gold-text">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  </Link>
);

export default function AdminDashboard() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: orders } = trpc.orders.list.useQuery();
  const { data: invoices } = trpc.invoices.list.useQuery();

  const recentOrders = orders?.slice(0, 5) || [];
  const recentInvoices = invoices?.slice(0, 5) || [];

  const statCards = [
    { icon: Users, label: lang === 'ar' ? 'إجمالي الموظفين' : 'Total Employees', value: stats?.employees || 0, color: 'bg-blue-500/20 text-blue-400', href: '/admin/employees' },
    { icon: UtensilsCrossed, label: lang === 'ar' ? 'الأطباق المتاحة' : 'Available Dishes', value: stats?.dishes || 0, color: 'bg-primary/20 text-primary', href: '/admin/dishes' },
    { icon: Table, label: lang === 'ar' ? 'الطاولات' : 'Tables', value: stats?.tables || 0, color: 'bg-purple-500/20 text-purple-400', href: '/admin/tables' },
    { icon: CreditCard, label: lang === 'ar' ? 'الكاشيرات' : 'Cashiers', value: stats?.cashiers || 0, color: 'bg-green-500/20 text-green-400', href: '/admin/employees' },
    { icon: UserCheck, label: lang === 'ar' ? 'المشرفون' : 'Supervisors', value: stats?.supervisors || 0, color: 'bg-orange-500/20 text-orange-400', href: '/admin/employees' },
    { icon: ShoppingBag, label: lang === 'ar' ? 'طلبات معلقة' : 'Pending Orders', value: stats?.pendingOrders || 0, color: 'bg-red-500/20 text-red-400', href: '/admin/orders' },
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400',
      confirmed: 'bg-blue-500/20 text-blue-400',
      preparing: 'bg-orange-500/20 text-orange-400',
      ready: 'bg-green-500/20 text-green-400',
      delivered: 'bg-primary/20 text-primary',
      cancelled: 'bg-red-500/20 text-red-400',
    };
    return colors[status] || 'bg-muted text-muted-foreground';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      pending: { ar: 'معلق', en: 'Pending' },
      confirmed: { ar: 'مؤكد', en: 'Confirmed' },
      preparing: { ar: 'قيد التحضير', en: 'Preparing' },
      ready: { ar: 'جاهز', en: 'Ready' },
      delivered: { ar: 'تم التسليم', en: 'Delivered' },
      cancelled: { ar: 'ملغي', en: 'Cancelled' },
    };
    return labels[status]?.[lang] || status;
  };

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold font-serif">
          {lang === 'ar' ? `مرحباً، ${user?.name || 'المدير'}` : `Welcome, ${user?.name || 'Admin'}`}
        </h1>
        <p className="text-muted-foreground mt-1">
          {lang === 'ar' ? 'نظرة عامة على المطعم' : 'Restaurant Overview'}
        </p>
      </div>

      {/* Revenue Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-6 border border-primary/20 bg-gradient-to-r from-primary/5 to-transparent"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl gold-gradient flex items-center justify-center">
            <TrendingUp className="w-7 h-7 text-background" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">{lang === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}</p>
            <p className="text-4xl font-bold font-serif gold-text">
              {(stats?.totalRevenue || 0).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <StatCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" />
              {lang === 'ar' ? 'آخر الطلبات' : 'Recent Orders'}
            </h2>
            <Link href="/admin/orders">
              <span className="text-xs text-primary hover:underline cursor-pointer">
                {lang === 'ar' ? 'عرض الكل' : 'View all'}
              </span>
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                {lang === 'ar' ? 'لا توجد طلبات' : 'No orders yet'}
              </p>
            ) : recentOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div>
                  <p className="text-sm font-medium">#{order.id} - {order.customerPhone}</p>
                  <p className="text-xs text-muted-foreground">{parseFloat(order.totalAmount).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(order.status)}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Invoices */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" />
              {lang === 'ar' ? 'آخر الفواتير' : 'Recent Invoices'}
            </h2>
            <Link href="/admin/invoices">
              <span className="text-xs text-primary hover:underline cursor-pointer">
                {lang === 'ar' ? 'عرض الكل' : 'View all'}
              </span>
            </Link>
          </div>
          <div className="space-y-3">
            {recentInvoices.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">
                {lang === 'ar' ? 'لا توجد فواتير' : 'No invoices yet'}
              </p>
            ) : recentInvoices.map(inv => (
              <div key={inv.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div>
                  <p className="text-sm font-medium font-mono">{inv.invoiceNumber}</p>
                  <p className="text-xs text-muted-foreground">{parseFloat(inv.totalAmount).toFixed(2)} {lang === 'ar' ? 'ريال' : 'SAR'}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  inv.paymentStatus === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {inv.paymentStatus === 'paid' ? (lang === 'ar' ? 'مدفوع' : 'Paid') : (lang === 'ar' ? 'معلق' : 'Pending')}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
