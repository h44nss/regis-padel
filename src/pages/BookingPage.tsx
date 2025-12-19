import { useState } from 'react';
import { Calendar, Clock, User, Mail, Phone, MapPin, MessageSquare, CreditCard, Lock, ArrowRight, Check } from 'lucide-react';
import { supabase, getPrice } from '../lib/supabase';
import { processPayment, formatCurrency, validateCardNumber, validateCVV, validateExpiryDate, formatCardNumber, formatExpiryDate } from '../lib/payment';

const timeSlots = [
  '08:00 - 09:00', '09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00',
  '12:00 - 13:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00',
  '17:00 - 18:00', '18:00 - 19:00', '19:00 - 20:00', '20:00 - 21:00',
];

const courts = [1, 2, 3, 4];

type Step = 'booking' | 'checkout' | 'payment' | 'success';

type BookingPageProps = {
  onNavigate?: (page: string) => void;
};

export default function BookingPage({ onNavigate }: BookingPageProps) {
  const [step, setStep] = useState<Step>('booking');
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', booking_date: '', time_slot: '', court_number: '', notes: '',
  });
  const [paymentData, setPaymentData] = useState({
    cardNumber: '', cardHolder: '', expiryDate: '', cvv: '',
  });
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [successData, setSuccessData] = useState<any>(null);

  const price = formData.booking_date ? getPrice(formData.booking_date) : 0;
  const discountAmount = Math.round(price * (discount / 100));
  const totalPrice = price - discountAmount;

  const handleBookingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cardNumber') {
      formattedValue = formatCardNumber(value);
    } else if (name === 'expiryDate') {
      formattedValue = formatExpiryDate(value);
    }

    setPaymentData({ ...paymentData, [name]: formattedValue });
  };

  const validateBookingForm = (): boolean => {
    return !!(formData.name && formData.email && formData.phone && formData.booking_date && formData.time_slot && formData.court_number);
  };

  const handleContinueToCheckout = () => {
    if (!validateBookingForm()) {
      setMessage({ type: 'error', text: 'Silakan lengkapi semua field booking' });
      return;
    }
    setStep('checkout');
    setMessage(null);
  };

  const handleContinueToPayment = () => {
    setStep('payment');
    setMessage(null);
  };

  const handlePayment = async () => {
    if (!validateCardNumber(paymentData.cardNumber)) {
      setMessage({ type: 'error', text: 'Nomor kartu tidak valid' });
      return;
    }
    if (!validateExpiryDate(paymentData.expiryDate)) {
      setMessage({ type: 'error', text: 'Tanggal kadaluarsa tidak valid' });
      return;
    }
    if (!validateCVV(paymentData.cvv)) {
      setMessage({ type: 'error', text: 'CVV tidak valid' });
      return;
    }
    if (!paymentData.cardHolder.trim()) {
      setMessage({ type: 'error', text: 'Nama pemegang kartu harus diisi' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const paymentResponse = await processPayment({
        ...paymentData,
        amount: totalPrice,
      });

      if (!paymentResponse.success) {
        setMessage({ type: 'error', text: paymentResponse.message });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.from('bookings').insert([
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          booking_date: formData.booking_date,
          time_slot: formData.time_slot,
          court_number: parseInt(formData.court_number),
          notes: formData.notes,
          status: 'pending',
          payment_status: 'paid',
          payment_method: 'credit_card',
          transaction_id: paymentResponse.transactionId,
          payment_date: paymentResponse.timestamp,
          total_price: totalPrice,
          discount_percentage: discount,
        },
      ]);

      if (error) throw error;

      setSuccessData({
        transactionId: paymentResponse.transactionId,
        bookingDate: formData.booking_date,
        timeSlot: formData.time_slot,
        courtNumber: formData.court_number,
        totalPrice: totalPrice,
      });
      setStep('success');
    } catch (error) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan. Silakan coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep('booking');
    setFormData({ name: '', email: '', phone: '', booking_date: '', time_slot: '', court_number: '', notes: '' });
    setPaymentData({ cardNumber: '', cardHolder: '', expiryDate: '', cvv: '' });
    setDiscount(0);
    setMessage(null);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            {[
              { step: 'booking' as const, label: 'Data Booking', num: 1 },
              { step: 'checkout' as const, label: 'Review & Diskon', num: 2 },
              { step: 'payment' as const, label: 'Pembayaran', num: 3 },
              { step: 'success' as const, label: 'Selesai', num: 4 },
            ].map((item, index, arr) => {
              const steps: Step[] = ['booking', 'checkout', 'payment', 'success'];
              const currentIndex = steps.indexOf(step);
              const itemIndex = steps.indexOf(item.step);
              const isActive = step === item.step;
              const isCompleted = itemIndex < currentIndex;

              return (
                <div key={item.step} className="flex-1">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition flex-shrink-0 ${
                        isActive
                          ? 'bg-orange-500 text-white'
                          : isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-300 text-gray-600'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : item.num}
                    </div>
                    {index < arr.length - 1 && (
                      <div
                        className={`h-1 flex-1 transition ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}
                      ></div>
                    )}
                  </div>
                  <div
                    className={`text-xs font-semibold mt-2 text-center ${
                      isActive ? 'text-orange-600' : isCompleted ? 'text-green-600' : 'text-gray-600'
                    }`}
                  >
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${message.type === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
            {message.text}
          </div>
        )}

        {/* Step 1: Booking Data */}
        {step === 'booking' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Informasi Booking</h2>
              <p className="text-gray-600">Lengkapi data diri dan pilih lapangan favorit Anda</p>
            </div>

            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2"><User className="w-4 h-4 inline mr-2" />Nama Lengkap</label>
                  <input type="text" name="name" value={formData.name} onChange={handleBookingChange} required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    placeholder="Masukkan nama lengkap" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2"><Mail className="w-4 h-4 inline mr-2" />Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleBookingChange} required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                    placeholder="email@example.com" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2"><Phone className="w-4 h-4 inline mr-2" />Nomor Telepon</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleBookingChange} required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                  placeholder="08xx-xxxx-xxxx" />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2"><Calendar className="w-4 h-4 inline mr-2" />Tanggal Booking</label>
                  <input type="date" name="booking_date" value={formData.booking_date} onChange={handleBookingChange} min={today} required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2"><Clock className="w-4 h-4 inline mr-2" />Waktu</label>
                  <select name="time_slot" value={formData.time_slot} onChange={handleBookingChange} required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition appearance-none bg-white">
                    <option value="">Pilih waktu</option>
                    {timeSlots.map((slot) => (<option key={slot} value={slot}>{slot}</option>))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3"><MapPin className="w-4 h-4 inline mr-2" />Nomor Lapangan</label>
                <div className="grid grid-cols-4 gap-3">
                  {courts.map((court) => (
                    <label key={court} className={`relative flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition ${
                      formData.court_number === court.toString() ? 'border-orange-500 bg-orange-50' : 'border-gray-300 hover:border-orange-300'
                    }`}>
                      <input type="radio" name="court_number" value={court} checked={formData.court_number === court.toString()}
                        onChange={handleBookingChange} required className="sr-only" />
                      <span className="text-lg font-bold text-gray-700">Court {court}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2"><MessageSquare className="w-4 h-4 inline mr-2" />Catatan (Opsional)</label>
                <textarea name="notes" value={formData.notes} onChange={handleBookingChange} rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition resize-none"
                  placeholder="Tambahkan catatan atau permintaan khusus..." />
              </div>

              <button type="button" onClick={handleContinueToCheckout}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold py-4 rounded-lg hover:from-orange-600 hover:to-amber-600 transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                Lanjut ke Review <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Checkout */}
        {step === 'checkout' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Ringkasan Booking</h2>
                <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between"><span className="text-gray-600">Nama:</span><span className="font-semibold">{formData.name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Email:</span><span className="font-semibold">{formData.email}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Telepon:</span><span className="font-semibold">{formData.phone}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Tanggal:</span><span className="font-semibold">{new Date(formData.booking_date).toLocaleDateString('id-ID')}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Waktu:</span><span className="font-semibold">{formData.time_slot}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Lapangan:</span><span className="font-semibold">Court {formData.court_number}</span></div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Kode Promo</h3>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Masukkan kode promo" id="promo"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const input = (e.target as HTMLInputElement).value.toUpperCase();
                          if (input === 'PADEL10') setDiscount(10);
                          else if (input === 'PADEL20') setDiscount(20);
                          else setMessage({ type: 'error', text: 'Kode promo tidak valid' });
                          (e.target as HTMLInputElement).value = '';
                        }
                      }} />
                    <button type="button" className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium whitespace-nowrap"
                      onClick={() => {
                        const input = (document.getElementById('promo') as HTMLInputElement).value.toUpperCase();
                        if (input === 'PADEL10') setDiscount(10);
                        else if (input === 'PADEL20') setDiscount(20);
                        else setMessage({ type: 'error', text: 'Kode promo tidak valid' });
                        (document.getElementById('promo') as HTMLInputElement).value = '';
                      }}>
                      Terapkan
                    </button>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">Coba: PADEL10 atau PADEL20</p>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl shadow-xl p-6 text-white sticky top-20">
                <h3 className="font-bold text-lg mb-4">Ringkasan Harga</h3>
                <div className="space-y-3 text-sm mb-4">
                  <div className="flex justify-between"><span>Harga Lapangan:</span><span>{formatCurrency(price)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-100"><span>Diskon {discount}%:</span><span>-{formatCurrency(discountAmount)}</span></div>}
                </div>
                <div className="border-t border-orange-300 pt-3 mb-6">
                  <div className="flex justify-between font-bold text-lg"><span>Total:</span><span>{formatCurrency(totalPrice)}</span></div>
                </div>
                <button type="button" onClick={handleContinueToPayment}
                  className="w-full bg-white text-orange-600 font-bold py-3 rounded-lg hover:bg-gray-100 transition flex items-center justify-center gap-2">
                  Lanjut Bayar <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 'payment' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Informasi Pembayaran</h2>
                <form className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2"><CreditCard className="w-4 h-4 inline mr-2" />Nomor Kartu (Demo)</label>
                    <input type="text" name="cardNumber" value={paymentData.cardNumber} onChange={handlePaymentChange} maxLength="19" required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition font-mono tracking-wider"
                      placeholder="1234 5678 9012 3456" />
                    <p className="text-xs text-gray-500 mt-2">Gunakan nomor kartu demo: 4532 1234 5678 9010</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2"><User className="w-4 h-4 inline mr-2" />Nama Pemegang Kartu</label>
                    <input type="text" name="cardHolder" value={paymentData.cardHolder} onChange={handlePaymentChange} required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                      placeholder="Nama Pemegang Kartu" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Berlaku Hingga</label>
                      <input type="text" name="expiryDate" value={paymentData.expiryDate} onChange={handlePaymentChange} maxLength="5" required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition font-mono"
                        placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">CVV</label>
                      <input type="text" name="cvv" value={paymentData.cvv} onChange={handlePaymentChange} maxLength="4" required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition font-mono"
                        placeholder="123" />
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-4 border border-green-200 text-sm text-green-700">
                    <Lock className="w-4 h-4 inline mr-2" />Pembayaran Anda diamankan dengan enkripsi SSL 256-bit
                  </div>

                  <button type="button" onClick={handlePayment} disabled={loading}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold py-4 rounded-lg hover:from-orange-600 hover:to-amber-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl">
                    {loading ? 'Memproses Pembayaran...' : 'Konfirmasi Pembayaran'}
                  </button>
                </form>
              </div>
            </div>

            <div>
              <div className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl shadow-xl p-6 text-white sticky top-20">
                <h3 className="font-bold text-lg mb-4">Detail Pembayaran</h3>
                <div className="space-y-3 text-sm mb-4">
                  <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(price)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-100"><span>Diskon:</span><span>-{formatCurrency(discountAmount)}</span></div>}
                </div>
                <div className="border-t border-orange-300 pt-3 mb-6">
                  <div className="flex justify-between font-bold text-lg"><span>Total Bayar:</span><span>{formatCurrency(totalPrice)}</span></div>
                </div>
                <button type="button" onClick={() => setStep('checkout')}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 rounded-lg transition">
                  Kembali
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 'success' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-2xl p-12 text-center border border-green-200">
              <div className="inline-block p-4 bg-green-500 rounded-full mb-6">
                <Check className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-green-900 mb-2">Pembayaran Berhasil!</h2>
              <p className="text-green-700 mb-8">Terima kasih telah melakukan booking lapangan padel bersama kami</p>

              <div className="bg-white rounded-xl p-8 mb-8 border border-green-200 text-left">
                <h3 className="font-bold text-gray-900 mb-6 text-lg">Informasi Booking Anda</h3>
                <div className="space-y-4">
                  <div className="flex justify-between pb-3 border-b border-gray-200">
                    <span className="text-gray-600">Transaction ID:</span>
                    <span className="font-mono font-bold text-green-600">{successData?.transactionId}</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-gray-200">
                    <span className="text-gray-600">Tanggal Booking:</span>
                    <span className="font-semibold">{new Date(successData?.bookingDate).toLocaleDateString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-gray-200">
                    <span className="text-gray-600">Waktu:</span>
                    <span className="font-semibold">{successData?.timeSlot}</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-gray-200">
                    <span className="text-gray-600">Lapangan:</span>
                    <span className="font-semibold">Court {successData?.courtNumber}</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-gray-900 font-semibold">Total Pembayaran:</span>
                    <span className="font-bold text-green-600 text-lg">{formatCurrency(successData?.totalPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-6 mb-8 border border-blue-200 text-sm text-blue-900">
                <p className="mb-2"><strong>Catatan Penting:</strong></p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Konfirmasi booking akan dikirim ke email Anda</li>
                  <li>Harap datang 15 menit sebelum waktu booking</li>
                  <li>Bawa kartu identitas untuk verifikasi</li>
                  <li>Pembatalan gratis hingga 24 jam sebelumnya</li>
                </ul>
              </div>

              <button type="button" onClick={resetForm}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-4 rounded-lg hover:from-green-600 hover:to-emerald-600 transition shadow-lg hover:shadow-xl">
                Lakukan Booking Lagi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}  
