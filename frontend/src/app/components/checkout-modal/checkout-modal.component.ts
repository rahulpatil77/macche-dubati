import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { RazorpayService } from '../../services/razorpay.service';
import { ToastService } from '../../services/toast.service';
import { Order } from '../../models/dubati.model';

@Component({
  selector: 'app-checkout-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    @if (open) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/65 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
      >
        <div class="bg-cream rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-sandDark relative">
          <button
            type="button"
            aria-label="Close checkout"
            (click)="closeModal()"
            class="absolute top-4 right-4 w-9 h-9 rounded-full bg-sand flex items-center justify-center text-ink hover:bg-terracotta hover:text-cream transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          @if (!confirmedOrder()) {
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-terracotta">
                Exclusive 1-of-1 Checkout
              </span>
              <h3 class="font-serif text-2xl font-bold text-ink mt-1">
                Complete Your Macche Order
              </h3>
              <p class="text-sm text-inkMuted mt-1">
                {{ cart.count() }} exclusive 1-of-1 {{ cart.count() === 1 ? 'dubati' : 'dubatis' }} •
                Total ₹{{ cart.subtotal() | number: '1.0-0' : 'en-IN' }} •
                {{ cart.totalSareesRescued() }} vintage sarees rescued
              </p>

              <!-- Optional Login / Guest Checkout Banner -->
              <div class="mt-4 px-4 py-2.5 rounded-xl bg-sand/70 border border-sandDark flex items-center justify-between gap-2 text-xs">
                @if (auth.isLoggedIn()) {
                  <span class="text-indigoDeep font-semibold">
                    ✓ Signed in as {{ auth.customer()?.full_name }} ({{ auth.customer()?.email }})
                  </span>
                } @else {
                  <span class="text-inkMuted">Checking out as <strong>Guest</strong></span>
                  <a
                    routerLink="/account"
                    (click)="closeModal()"
                    class="font-semibold text-terracotta hover:underline shrink-0"
                  >
                    Sign in to auto-fill →
                  </a>
                }
              </div>

              @if (errorMessage()) {
                <div class="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {{ errorMessage() }}
                </div>
              }

              <form (ngSubmit)="startRazorpayCheckout()" class="mt-4 space-y-3.5">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Full Name</label>
                  <input
                    type="text"
                    name="customer_name"
                    [(ngModel)]="form.customer_name"
                    required
                    placeholder="e.g., Ananya Kulkarni"
                    class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Email</label>
                    <input
                      type="email"
                      name="customer_email"
                      [(ngModel)]="form.customer_email"
                      required
                      placeholder="ananya@example.com"
                      class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Phone (WhatsApp/SMS)</label>
                    <input
                      type="tel"
                      name="customer_phone"
                      [(ngModel)]="form.customer_phone"
                      required
                      placeholder="+91 98765 43210"
                      class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">Delivery Address</label>
                  <input
                    type="text"
                    name="shipping_address"
                    [(ngModel)]="form.shipping_address"
                    required
                    placeholder="House / Flat No., Street, Landmark"
                    class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      [(ngModel)]="form.city"
                      required
                      placeholder="Bengaluru"
                      class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">State</label>
                    <input
                      type="text"
                      name="state"
                      [(ngModel)]="form.state"
                      required
                      placeholder="Karnataka"
                      class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1">PIN Code</label>
                    <input
                      type="text"
                      name="pincode"
                      [(ngModel)]="form.pincode"
                      required
                      placeholder="560038"
                      class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
                    />
                  </div>
                </div>

                <div class="p-3.5 rounded-xl bg-sand/75 border border-sandDark text-xs text-inkMuted">
                  <strong class="text-ink">Secure Razorpay Payment (UPI / Cards / Netbanking):</strong>
                  Clicking pay locks your 1-of-1 piece for 15 minutes while Razorpay completes your payment.
                </div>

                <button
                  type="submit"
                  [disabled]="processing() || cart.count() === 0"
                  class="w-full py-3.5 rounded-full bg-indigoDeep text-cream font-semibold text-sm hover:bg-terracotta transition-colors shadow-sm disabled:opacity-50"
                >
                  {{ processing() ? 'Locking 1-of-1 Piece & Opening Razorpay...' : 'Pay ₹' + (cart.subtotal() | number: '1.0-0' : 'en-IN') + ' via Razorpay' }}
                </button>
              </form>
            </div>
          } @else {
            <div class="text-center py-4">
              <div class="w-16 h-16 rounded-full bg-emerald-800/15 text-emerald-800 flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span class="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
                Dhanyavaada • 1 of 1 Claimed
              </span>
              <h3 class="font-serif text-2xl sm:text-3xl font-bold text-ink mt-2">
                Your Exclusive Piece is Confirmed!
              </h3>
              <p class="mt-3 text-sm text-inkMuted leading-relaxed">
                Thank you, <strong class="text-ink">{{ confirmedOrder()!.customer_name }}</strong>! Order
                <strong>#{{ confirmedOrder()!.order_number }}</strong>
                (₹{{ confirmedOrder()!.subtotal_inr | number: '1.0-0' : 'en-IN' }}) is confirmed for delivery to
                <strong>{{ confirmedOrder()!.city }}, {{ confirmedOrder()!.state }}</strong>.
              </p>
              <div class="mt-5 p-4 rounded-2xl bg-sand border border-sandDark text-sm font-medium text-indigoDeep">
                ✦ No other identical blanket exists. Your order directly supports Macche’s women artisans and rescues
                {{ confirmedOrder()!.total_sarees_rescued }} vintage sarees from landfills.
              </div>
              <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  [routerLink]="['/track']"
                  [queryParams]="{ order: confirmedOrder()!.order_number }"
                  (click)="closeModal()"
                  class="px-6 py-3 rounded-full bg-indigoDeep text-cream text-sm font-semibold hover:bg-indigoDeep/90 transition-colors"
                >
                  Track This Order
                </a>
                <button
                  type="button"
                  (click)="closeModal()"
                  class="px-6 py-3 rounded-full bg-terracotta text-cream text-sm font-semibold hover:bg-terracottaDark transition-colors"
                >
                  Continue Exploring Macche
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class CheckoutModalComponent implements OnChanges {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly razorpay = inject(RazorpayService);
  private readonly toast = inject(ToastService);

  @Input() open = false;
  @Output() close = new EventEmitter<void>();
  @Output() orderCompleted = new EventEmitter<void>();

  readonly processing = signal(false);
  readonly errorMessage = signal('');
  readonly confirmedOrder = signal<Order | null>(null);

  form = {
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    state: '',
    pincode: '',
  };

  ngOnChanges(): void {
    if (this.open) {
      const user = this.auth.customer();
      if (user) {
        this.form.customer_name = this.form.customer_name || user.full_name;
        this.form.customer_email = this.form.customer_email || user.email;
        this.form.customer_phone = this.form.customer_phone || user.phone || '';
        this.form.shipping_address = this.form.shipping_address || user.default_address || '';
        this.form.city = this.form.city || user.default_city || '';
        this.form.state = this.form.state || user.default_state || '';
        this.form.pincode = this.form.pincode || user.default_pincode || '';
      }
    }
  }

  closeModal(): void {
    this.confirmedOrder.set(null);
    this.errorMessage.set('');
    this.close.emit();
  }

  startRazorpayCheckout(): void {
    if (this.cart.count() === 0) return;
    this.processing.set(true);
    this.errorMessage.set('');

    const productIds = this.cart.items().map((p) => p.id);
    this.api
      .reserveCheckout(
        {
          product_ids: productIds,
          ...this.form,
        },
        this.auth.token()
      )
      .subscribe({
        next: async (reservation) => {
          if (reservation.is_mock_razorpay) {
            this.verifyPayment(
              reservation.order_number,
              reservation.razorpay_order_id,
              'pay_test_' + Date.now(),
              'mock_signature'
            );
            return;
          }

          const opened = await this.razorpay.openCheckout({
            key: reservation.razorpay_key_id,
            amount: reservation.amount_paise,
            currency: reservation.currency,
            name: 'Macche Dubati',
            description: `Order #${reservation.order_number} (${productIds.length} One-Off Piece)`,
            order_id: reservation.razorpay_order_id,
            prefill: {
              name: this.form.customer_name,
              email: this.form.customer_email,
              contact: this.form.customer_phone,
            },
            onSuccess: (resp) => {
              this.verifyPayment(
                reservation.order_number,
                resp.razorpay_order_id,
                resp.razorpay_payment_id,
                resp.razorpay_signature
              );
            },
            onDismiss: () => {
              this.api.cancelReservation(reservation.order_number).subscribe(() => {
                this.processing.set(false);
                this.toast.show('Payment cancelled. Your 1-of-1 piece was released.');
                this.orderCompleted.emit();
              });
            },
          });

          if (!opened) {
            this.api.cancelReservation(reservation.order_number).subscribe();
            this.processing.set(false);
            this.errorMessage.set('Could not load Razorpay Checkout. Please check your connection.');
          }
        },
        error: (err) => {
          this.processing.set(false);
          this.errorMessage.set(
            err?.error?.detail || 'Could not reserve your piece. Someone else may have just claimed it.'
          );
          this.orderCompleted.emit();
        },
      });
  }

  private verifyPayment(
    orderNumber: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ): void {
    this.api
      .verifyPayment({
        order_number: orderNumber,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
      })
      .subscribe({
        next: (order) => {
          this.processing.set(false);
          this.confirmedOrder.set(order);
          this.cart.clear();
          this.auth.refreshProfile();
          this.orderCompleted.emit();
        },
        error: (err) => {
          this.processing.set(false);
          this.errorMessage.set(err?.error?.detail || 'Payment verification failed.');
        },
      });
  }
}
