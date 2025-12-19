import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  booking_date: string;
  time_slot: string;
  court_number: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes: string;
  created_at: string;
  payment_status: 'unpaid' | 'paid' | 'refunded';
  payment_method: string;
  transaction_id: string;
  payment_date: string | null;
  total_price: number;
  discount_percentage: number;
  notes_payment: string;
};

export const PRICE_CONFIG = {
  weekday: 150000,
  weekend: 200000,
};

export const getPrice = (date: string): number => {
  const day = new Date(date).getDay();
  return day === 0 || day === 6 ? PRICE_CONFIG.weekend : PRICE_CONFIG.weekday;
};
