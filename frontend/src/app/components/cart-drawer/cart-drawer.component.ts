import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { DubatiVisualComponent } from '../dubati-visual/dubati-visual.component';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, DubatiVisualComponent],
  template: `
    @if (cart.isDrawerOpen()) {
      <div
        class="fixed inset-0 z-50 bg-ink/55 backdrop-blur-sm transition-opacity"
        (click)="onBackdrop($event)"
      >
        <aside
          class="fixed top-0 right-0 h-full w-full max-w-md bg-cream shadow-2xl border-l border-sandDark flex flex-col"
          aria-label="Shopping Cart"
        >
          <!-- Cart Header -->
          <div class="px-6 py-5 border-b border-sandDark flex items-center justify-between bg-sand/60">
            <div>
              <h2 class="font-serif text-xl font-bold text-ink">Your One-Off Bag</h2>
              <p class="text-xs text-inkMuted mt-0.5">
                {{ cart.count() }} unique {{ cart.count() === 1 ? 'piece' : 'pieces' }} reserved
              </p>
            </div>
            <button
              type="button"
              aria-label="Close cart"
              (click)="cart.closeDrawer()"
              class="w-9 h-9 rounded-full bg-cream border border-sandDark flex items-center justify-center text-ink hover:bg-terracotta hover:text-cream transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Live Vintage Sarees Rescued Impact Banner -->
          @if (cart.totalSareesRescued() > 0) {
            <div class="px-6 py-3 bg-indigoDeep text-cream text-xs sm:text-sm flex items-center gap-2.5 border-b border-turmeric/30">
              <span class="text-turmeric text-base">✦</span>
              <span>
                Vintage Sarees Rescued: Your order upcycles {{ cart.totalSareesRescued() }} sarees from landfills!
              </span>
            </div>
          }

          <!-- Cart Items List -->
          <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            @if (cart.count() === 0) {
              <div class="text-center py-14 px-4">
                <div class="w-16 h-16 rounded-full bg-sand mx-auto flex items-center justify-center text-terracotta mb-4">
                  <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <p class="font-serif text-lg font-bold text-ink">Your bag is currently empty</p>
                <p class="text-sm text-inkMuted mt-1">
                  Explore our strictly 1-of-1 hand-stitched Macche dubatis before they are gone.
                </p>
                <button
                  type="button"
                  (click)="cart.closeDrawer()"
                  class="mt-5 px-5 py-2.5 rounded-full bg-indigoDeep text-cream text-xs font-semibold hover:bg-terracotta transition-colors"
                >
                  Browse One-Off Collection
                </button>
              </div>
            } @else {
              @for (product of cart.items(); track product.id) {
                <div class="flex gap-3.5 p-3.5 rounded-2xl bg-white/85 border border-sandDark">
                  <div class="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-sandDark">
                    <app-dubati-visual [product]="product" [prefix]="'cart-' + product.id" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-2">
                      <h4 class="font-serif font-bold text-sm text-ink truncate">{{ product.name }}</h4>
                      <button
                        type="button"
                        (click)="cart.removeItem(product.id)"
                        [attr.aria-label]="'Remove ' + product.name"
                        class="text-inkMuted hover:text-terracotta text-xs font-semibold px-1"
                      >
                        ✕
                      </button>
                    </div>
                    <p class="text-[11px] text-inkMuted mt-0.5">
                      {{ product.category_label }} • {{ product.sarees_recycled }} vintage sarees rescued
                    </p>
                    <div class="mt-2.5 flex items-center justify-between gap-2">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-terracotta/10 border border-terracotta/25 text-terracotta text-[11px] font-bold">
                        Qty: 1 • 1 of 1 — Unique Piece
                      </span>
                      <span class="font-serif font-bold text-sm text-ink shrink-0">
                        ₹{{ product.price_inr | number: '1.0-0' : 'en-IN' }}
                      </span>
                    </div>
                  </div>
                </div>
              }
            }
          </div>

          <!-- Cart Footer -->
          <div class="px-6 py-5 border-t border-sandDark bg-sand/60 space-y-4">
            <div class="space-y-1.5 text-sm">
              <div class="flex justify-between text-inkMuted">
                <span>Pan-India Shipping</span>
                <span class="text-emerald-800 font-semibold">Complimentary</span>
              </div>
              <div class="flex justify-between items-baseline pt-2 border-t border-sandDark/70">
                <span class="font-semibold text-ink">Subtotal</span>
                <span class="font-serif text-2xl font-bold text-ink">
                  ₹{{ cart.subtotal() | number: '1.0-0' : 'en-IN' }}
                </span>
              </div>
            </div>
            <button
              type="button"
              [disabled]="cart.count() === 0"
              (click)="proceed()"
              class="w-full py-3.5 rounded-full bg-terracotta text-cream font-semibold text-sm hover:bg-terracottaDark transition-colors disabled:opacity-45 disabled:cursor-not-allowed shadow-sm"
            >
              Proceed to Razorpay Checkout
            </button>
          </div>
        </aside>
      </div>
    }
  `,
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  @Output() checkout = new EventEmitter<void>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cart.closeDrawer();
    }
  }

  proceed(): void {
    this.cart.closeDrawer();
    this.checkout.emit();
  }
}
