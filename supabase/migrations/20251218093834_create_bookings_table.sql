/*
  # Create Padel Court Bookings Table

  1. New Tables
    - `bookings`
      - `id` (uuid, primary key) - Unique identifier for each booking
      - `name` (text) - Name of the person booking
      - `email` (text) - Contact email
      - `phone` (text) - Contact phone number
      - `booking_date` (date) - Date of the booking
      - `time_slot` (text) - Time slot (e.g., "09:00-10:00")
      - `court_number` (integer) - Court number (1-4)
      - `status` (text) - Status of booking (pending, confirmed, cancelled)
      - `notes` (text) - Additional notes from customer
      - `created_at` (timestamptz) - When the booking was created

  2. Security
    - Enable RLS on `bookings` table
    - Add policy for anyone to insert bookings (public booking form)
    - Add policy for anyone to read bookings (public admin view)
    - Add policy for anyone to update bookings (for admin to change status)
*/

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  booking_date date NOT NULL,
  time_slot text NOT NULL,
  court_number integer NOT NULL CHECK (court_number BETWEEN 1 AND 4),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create bookings"
  ON bookings
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view bookings"
  ON bookings
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can update bookings"
  ON bookings
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);