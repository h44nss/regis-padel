export interface PaymentData {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  amount: number;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message: string;
  timestamp: string;
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const generateTransactionId = (): string => {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
};

export const processPayment = async (paymentData: PaymentData): Promise<PaymentResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const cardNumber = paymentData.cardNumber.replace(/\s/g, '');
      const isValid = /^\d{16}$/.test(cardNumber) && paymentData.cvv.length === 3 && paymentData.amount > 0;

      if (isValid && Math.random() > 0.05) {
        resolve({
          success: true,
          transactionId: generateTransactionId(),
          message: 'Pembayaran berhasil diproses',
          timestamp: new Date().toISOString(),
        });
      } else {
        resolve({
          success: false,
          transactionId: '',
          message: 'Pembayaran gagal. Silakan periksa data kartu Anda.',
          timestamp: new Date().toISOString(),
        });
      }
    }, 2000);
  });
};

export const validateCardNumber = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\s/g, '');
  return /^\d{16}$/.test(cleaned);
};

export const validateCVV = (cvv: string): boolean => {
  return /^\d{3,4}$/.test(cvv);
};

export const validateExpiryDate = (expiryDate: string): boolean => {
  const [month, year] = expiryDate.split('/');
  if (!month || !year) return false;

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear() % 100;
  const currentMonth = currentDate.getMonth() + 1;

  const expYear = parseInt(year, 10);
  const expMonth = parseInt(month, 10);

  if (expMonth < 1 || expMonth > 12) return false;
  if (expYear < currentYear) return false;
  if (expYear === currentYear && expMonth < currentMonth) return false;

  return true;
};

export const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\s/g, '');
  return cleaned.replace(/(\d{4})/g, '$1 ').trim();
};

export const formatExpiryDate = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
  }
  return cleaned;
};
