import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/dubati.model';
import { CartService } from '../../services/cart.service';
import { DubatiVisualComponent } from '../dubati-visual/dubati-visual.component';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, RouterLink, DubatiVisualComponent],
  template: `
    @if (product) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/65 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        (click)="onBackdrop($event)"
      >
        <div class="bg-cream rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-sandDark relative">
          <button
            type="button"
            aria-label="Close quick view"
            (click)="close.emit()"
            class="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-cream/95 border border-sandDark flex items-center justify-center text-ink hover:bg-terracotta hover:text-cream transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div class="grid grid-cols-1 md:grid-cols-12">
            <!-- Left Visual -->
            <div class="md:col-span-6 bg-sand p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div class="rounded-2xl overflow-hidden shadow-soft aspect-[5/4] relative">
                  <app-dubati-visual [product]="product" prefix="qv" />
                  <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-terracotta text-cream text-xs font-bold shadow-sm">
                    1 of 1 • One-Off
                  </span>
                </div>
                <div class="mt-4 flex flex-wrap gap-2">
                  <span class="px-3 py-1 rounded-full bg-indigoDeep text-cream text-xs font-semibold">
                    ♻ {{ product.sarees_recycled }} Vintage Sarees Rescued
                  </span>
                  <span class="px-3 py-1 rounded-full bg-cream border border-sandDark text-ink text-xs font-semibold">
                    {{ product.status === 'available' ? 'Only 1 Available' : (product.status | titlecase) }}
                  </span>
                </div>
              </div>

              <div class="mt-5 p-4 rounded-2xl bg-indigoDeep text-cream border border-turmeric/45">
                <p class="text-[11px] font-bold uppercase tracking-[0.16em] text-turmeric flex items-center gap-1.5">
                  <span>✦</span> Strictly One-Off (1 of 1)
                </p>
                <p class="mt-1.5 text-xs text-cream/90 leading-relaxed">
                  This blanket ({{ product.code }}) is the only one of its kind ever stitched. Because it is crafted from unique rescued sarees, <strong>it cannot be replicated or restocked once sold</strong>.
                </p>
              </div>
            </div>

            <!-- Right Details -->
            <div class="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <span class="text-xs font-bold uppercase tracking-widest text-terracotta">
                  {{ product.category_label }} • {{ product.palette_name }}
                </span>
                <h3 class="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">{{ product.name }}</h3>
                <p class="font-serif text-2xl font-bold text-terracotta mt-2">
                  ₹{{ product.price_inr | number: '1.0-0' : 'en-IN' }}
                </p>

                <p class="mt-4 text-sm text-inkMuted leading-relaxed">{{ product.story }}</p>

                <div class="mt-4 p-3.5 rounded-2xl bg-sand/75 border border-sandDark">
                  <p class="text-xs font-bold uppercase tracking-wider text-indigoDeep">
                    Artisan’s Note — {{ product.artisan_name }}, Macche Village
                  </p>
                  <p class="mt-1 text-xs sm:text-sm italic text-inkMuted">“{{ product.artisan_note }}”</p>
                </div>

                <dl class="mt-4 space-y-1.5 text-xs sm:text-sm text-inkMuted">
                  <div><dt class="inline font-semibold text-ink">Dimensions:</dt> <dd class="inline"> {{ product.dimensions }}</dd></div>
                  <div><dt class="inline font-semibold text-ink">Weight / Thickness:</dt> <dd class="inline"> {{ product.weight }}</dd></div>
                  <div><dt class="inline font-semibold text-ink">Sarees Rescued:</dt> <dd class="inline"> {{ product.sarees_recycled }} vintage cotton sarees</dd></div>
                  <div><dt class="inline font-semibold text-ink">Care:</dt> <dd class="inline"> {{ product.care }}</dd></div>
                </dl>
              </div>

              <div class="mt-6 pt-4 border-t border-sandDark space-y-2.5">
                <button
                  type="button"
                  [disabled]="product.status !== 'available'"
                  (click)="reserveAndClose()"
                  class="w-full py-3.5 rounded-full font-semibold text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  [ngClass]="
                    product.status !== 'available'
                      ? 'bg-inkMuted text-cream'
                      : cart.hasItem(product.id)
                      ? 'bg-indigoDeep text-cream hover:bg-indigoDeep/90'
                      : 'bg-terracotta text-cream hover:bg-terracottaDark'
                  "
                >
                  @if (product.status === 'sold') {
                    Sold Out — 1 of 1 Claimed
                  } @else if (product.status === 'reserved') {
                    Currently Reserved in Checkout
                  } @else if (cart.hasItem(product.id)) {
                    Already Reserved in Your Bag (1 of 1)
                  } @else {
                    Reserve 1 of 1 — ₹{{ product.price_inr | number: '1.0-0' : 'en-IN' }}
                  }
                </button>
                <a
                  [routerLink]="['/dubati', product.id]"
                  (click)="close.emit()"
                  class="block text-center text-xs font-semibold text-indigoDeep hover:text-terracotta transition-colors"
                >
                  Open full shareable piece page →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class QuickViewModalComponent {
  readonly cart = inject(CartService);

  @Input() product: Product | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() reserve = new EventEmitter<Product>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }

  reserveAndClose(): void {
    if (!this.product) return;
    this.reserve.emit(this.product);
    this.close.emit();
  }
}
