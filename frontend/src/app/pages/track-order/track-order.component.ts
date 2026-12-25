import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Order } from '../../models/dubati.model';

@Component({
  selector: 'app-track-order',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="py-12 sm:py-16 min-h-[75vh] cotton-texture">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-10">
          <span class="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">Macche Dispatch</span>
          <h1 class="mt-2 font-serif text-3xl sm:text-4xl font-bold text-ink">
            Track Your 1-of-1 Dubati
          </h1>
          <p class="mt-2 text-sm sm:text-base text-inkMuted">
            Enter your Order Number (e.g. MD-123456) and the email or phone number used at checkout.
          </p>
        </div>

        <form
          (ngSubmit)="lookupOrder()"
          class="bg-cream rounded-3xl border border-sandDark p-6 sm:p-8 shadow-soft space-y-4"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1.5">Order Number</label>
              <input
                type="text"
                name="orderNumber"
                [(ngModel)]="orderNumber"
                required
                placeholder="MD-482910"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1.5">Email or Phone Number</label>
              <input
                type="text"
                name="contact"
                [(ngModel)]="contact"
                required
                placeholder="ananya@example.com or 9876543210"
                class="w-full px-4 py-2.5 rounded-xl bg-white border border-sandDark text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          @if (errorMsg()) {
            <div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {{ errorMsg() }}
            </div>
          }

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full py-3.5 rounded-full bg-indigoDeep text-cream text-sm font-semibold hover:bg-terracotta transition-colors disabled:opacity-50"
          >
            {{ loading() ? 'Checking Dispatch Status...' : 'Track Order' }}
          </button>
        </form>

        @if (order(); as o) {
          <div class="mt-8 bg-cream rounded-3xl border border-sandDark p-6 sm:p-8 shadow-lift space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-sandDark">
              <div>
                <span class="text-xs font-bold uppercase tracking-widest text-terracotta">Order #{{ o.order_number }}</span>
                <h2 class="font-serif text-2xl font-bold text-ink mt-0.5">
                  {{ statusHeadline(o.status) }}
                </h2>
                <p class="text-xs text-inkMuted mt-1">
                  Placed on {{ o.created_at | date: 'mediumDate' }} • {{ o.total_sarees_rescued }} vintage sarees rescued
                </p>
              </div>
              <span
                class="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide"
                [ngClass]="{
                  'bg-emerald-100 text-emerald-800': o.status === 'paid' || o.status === 'delivered',
                  'bg-indigoDeep text-cream': o.status === 'shipped',
                  'bg-amber-100 text-amber-800': o.status === 'pending_payment',
                  'bg-stone-200 text-stone-700': o.status === 'cancelled' || o.status === 'expired'
                }"
              >
                {{ o.status.replace('_', ' ') }}
              </span>
            </div>

            <!-- 4-Step Progress Timeline -->
            @if (o.status !== 'cancelled' && o.status !== 'expired') {
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                @for (step of steps; track step.key; let i = $index) {
                  <div
                    class="p-3.5 rounded-2xl border transition-colors"
                    [ngClass]="
                      stepReached(o.status, i)
                        ? 'bg-sand border-terracotta/40 text-ink'
                        : 'bg-white/50 border-sandDark/60 text-inkMuted opacity-60'
                    "
                  >
                    <div
                      class="w-7 h-7 rounded-full mx-auto flex items-center justify-center text-xs font-bold mb-2"
                      [ngClass]="stepReached(o.status, i) ? 'bg-terracotta text-cream' : 'bg-sandDark text-inkMuted'"
                    >
                      {{ stepReached(o.status, i) ? '✓' : i + 1 }}
                    </div>
                    <p class="text-xs font-bold">{{ step.label }}</p>
                    <p class="text-[11px] text-inkMuted mt-0.5">{{ step.sub }}</p>
                  </div>
                }
              </div>
            }

            <!-- Courier Tracking Info -->
            @if (o.courier_name || o.tracking_number) {
              <div class="p-4 rounded-2xl bg-indigoDeep text-cream flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p class="text-[11px] font-bold uppercase tracking-widest text-turmeric">Courier Dispatch Details</p>
                  <p class="text-sm font-semibold mt-0.5">
                    {{ o.courier_name || 'Courier Partner' }}
                    @if (o.tracking_number) {
                      • AWB: <span class="font-mono text-turmeric">{{ o.tracking_number }}</span>
                    }
                  </p>
                </div>
                @if (o.tracking_url) {
                  <a
                    [href]="o.tracking_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-4 py-2 rounded-full bg-turmeric text-ink text-xs font-bold hover:opacity-90 shrink-0 text-center"
                  >
                    Open Live Courier Link ↗
                  </a>
                }
              </div>
            }

            <!-- Items & Shipping -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 text-sm">
              <div class="p-4 rounded-2xl bg-sand/60 border border-sandDark">
                <p class="text-xs font-bold uppercase tracking-wider text-indigoDeep mb-2">1-of-1 Pieces</p>
                <ul class="space-y-1.5">
                  @for (item of o.items; track item.product_id) {
                    <li class="flex justify-between gap-2">
                      <a [routerLink]="['/dubati', item.product_id]" class="font-medium text-ink hover:text-terracotta">
                        {{ item.product_name }} ({{ item.product_code }})
                      </a>
                      <span class="font-semibold">₹{{ item.price_inr | number: '1.0-0' : 'en-IN' }}</span>
                    </li>
                  }
                </ul>
              </div>
              <div class="p-4 rounded-2xl bg-sand/60 border border-sandDark">
                <p class="text-xs font-bold uppercase tracking-wider text-indigoDeep mb-2">Delivery To</p>
                <p class="font-semibold text-ink">{{ o.customer_name }}</p>
                <p class="text-xs text-inkMuted mt-0.5">
                  {{ o.shipping_address }}, {{ o.city }}, {{ o.state }} — {{ o.pincode }}
                </p>
              </div>
            </div>
          </div>
        }
      </div>
    </main>
  `,
})
export class TrackOrderComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  orderNumber = '';
  contact = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly order = signal<Order | null>(null);

  readonly steps = [
    { key: 'paid', label: 'Payment Confirmed', sub: '1-of-1 piece secured' },
    { key: 'packed', label: 'Packed in Macche', sub: 'Tagged & quality checked' },
    { key: 'shipped', label: 'Shipped', sub: 'On the way to you' },
    { key: 'delivered', label: 'Delivered', sub: 'Enjoy your heirloom' },
  ];

  ngOnInit(): void {
    const qpOrder = this.route.snapshot.queryParamMap.get('order');
    if (qpOrder) {
      this.orderNumber = qpOrder;
    }
  }

  lookupOrder(): void {
    if (!this.orderNumber.trim() || !this.contact.trim()) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.api.trackOrder(this.orderNumber, this.contact).subscribe({
      next: (res) => {
        this.order.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.order.set(null);
        this.loading.set(false);
        this.errorMsg.set(err?.error?.detail || 'Could not find a matching order.');
      },
    });
  }

  statusHeadline(status: string): string {
    switch (status) {
      case 'paid':
        return 'Confirmed — Preparing in Macche Village';
      case 'shipped':
        return 'Shipped — In Transit to You';
      case 'delivered':
        return 'Delivered — Enjoy Your 1-of-1 Dubati';
      case 'pending_payment':
        return 'Awaiting Razorpay Payment';
      default:
        return 'Order ' + status;
    }
  }

  stepReached(status: string, index: number): boolean {
    if (status === 'delivered') return true;
    if (status === 'shipped') return index <= 2;
    if (status === 'paid') return index <= 1;
    return false;
  }
}
