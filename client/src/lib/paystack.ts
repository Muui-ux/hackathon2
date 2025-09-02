interface PaystackTransaction {
  key: string;
  email: string;
  amount: number;
  currency: string;
  ref: string;
  callback: (response: any) => void;
  onClose: () => void;
}

interface PaystackHandler {
  newTransaction: (transaction: PaystackTransaction) => void;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: PaystackTransaction) => PaystackHandler;
    };
  }
}

export async function initializePaystack(): Promise<PaystackHandler> {
  // Load Paystack script if not already loaded
  if (!window.PaystackPop) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.onload = () => {
        if (window.PaystackPop) {
          resolve(window.PaystackPop.setup({} as any));
        } else {
          reject(new Error('Failed to load Paystack'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load Paystack script'));
      document.head.appendChild(script);
    });
  }

  return window.PaystackPop.setup({} as any);
}

export function createPaystackTransaction(
  email: string,
  amount: number,
  reference: string,
  onSuccess: (response: any) => void,
  onCancel: () => void
): PaystackTransaction {
  return {
    key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || process.env.PAYSTACK_PUBLIC_KEY || "pk_test_placeholder",
    email,
    amount: amount * 100, // Convert to kobo
    currency: "KES",
    ref: reference,
    callback: onSuccess,
    onClose: onCancel,
  };
}

export function generatePaymentReference(userId: string): string {
  return `immunitrack_${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
