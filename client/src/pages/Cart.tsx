import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, CreditCard, Banknote, Shield, Lock, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { t } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

// Format card number with spaces
function formatCardNumber(value: string) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
  return digits;
}

export default function Cart() {
  const { lang, isRTL } = useLanguage();
  const { items, removeItem, updateQuantity, clearCart, totalPrice } = useCart();
  const [, navigate] = useLocation();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'visa'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableId, setTableId] = useState<number | undefined>();
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [orderId, setOrderId] = useState<number | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState('');

  const { data: tables } = trpc.tables.list.useQuery();
  const createOrder = trpc.orders.create.useMutation();

  const handlePlaceOrder = async () => {
    if (!customerPhone || customerPhone.length < 7) {
      toast.error(lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح' : 'Please enter a valid phone number');
      return;
    }
    if (paymentMethod === 'visa') {
      const rawCard = cardNumber.replace(/\s/g, '');
      if (rawCard.length !== 16) { toast.error(lang === 'ar' ? 'رقم البطاقة غير صحيح' : 'Invalid card number'); return; }
      if (cardExpiry.length < 5) { toast.error(lang === 'ar' ? 'تاريخ الانتهاء غير صحيح' : 'Invalid expiry date'); return; }
      if (cardCvv.length < 3) { toast.error(lang === 'ar' ? 'رمز CVV غير صحيح' : 'Invalid CVV'); return; }
      if (!cardHolder) { toast.error(lang === 'ar' ? 'يرجى إدخال اسم حامل البطاقة' : 'Please enter cardholder name'); return; }
    }
    try {
      const result = await createOrder.mutateAsync({
        tableId,
        customerName: customerName || undefined,
        customerPhone,
        paymentMethod,
        items: items.map(i => ({ dishId: i.dishId, quantity: i.quantity })),
      });
      setOrderId(result.orderId);
      setInvoiceNumber(result.invoiceNumber);
      clearCart();
      setStep('success');
    } catch (err: any) {
      toast.error(err.message || (lang === 'ar' ? 'حدث خطأ' : 'An error occurred'));
    }
  };

  if (step === 'success') {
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
          <h2 className="text-2xl font-bold mb-2">{t(lang, 'orderSuccess')}</h2>
          <p className="text-muted-foreground mb-4">{t(lang, 'orderSuccessDesc')}</p>
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-6">
            <p className="text-sm text-muted-foreground">{t(lang, 'invoiceNumber')}</p>
            <p className="text-xl font-bold text-primary font-mono">{invoiceNumber}</p>
          </div>
          <Link href="/menu">
            <Button className="gold-gradient text-background font-bold w-full">
              {lang === 'ar' ? 'تصفح القائمة مجدداً' : 'Browse Menu Again'}
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0 && step === 'cart') {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md mx-4"
        >
          <div className="w-24 h-24 rounded-full bg-card flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-12 h-12 text-muted-foreground/40" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{t(lang, 'emptyCart')}</h2>
          <p className="text-muted-foreground mb-6">{t(lang, 'emptyCartDesc')}</p>
          <Link href="/menu">
            <Button className="gold-gradient text-background font-bold">
              {t(lang, 'browseMenu')}
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-10">
      <div className="container max-w-5xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold font-serif">{t(lang, 'yourCart')}</h1>
          <div className="section-divider w-16 mt-3" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map(item => (
                <motion.div
                  key={item.dishId}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass-card rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex-shrink-0 overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={lang === 'ar' ? item.nameAr : item.nameEn} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{lang === 'ar' ? item.nameAr : item.nameEn}</h3>
                    <p className="text-primary font-bold">{(parseFloat(item.price) * item.quantity).toFixed(2)} {t(lang, 'currency')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.dishId, item.quantity - 1)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/20 transition-colors">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.dishId, item.quantity + 1)} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/20 transition-colors">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <button onClick={() => removeItem(item.dishId)} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary + Checkout */}
          <div className="space-y-4">
            {/* Summary */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4">{lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>{t(lang, 'subtotal')}</span>
                  <span>{totalPrice.toFixed(2)} {t(lang, 'currency')}</span>
                </div>
                <div className="section-divider my-3" />
                <div className="flex justify-between font-bold text-lg">
                  <span>{t(lang, 'total')}</span>
                  <span className="text-primary">{totalPrice.toFixed(2)} {t(lang, 'currency')}</span>
                </div>
              </div>
            </div>

            {/* Checkout Form */}
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold">{t(lang, 'orderDetails')}</h2>

              <div className="space-y-2">
                <Label htmlFor="name">{t(lang, 'customerName')}</Label>
                <Input id="name" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder={lang === 'ar' ? 'اسمك (اختياري)' : 'Your name (optional)'} className="bg-input border-border/50" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t(lang, 'customerPhone')} *</Label>
                <Input id="phone" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="+966 5X XXX XXXX" className="bg-input border-border/50" type="tel" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="table">{t(lang, 'tableNumber')} ({t(lang, 'optional')})</Label>
                <select
                  id="table"
                  value={tableId || ''}
                  onChange={e => setTableId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-10 px-3 rounded-lg bg-input border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/50"
                >
                  <option value="">{lang === 'ar' ? 'بدون طاولة' : 'No table'}</option>
                  {tables?.filter(t => t.status === 'available').map(table => (
                    <option key={table.id} value={table.id}>
                      {lang === 'ar' ? `طاولة ${table.tableNumber}` : `Table ${table.tableNumber}`} ({table.capacity} {t(lang, 'persons')})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Method */}
              <div className="space-y-3">
                <Label>{t(lang, 'paymentMethod')}</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      paymentMethod === 'cash' ? 'border-primary bg-primary/10' : 'border-border/50 hover:border-primary/40'
                    }`}
                  >
                    <Banknote className="w-6 h-6 text-primary" />
                    <span className="text-xs font-medium">{t(lang, 'cashOnDelivery')}</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('visa')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      paymentMethod === 'visa' ? 'border-primary bg-primary/10' : 'border-border/50 hover:border-primary/40'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-primary" />
                    <span className="text-xs font-medium">{t(lang, 'visaCard')}</span>
                  </button>
                </div>
              </div>

              {/* Visa Form */}
              <AnimatePresence>
                {paymentMethod === 'visa' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 overflow-hidden"
                  >
                    {/* Security badge */}
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                      <Shield className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-green-400">{t(lang, 'securePayment')}</p>
                        <p className="text-xs text-muted-foreground">{t(lang, 'securePaymentDesc')}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>{t(lang, 'cardHolder')}</Label>
                      <Input
                        value={cardHolder}
                        onChange={e => setCardHolder(e.target.value.toUpperCase())}
                        placeholder="JOHN DOE"
                        className="bg-input border-border/50 uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{t(lang, 'cardNumber')}</Label>
                      <div className="relative">
                        <Input
                          value={cardNumber}
                          onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="1234 5678 9012 3456"
                          className="bg-input border-border/50 font-mono tracking-wider ps-10"
                          maxLength={19}
                        />
                        <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>{t(lang, 'expiryDate')}</Label>
                        <Input
                          value={cardExpiry}
                          onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                          placeholder="MM/YY"
                          className="bg-input border-border/50 font-mono"
                          maxLength={5}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t(lang, 'cvv')}</Label>
                        <Input
                          value={cardCvv}
                          onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="•••"
                          className="bg-input border-border/50 font-mono"
                          type="password"
                          maxLength={4}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={handlePlaceOrder}
                disabled={createOrder.isPending}
                className="w-full gold-gradient text-background font-bold py-6 rounded-xl text-base"
              >
                {createOrder.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                    {lang === 'ar' ? 'جاري المعالجة...' : 'Processing...'}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {paymentMethod === 'visa' ? <Lock className="w-4 h-4" /> : null}
                    {t(lang, 'placeOrder')}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
