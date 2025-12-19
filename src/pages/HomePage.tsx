import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Users, Star, Zap, Shield, CreditCard, ChevronRight, ArrowRight, ChevronLeft, SectionIcon, Section } from 'lucide-react';
import { supabase, type Booking } from '../lib/supabase';

type HomePageProps = {
  onNavigate: (page: string) => void;
};

export default function HomePage({ onNavigate }: HomePageProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, [selectedDate]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('booking_date', dateStr)
        .eq('status', 'confirmed');

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const isTimeSlotBooked = (courtNumber: number, timeSlot: string): boolean => {
    return bookings.some(
      (b) => b.court_number === courtNumber && b.time_slot === timeSlot
    );
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let i = 8; i < 21; i++) {
      slots.push(`${i.toString().padStart(2, '0')}:00`);
    }
    return slots;
  };

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };

  const formatDateDisplay = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };
  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              'url(https://l.top4top.io/p_3640ch0mm1.png)',
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative max-w-7xl mx-auto w-full">
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-2 bg-orange-500/90 backdrop-blur rounded-full mb-6 border border-orange-400">
              <span className="text-sm font-semibold text-white">Booking Lapangan Padel Online #1 Indonesia</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
              Booking <span className="text-orange-400">Padel Court</span> dengan Mudah
            </h1>
            <p className="text-lg sm:text-xl text-white mb-10 max-w-2xl mx-auto leading-relaxed drop-shadow-md">
              Dapatkan akses ke lapangan padel premium dengan sistem pembayaran yang aman, proses booking yang cepat, dan layanan pelanggan terbaik.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-amber-600 transition shadow-lg hover:shadow-2xl group"
              >
                Mulai Booking Sekarang
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
              </button>
              <button
                onClick={() => onNavigate('mybookings')}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-100 transition shadow-lg hover:shadow-2xl group"
              >
                Lihat Booking Saya
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition" />
              </button>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto text-center">
              <div>
                <div className="text-3xl font-bold text-orange-400 mb-2">5000+</div>
                <p className="text-sm text-white drop-shadow">Pemain Aktif</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-400 mb-2">98%</div>
                <p className="text-sm text-white drop-shadow">Kepuasan Pelanggan</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-400 mb-2">24/7</div>
                <p className="text-sm text-white drop-shadow">Dukungan Pelanggan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

          

      {/* Court Schedule Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-3">Jadwal Ketersediaan Lapangan</h2>
            <p className="text-xl text-gray-600">Lihat jadwal lapangan kami dan pesan waktu yang Anda inginkan</p>
          </div>

          {/* Date Selector */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
            <div className="flex items-center justify-center gap-6">
              <button
                onClick={handlePrevDay}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
              <div className="text-center min-w-80">
                <p className="text-sm text-gray-600 font-medium mb-2">Tanggal Dipilih</p>
                <p className="text-2xl font-bold text-gray-900">{formatDateDisplay(selectedDate)}</p>
              </div>
              <button
                onClick={handleNextDay}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Schedule Grid */}
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 overflow-x-auto">
              <div className="min-w-max">
                <div className="grid gap-6">
                  {[1, 2, 3, 4].map((courtNumber) => (
                    <div key={courtNumber}>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-orange-500" />
                        Court {courtNumber}
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {getTimeSlots().map((slot) => {
                          const isBooked = isTimeSlotBooked(courtNumber, slot);
                          return (
                            <div
                              key={`${courtNumber}-${slot}`}
                              onClick={() => !isBooked && onNavigate('booking')}
                              className={`px-4 py-3 rounded-lg font-semibold transition cursor-pointer ${
                                isBooked
                                  ? 'bg-red-100 text-red-700 border-2 border-red-300 cursor-not-allowed'
                                  : 'bg-green-100 text-green-700 border-2 border-green-300 hover:bg-green-200 hover:shadow-lg'
                              }`}
                            >
                              {slot}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-8 pt-8 border-t border-gray-200 flex flex-wrap gap-8 justify-center">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-green-100 border-2 border-green-300 rounded"></div>
                  <span className="text-gray-700 font-medium">Tersedia</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-red-100 border-2 border-red-300 rounded"></div>
                  <span className="text-gray-700 font-medium">Sudah Dipesan</span>
                </div>
              </div>
            </div>
          )}

          {/* Call to Action */}
          <div className="mt-10 text-center">
            <p className="text-gray-600 mb-6">Lapangan yang Anda inginkan tidak tersedia?</p>
            <button
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-amber-600 transition shadow-lg hover:shadow-2xl group"
            >
              Pesan Sekarang
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Mengapa Pilih Kami?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Platform booking padel dengan teknologi terkini dan layanan terbaik</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Zap className="w-8 h-8" />,
                title: 'Booking Instan',
                description: 'Pesan lapangan dalam hitungan detik dengan sistem online yang responsif dan user-friendly.',
                color: 'from-orange-500 to-amber-500',
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: 'Pembayaran Aman',
                description: 'Sistem pembayaran terenkripsi dengan standar keamanan internasional untuk melindungi data Anda.',
                color: 'from-green-500 to-emerald-500',
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: 'Jam Fleksibel',
                description: 'Lapangan buka 08:00 - 21:00 dengan pilihan waktu per jam sesuai kebutuhan Anda.',
                color: 'from-blue-500 to-cyan-500',
              },
              {
                icon: <MapPin className="w-8 h-8" />,
                title: '4 Lapangan Premium',
                description: 'Fasilitas berkualitas tinggi dengan perawatan optimal untuk pengalaman bermain terbaik.',
                color: 'from-rose-500 to-pink-500',
              },
              {
                icon: <CreditCard className="w-8 h-8" />,
                title: 'Promo & Diskon',
                description: 'Dapatkan kode promo eksklusif dan diskon menarik untuk pemesanan reguler Anda.',
                color: 'from-red-500 to-rose-500',
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: 'Tim Responsif',
                description: 'Customer service siap membantu 24/7 untuk menjawab semua pertanyaan dan kebutuhan Anda.',
                color: 'from-teal-500 to-cyan-500',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition duration-300 border border-gray-200 hover:border-orange-300"
              >
                <div
                  className={`inline-flex p-4 bg-gradient-to-br ${feature.color} rounded-xl text-white mb-6 group-hover:scale-110 transition duration-300`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Apa Kata Pelanggan Kami?</h2>
            <p className="text-xl text-gray-600">Ribuan pemain puas telah merasakan pengalaman booking terbaik</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Budi Santoso',
                role: 'Atlet Padel',
                content: 'Platform ini benar-benar mengubah cara saya booking lapangan. Sistemnya sangat mudah dan pembayarannya aman. Highly recommended!',
                rating: 5,
              },
              {
                name: 'Siti Nurhaliza',
                role: 'Penggemar Padel',
                content: 'Tidak perlu repot lagi menelpon untuk booking. Semuanya bisa dilakukan online dengan harga yang transparan dan jelas.',
                rating: 5,
              },
              {
                name: 'Ahmad Wijaya',
                role: 'Member Regular',
                content: 'Kualitas lapangannya bagus, adminnya responsif, dan promo yang ditawarkan sangat menguntungkan. Keep up the great work!',
                rating: 5,
              },
            ].map((testimonial, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl hover:-translate-y-1 transition duration-300 group"
              >
                <div className="flex items-center gap-1 mb-5">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic leading-relaxed text-lg">"{testimonial.content}"</p>
                <div className="border-t border-gray-200 pt-4">
                  <p className="font-bold text-gray-900 text-base">{testimonial.name}</p>
                  <p className="text-sm text-orange-600 font-medium">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Harga Terjangkau</h2>
            <p className="text-xl text-gray-600">Tarif yang kompetitif dengan kualitas terbaik</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="group bg-gradient-to-br from-orange-50 via-white to-amber-50 rounded-2xl p-10 border-2 border-orange-200 hover:shadow-2xl hover:-translate-y-1 transition duration-300">
              <h3 className="text-2xl font-bold text-gray-900 mb-1">Hari Kerja</h3>
              <p className="text-orange-600 font-semibold mb-6">Senin - Jumat</p>
              <div className="mb-8">
                <span className="text-6xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">Rp 150K</span>
                <span className="text-gray-600 ml-2">/jam</span>
              </div>
              <ul className="space-y-4 text-gray-700">
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>Jam 08:00 - 21:00</span>
                </li>
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>Lapangan premium</span>
                </li>
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>Fasilitas lengkap</span>
                </li>
              </ul>
            </div>

            <div className="group bg-gradient-to-br from-blue-50 via-white to-cyan-50 rounded-2xl p-10 border-2 border-blue-200 hover:shadow-2xl hover:-translate-y-1 transition duration-300">
              <h3 className="text-2xl font-bold text-gray-900 mb-1">Akhir Pekan</h3>
              <p className="text-blue-600 font-semibold mb-6">Sabtu - Minggu</p>
              <div className="mb-8">
                <span className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Rp 200K</span>
                <span className="text-gray-600 ml-2">/jam</span>
              </div>
              <ul className="space-y-4 text-gray-700">
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <span>Jam 08:00 - 21:00</span>
                </li>
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <span>Lapangan premium</span>
                </li>
                <li className="flex items-center gap-3">
                  <ChevronRight className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <span>Fasilitas lengkap</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-6">Gunakan kode promo untuk diskon eksklusif!</p>
            <div className="inline-flex items-center gap-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg font-bold text-lg">
                PADEL10
              </div>
              <p className="text-gray-700">Diskon 10%</p>
            </div>
            <div className="inline-flex items-center gap-4 ml-4">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-lg font-bold text-lg">
                PADEL20
              </div>
              <p className="text-gray-700">Diskon 20%</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-orange-600 to-amber-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">Siap untuk Bermain?</h2>
          <p className="text-xl text-orange-100 mb-10 leading-relaxed">
            Jangan lewatkan kesempatan untuk bermain di lapangan padel premium kami. Booking sekarang dan nikmati pengalaman bermain yang tak terlupakan!
          </p>
          <button
            onClick={() => onNavigate('booking')}
            className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-white text-orange-600 font-bold text-lg rounded-xl hover:bg-orange-50 transition shadow-xl hover:shadow-2xl group"
          >
            Pesan Lapangan Sekarang
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-gray-800">
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-2 rounded-lg">
                  <Calendar className="w-5 h-5" />
                </div>
                Padel Court
              </h3>
              <p className="text-gray-400">Platform booking lapangan padel terdepan di Indonesia</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Jam Operasional</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Senin - Jumat: 08:00 - 21:00</li>
                <li>Sabtu - Minggu: 08:00 - 21:00</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Hubungi Kami</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Email: info@padelcourt.id</li>
                <li>Telepon: +62 800 123 4567</li>
                <li>Support 24/7</li>
              </ul>
            </div>
          </div>
          <div className="text-center text-gray-500 text-sm">
            <p>&copy; 2024 Padel Court. All rights reserved.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
