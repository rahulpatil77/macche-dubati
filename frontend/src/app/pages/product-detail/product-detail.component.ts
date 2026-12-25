import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { Product } from '../../models/dubati.model';
import { DubatiVisualComponent } from '../../components/dubati-visual/dubati-visual.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, DubatiVisualComponent],
  template: `
    <main class="py-12 sm:py-16">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <a routerLink="/" class="inline-flex items-center gap-2 text-sm font-semibold text-indigoDeep hover:text-terracotta mb-8">
          ← Back to One-Off Collection
        </a>

        @if (loading()) {
          <div class="h-96 rounded-3xl bg-sand animate-pulse"></div>
        } @else {
          @if (product(); as p) {
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div class="lg:col-span-6 space-y-5">
              <div class="rounded-3xl overflow-hidden border border-sandDark shadow-lift aspect-[5/4] relative bg-sand">
                <app-dubati-visual [product]="p" prefix="detail" />
                <span class="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-terracotta text-cream text-xs font-bold shadow-sm">
                  1 of 1 • Strictly One-Off
                </span>
              </div>

              <div class="p-5 rounded-2xl bg-indigoDeep text-cream border border-turmeric/40">
                <p class="text-xs font-bold uppercase tracking-[0.18em] text-turmeric">
                  ✦ One-of-a-Kind Guarantee ({{ p.code }})
                </p>
                <p class="mt-1.5 text-sm text-cream/90 leading-relaxed">
                  Crafted from {{ p.sarees_recycled }} unique vintage cotton sarees in Macche Village. Once sold, this exact combination can never be recreated.
                </p>
              </div>
            </div>

            <div class="lg:col-span-6 space-y-6">
              <div>
                <span class="text-xs font-bold uppercase tracking-widest text-terracotta">
                  {{ p.category_label }} • {{ p.palette_name }}
                </span>
                <h1 class="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">{{ p.name }}</h1>
                <p class="font-serif text-3xl font-bold text-terracotta mt-3">
                  ₹{{ p.price_inr | number: '1.0-0' : 'en-IN' }}
                </p>
                <p class="text-xs text-inkMuted mt-1">Inclusive of complimentary Pan-India shipping</p>
              </div>

              <p class="text-base text-inkMuted leading-relaxed">{{ p.story }}</p>

              <div class="p-5 rounded-2xl bg-sand/80 border border-sandDark">
                <p class="text-xs font-bold uppercase tracking-wider text-indigoDeep">
                  Artisan’s Note — {{ p.artisan_name }}, Macche Village
                </p>
                <p class="mt-1.5 text-sm italic text-inkMuted">“{{ p.artisan_note }}”</p>
              </div>

              <dl class="space-y-2 text-sm text-inkMuted bg-white/70 p-5 rounded-2xl border border-sandDark">
                <div><dt class="inline font-semibold text-ink">Dimensions:</dt> <dd class="inline"> {{ p.dimensions }}</dd></div>
                <div><dt class="inline font-semibold text-ink">Weight / Thickness:</dt> <dd class="inline"> {{ p.weight }}</dd></div>
                <div><dt class="inline font-semibold text-ink">Sarees Rescued:</dt> <dd class="inline"> {{ p.sarees_recycled }} vintage cotton sarees</dd></div>
                <div><dt class="inline font-semibold text-ink">Care:</dt> <dd class="inline"> {{ p.care }}</dd></div>
              </dl>

              <button
                type="button"
                [disabled]="p.status !== 'available'"
                (click)="addToBag(p)"
                class="w-full py-4 rounded-full font-semibold text-base transition-colors shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
                [ngClass]="
                  p.status !== 'available'
                    ? 'bg-inkMuted text-cream'
                    : cart.hasItem(p.id)
                    ? 'bg-indigoDeep text-cream'
                    : 'bg-terracotta text-cream hover:bg-terracottaDark'
                "
              >
                @if (p.status === 'sold') {
                  Sold Out — 1 of 1 Claimed
                } @else if (p.status === 'reserved') {
                  Currently Reserved in Checkout
                } @else if (cart.hasItem(p.id)) {
                  In Your Bag (1 of 1)
                } @else {
                  Reserve 1 of 1 — ₹{{ p.price_inr | number: '1.0-0' : 'en-IN' }}
                }
              </button>
            </div>
            </div>
          } @else {
            <div class="text-center py-20">
              <h2 class="font-serif text-2xl font-bold text-ink">This 1-of-1 Dubati could not be found</h2>
              <a routerLink="/" class="mt-4 inline-block px-6 py-3 rounded-full bg-terracotta text-cream text-sm font-semibold">
                Explore Available Dubatis
              </a>
            </div>
          }
        }
      </div>
    </main>
  `,
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  private readonly onCatalogRefresh = () => this.loadProduct();

  ngOnInit(): void {
    this.loadProduct();
    window.addEventListener('macche-catalog-refresh', this.onCatalogRefresh);
  }

  ngOnDestroy(): void {
    window.removeEventListener('macche-catalog-refresh', this.onCatalogRefresh);
  }

  loadProduct(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      return;
    }
    this.api.getProduct(id).subscribe({
      next: (p) => {
        this.product.set(p);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  addToBag(product: Product): void {
    const res = this.cart.addItem(product);
    if (res.added) {
      this.toast.show(`Reserved "${product.name}" (1 of 1) in your bag`);
      this.cart.openDrawer();
    } else if (res.reason) {
      this.toast.show(res.reason);
    }
  }
}
