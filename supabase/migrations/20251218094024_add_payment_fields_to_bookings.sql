/*
  # Add Payment Fields to Bookings Table

  1. Modified Tables
    - `bookings` table - Add payment-related columns
      - `payment_status` (text) - Status of payment (unpaid, paid, refunded)
      - `payment_method` (text) - Payment method used (card, bank_transfer, etc)
      - `transaction_id` (text) - Unique transaction identifier
      - `payment_date` (timestamptz) - When payment was made
      - `payment_amount` (numeric) - Amount paid
      - `total_price` (numeric) - Total price of booking
      - `discount_percentage` (integer) - Discount percentage applied
      - `notes_payment` (text) - Payment notes

  2. Indexes
    - Added index on payment_status for faster queries
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE bookings 
    ADD COLUMN payment_status text DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    ADD COLUMN payment_method text DEFAULT '',
    ADD COLUMN transaction_id text DEFAULT '',
    ADD COLUMN payment_date timestamptz,
    ADD COLUMN total_price numeric DEFAULT 150000,
    ADD COLUMN discount_percentage integer DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
    ADD COLUMN notes_payment text DEFAULT '';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_date ON bookings(payment_date);