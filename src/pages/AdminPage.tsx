import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Mail, Phone, MapPin, RefreshCw, Filter, DollarSign, TrendingUp, Activity, Download } from 'lucide-react';
import { supabase, type Booking } from '../lib/supabase';
import { formatCurrency } from '../lib/payment';

export default function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterPayment, setFilterPayment] = useState<string>('all');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('booking_date', { ascending: false })
        .order('time_slot', { ascending: true });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      if (filterPayment !== 'all') {
        query = query.eq('payment_status', filterPayment);
      }

      if (filterDate) {
        query = query.eq('booking_date', filterDate);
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
  }, [filterStatus, filterPayment, filterDate]);

  const updateStatus = async (id: string, newStatus: 'pending' | 'confirmed' | 'cancelled') => {
    try {
      const { error } = await supabase.from('bookings').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      fetchBookings();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    totalRevenue: bookings.filter((b) => b.payment_status === 'paid').reduce((sum, b) => sum + (b.total_price || 0), 0),
    paidCount: bookings.filter((b) => b.payment_status === 'paid').length,
    unpaidCount: bookings.filter((b) => b.payment_status === 'unpaid').length,
  };

  const exportData = () => {
    const csv = [
      ['Nama', 'Email', 'Telepon', 'Tanggal', 'Waktu', 'Lapangan', 'Status', 'Pembayaran', 'Harga', 'Diskon %', 'Total'],
      ...bookings.map((b) => [
        b.name,
        b.email,
        b.phone,
        b.booking_date,
        b.time_slot,
        `Court ${b.court_number}`,
        b.status,
        b.payment_status,
        b.total_price,
        b.discount_percentage,
        b.total_price * ((100 - b.discount_percentage) / 100),
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Admin Dashboard</h1>
              <p className="text-slate-400">Kelola semua booking dan pembayaran lapangan padel</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={fetchBookings}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl p-6 shadow-lg border border-slate-600">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-slate-400 mb-1">Total Booking</div>
                  <div className="text-3xl font-bold text-white">{stats.total}</div>
                </div>
                <Calendar className="w-12 h-12 text-slate-500 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-yellow-100 mb-1">Pending</div>
                  <div className="text-3xl font-bold text-white">{stats.pending}</div>
                </div>
                <Activity className="w-12 h-12 text-yellow-200 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-green-100 mb-1">Dikonfirmasi</div>
                  <div className="text-3xl font-bold text-white">{stats.confirmed}</div>
                </div>
                <TrendingUp className="w-12 h-12 text-green-200 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-blue-100 mb-1">Total Revenue</div>
                  <div className="text-2xl font-bold text-white">{formatCurrency(stats.totalRevenue)}</div>
                </div>
                <DollarSign className="w-12 h-12 text-blue-200 opacity-50" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
              <div className="text-xs text-slate-400 mb-2">Pembayaran Sukses</div>
              <div className="text-2xl font-bold text-green-400">{stats.paidCount}</div>
            </div>
            <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
              <div className="text-xs text-slate-400 mb-2">Belum Bayar</div>
              <div className="text-2xl font-bold text-red-400">{stats.unpaidCount}</div>
            </div>
            <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
              <div className="text-xs text-slate-400 mb-2">Pembatalan</div>
              <div className="text-2xl font-bold text-red-400">{stats.cancelled}</div>
            </div>
            <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
              <div className="text-xs text-slate-400 mb-2">Conversion Rate</div>
              <div className="text-2xl font-bold text-yellow-400">
                {stats.total > 0 ? ((stats.confirmed / stats.total) * 100).toFixed(1) : 0}%
              </div>
            </div>
          </div>

          <div className="bg-slate-700 rounded-xl p-6 shadow-lg border border-slate-600 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-white" />
              <h3 className="font-semibold text-white">Filter & Pencarian</h3>
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Status Booking</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-slate-400 focus:border-transparent text-sm"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Dikonfirmasi</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Status Pembayaran</label>
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-slate-400 focus:border-transparent text-sm"
                >
                  <option value="all">Semua Pembayaran</option>
                  <option value="paid">Dibayar</option>
                  <option value="unpaid">Belum Dibayar</option>
                  <option value="refunded">Refund</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Tanggal</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-slate-400 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">&nbsp;</label>
                <button
                  onClick={() => {
                    setFilterStatus('all');
                    setFilterPayment('all');
                    setFilterDate('');
                  }}
                  className="w-full px-3 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg transition text-sm font-medium"
                >
                  Reset Filter
                </button>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-slate-700 rounded-xl p-12 text-center border border-slate-600">
            <Calendar className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-300 text-lg">Belum ada booking</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-slate-700 rounded-xl p-6 border border-slate-600 hover:border-slate-500 transition">
                <div className="grid lg:grid-cols-5 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Nama & Kontak</div>
                    <div className="font-semibold text-white mb-1">{booking.name}</div>
                    <div className="text-xs text-slate-300">{booking.email}</div>
                    <div className="text-xs text-slate-300">{booking.phone}</div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400 mb-1">Tanggal & Waktu</div>
                    <div className="font-semibold text-white">
                      {new Date(booking.booking_date).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-sm text-slate-300">{booking.time_slot}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      <MapPin className="w-3 h-3 inline mr-1" />Court {booking.court_number}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400 mb-1">Harga</div>
                    <div className="font-bold text-white text-lg">{formatCurrency(booking.total_price)}</div>
                    {booking.discount_percentage > 0 && (
                      <div className="text-xs text-green-400">Diskon: {booking.discount_percentage}%</div>
                    )}
                  </div>

                  <div>
                    <div className="text-xs text-slate-400 mb-2">Status</div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium border ${getStatusColor(booking.status)}`}>
                      {booking.status === 'confirmed'
                        ? 'Dikonfirmasi'
                        : booking.status === 'pending'
                          ? 'Pending'
                          : 'Dibatalkan'}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs text-slate-400 mb-2">Pembayaran</div>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium border ${getPaymentColor(booking.payment_status)}`}>
                      {booking.payment_status === 'paid' ? 'Dibayar' : booking.payment_status === 'refunded' ? 'Refund' : 'Belum Bayar'}
                    </span>
                    {booking.transaction_id && (
                      <div className="text-xs text-slate-400 mt-1 font-mono">{booking.transaction_id.substring(0, 10)}...</div>
                    )}
                  </div>
                </div>

                {booking.notes && (
                  <div className="bg-slate-600 rounded-lg p-3 mb-4 border border-slate-500">
                    <p className="text-xs text-slate-300">
                      <span className="font-semibold">Catatan:</span> {booking.notes}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => updateStatus(booking.id, 'confirmed')}
                    disabled={booking.status === 'confirmed'}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Konfirmasi
                  </button>
                  <button
                    onClick={() => updateStatus(booking.id, 'pending')}
                    disabled={booking.status === 'pending'}
                    className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => updateStatus(booking.id, 'cancelled')}
                    disabled={booking.status === 'cancelled'}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Batalkan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
