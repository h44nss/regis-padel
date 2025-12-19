import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, DollarSign, User, Mail, Phone, Check, X, RefreshCw } from 'lucide-react';
import { supabase, type Booking } from '../lib/supabase';
import { formatCurrency } from '../lib/payment';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('booking_date', { ascending: false });

      if (searchEmail.trim()) {
        query = query.ilike('email', `%${searchEmail}%`);
      }

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;
      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [searchEmail, filterStatus]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Check className="w-5 h-5" />;
      case 'cancelled':
        return <X className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const upcomingBookings = bookings.filter((b) => new Date(b.booking_date) >= new Date());
  const pastBookings = bookings.filter((b) => new Date(b.booking_date) < new Date());

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Booking Saya</h1>
          <p className="text-gray-600 text-lg">Lihat dan kelola semua booking lapangan padel Anda</p>
        </div>

        {/* Search & Filter */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Cari Berdasarkan Email</label>
              <input
                type="email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Masukkan email..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Filter Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition appearance-none bg-white"
              >
                <option value="all">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Dikonfirmasi</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">&nbsp;</label>
              <button
                onClick={fetchBookings}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium text-blue-100 mb-2">Total Booking</div>
            <div className="text-4xl font-bold">{bookings.length}</div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium text-green-100 mb-2">Mendatang</div>
            <div className="text-4xl font-bold">{upcomingBookings.length}</div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="text-sm font-medium text-orange-100 mb-2">Total Pembayaran</div>
            <div className="text-3xl font-bold">{formatCurrency(bookings.filter((b) => b.payment_status === 'paid').reduce((sum, b) => sum + (b.total_price || 0), 0))}</div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-16 text-center border border-gray-200">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-xl text-gray-500 mb-6">Belum ada booking ditemukan</p>
            <p className="text-gray-400">Mulai booking lapangan padel sekarang dan nikmati pengalaman bermain yang menyenangkan!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Upcoming Bookings */}
            {upcomingBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-green-500" />
                  Booking Mendatang ({upcomingBookings.length})
                </h2>
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition"
                    >
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Date & Time */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-orange-100 rounded-lg">
                            <Calendar className="w-6 h-6 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Tanggal & Waktu</p>
                            <p className="text-lg font-bold text-gray-900">
                              {new Date(booking.booking_date).toLocaleDateString('id-ID', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                              <Clock className="w-4 h-4" />
                              {booking.time_slot}
                            </p>
                          </div>
                        </div>

                        {/* Court */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-blue-100 rounded-lg">
                            <MapPin className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Lapangan</p>
                            <p className="text-lg font-bold text-gray-900">Court {booking.court_number}</p>
                            <p className="text-sm text-gray-500 mt-1">Premium Padel Court</p>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-green-100 rounded-lg">
                            <DollarSign className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Harga</p>
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(booking.total_price)}</p>
                            {booking.discount_percentage > 0 && (
                              <p className="text-sm text-green-600 mt-1">Diskon {booking.discount_percentage}%</p>
                            )}
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col gap-3">
                          <div>
                            <p className="text-sm text-gray-600 font-medium mb-2">Status Booking</p>
                            <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold border ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              {booking.status === 'confirmed' ? 'Dikonfirmasi' : booking.status === 'pending' ? 'Pending' : 'Dibatalkan'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium mb-2">Pembayaran</p>
                            <span className={`inline-flex px-3 py-2 rounded-lg text-sm font-bold border ${getPaymentColor(booking.payment_status)}`}>
                              {booking.payment_status === 'paid' ? 'Dibayar' : booking.payment_status === 'refunded' ? 'Refund' : 'Belum Bayar'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Contact Info */}
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <User className="w-4 h-4" />
                            <span>{booking.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span>{booking.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{booking.phone}</span>
                          </div>
                        </div>
                        {booking.transaction_id && (
                          <div className="mt-4">
                            <p className="text-xs text-gray-500 font-mono">
                              ID: {booking.transaction_id}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-gray-400" />
                  Riwayat Booking ({pastBookings.length})
                </h2>
                <div className="space-y-4">
                  {pastBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-gray-300 opacity-75 hover:opacity-100 transition"
                    >
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Date & Time */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-gray-100 rounded-lg">
                            <Calendar className="w-6 h-6 text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Tanggal & Waktu</p>
                            <p className="text-lg font-bold text-gray-900">
                              {new Date(booking.booking_date).toLocaleDateString('id-ID', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                              <Clock className="w-4 h-4" />
                              {booking.time_slot}
                            </p>
                          </div>
                        </div>

                        {/* Court */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-gray-100 rounded-lg">
                            <MapPin className="w-6 h-6 text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Lapangan</p>
                            <p className="text-lg font-bold text-gray-900">Court {booking.court_number}</p>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-gray-100 rounded-lg">
                            <DollarSign className="w-6 h-6 text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 font-medium">Harga</p>
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(booking.total_price)}</p>
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col gap-3">
                          <div>
                            <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold border ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)}
                              {booking.status === 'confirmed' ? 'Selesai' : booking.status === 'pending' ? 'Pending' : 'Dibatalkan'}
                            </span>
                          </div>
                          <span className={`inline-flex px-3 py-2 rounded-lg text-sm font-bold border ${getPaymentColor(booking.payment_status)}`}>
                            {booking.payment_status === 'paid' ? 'Dibayar' : 'Belum Bayar'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
