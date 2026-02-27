import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, Phone, User, CheckCircle2, Table } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function Reservations() {
  const { lang } = useLanguage();
  const { data: tables } = trpc.tables.list.useQuery();
  const createReservation = trpc.reservations.create.useMutation();

  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [reservationDate, setReservationDate] = useState('');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);

  const availableTables = tables?.filter(t => t.status === 'available') || [];

  const handleSubmit = async () => {
    if (!selectedTable) { toast.error(lang === 'ar' ? 'يرجى اختيار طاولة' : 'Please select a table'); return; }
    if (!customerName) { toast.error(lang === 'ar' ? 'يرجى إدخال الاسم' : 'Please enter your name'); return; }
    if (!customerPhone || customerPhone.length < 7) { toast.error(lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح' : 'Please enter a valid phone number'); return; }
    if (!reservationDate) { toast.error(lang === 'ar' ? 'يرجى اختيار التاريخ' : 'Please select a date'); return; }

    try {
      await createReservation.mutateAsync({
        tableId: selectedTable,
        customerName,
        customerPhone,
        guestCount,
        reservationDate,
        notes: notes || undefined,
      });
      setSuccess(true);
    } catch (err: any) {
      toast.error(err.message || (lang === 'ar' ? 'حدث خطأ' : 'An error occurred'));
    }
  };

  if (success) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-3xl p-10 text-center max-w-md w-full mx-4"
        >
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{t(lang, 'reservationSuccess')}</h2>
          <p className="text-muted-foreground mb-6">
            {lang === 'ar' ? 'سيتم تأكيد حجزك قريباً عبر الهاتف' : 'Your reservation will be confirmed shortly via phone'}
          </p>
          <Button onClick={() => setSuccess(false)} className="gold-gradient text-background font-bold w-full">
            {lang === 'ar' ? 'حجز جديد' : 'New Reservation'}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-10">
      {/* Header */}
      <div className="relative py-16 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="text-primary text-sm font-medium uppercase tracking-widest">
              {lang === 'ar' ? 'احجز مكانك' : 'Book Your Spot'}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold font-serif mt-2 mb-4">
              {t(lang, 'reserveYourTable')}
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">{t(lang, 'reservationDesc')}</p>
            <div className="section-divider w-24 mx-auto mt-4" />
          </motion.div>
        </div>
      </div>

      <div className="container max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Table Selection */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Table className="w-5 h-5 text-primary" />
              {t(lang, 'selectTable')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {availableTables.length === 0 ? (
                <div className="col-span-2 text-center py-8 text-muted-foreground">
                  {lang === 'ar' ? 'لا توجد طاولات متاحة حالياً' : 'No tables available currently'}
                </div>
              ) : (
                availableTables.map(table => (
                  <button
                    key={table.id}
                    onClick={() => setSelectedTable(table.id)}
                    className={`p-4 rounded-xl border-2 text-start transition-all duration-200 ${
                      selectedTable === table.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border/50 hover:border-primary/40 glass-card'
                    }`}
                  >
                    <div className="text-2xl mb-1">🪑</div>
                    <div className="font-semibold text-sm">
                      {lang === 'ar' ? `طاولة ${table.tableNumber}` : `Table ${table.tableNumber}`}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Users className="w-3 h-3" />
                      {table.capacity} {t(lang, 'persons')}
                    </div>
                    {table.location && (
                      <div className="text-xs text-primary mt-1">{table.location}</div>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>

          {/* Reservation Form */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-semibold">{lang === 'ar' ? 'تفاصيل الحجز' : 'Reservation Details'}</h2>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                {t(lang, 'customerName')} *
              </Label>
              <Input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder={lang === 'ar' ? 'اسمك الكريم' : 'Your full name'} className="bg-input border-border/50" />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                {t(lang, 'customerPhone')} *
              </Label>
              <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="+966 5X XXX XXXX" type="tel" className="bg-input border-border/50" />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                {t(lang, 'guestCount')}
              </Label>
              <div className="flex items-center gap-3">
                <button onClick={() => setGuestCount(Math.max(1, guestCount - 1))} className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/20 transition-colors font-bold text-lg">-</button>
                <span className="text-xl font-bold w-8 text-center">{guestCount}</span>
                <button onClick={() => setGuestCount(Math.min(20, guestCount + 1))} className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/20 transition-colors font-bold text-lg">+</button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                {t(lang, 'date')} *
              </Label>
              <Input
                type="datetime-local"
                value={reservationDate}
                onChange={e => setReservationDate(e.target.value)}
                className="bg-input border-border/50"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <div className="space-y-2">
              <Label>{t(lang, 'notes')}</Label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder={lang === 'ar' ? 'أي ملاحظات خاصة...' : 'Any special requests...'}
                rows={3}
                className="w-full px-3 py-2 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50 resize-none"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={createReservation.isPending}
              className="w-full gold-gradient text-background font-bold py-6 rounded-xl text-base"
            >
              {createReservation.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                  {lang === 'ar' ? 'جاري الحجز...' : 'Booking...'}
                </span>
              ) : t(lang, 'confirmReservation')}
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
