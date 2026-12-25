import { Injectable } from '@angular/core';

export interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayOpenOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme?: { color: string };
  onSuccess: (response: RazorpaySuccessPayload) => void;
  onDismiss: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

@Injectable({ providedIn: 'root' })
export class RazorpayService {
  private scriptLoaded = false;

  loadScript(): Promise<boolean> {
    if (this.scriptLoaded || window.Razorpay) {
      this.scriptLoaded = true;
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        this.scriptLoaded = true;
        resolve(true);
      };
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async openCheckout(options: RazorpayOpenOptions): Promise<boolean> {
    const loaded = await this.loadScript();
    if (!loaded || !window.Razorpay) {
      return false;
    }

    const instance = new window.Razorpay({
      key: options.key,
      amount: options.amount,
      currency: options.currency,
      name: options.name,
      description: options.description,
      order_id: options.order_id,
      prefill: options.prefill,
      theme: options.theme ?? { color: '#B85032' },
      handler: (resp: RazorpaySuccessPayload) => options.onSuccess(resp),
      modal: {
        ondismiss: () => options.onDismiss(),
      },
    });
    instance.open();
    return true;
  }
}
