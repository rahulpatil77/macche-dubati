import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { Artisan, Product } from '../../models/dubati.model';
import { DubatiVisualComponent } from '../../components/dubati-visual/dubati-visual.component';
import { QuickViewModalComponent } from '../../components/quick-view-modal/quick-view-modal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, DubatiVisualComponent, QuickViewModalComponent],
  template: `
    <main id="top">
      <!-- ==================== 3. HERO SECTION ==================== -->
      <section class="relative overflow-hidden cotton-texture pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        <div class="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-turmeric/10 blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-0 -left-24 w-80 h-80 rounded-full bg-terracotta/10 blur-3xl pointer-events-none"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <!-- Left Editorial Copy -->
            <div class="lg:col-span-6 text-left">
              <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta/10 border border-terracotta/30 text-terracotta text-xs font-bold tracking-wide uppercase mb-6">
                <span class="w-2 h-2 rounded-full bg-terracotta"></span>
                100% One-Off Pieces — Only 1 Made Per Design
              </div>

              <h1 class="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-ink leading-[1.12] tracking-tight">
                Woven from Memories,
                <span class="italic text-terracotta font-semibold block sm:inline">Hand-Stitched</span>
                in Macche
              </h1>

              <p class="mt-6 text-base sm:text-lg text-inkMuted leading-relaxed max-w-xl">
                Each semi-thick <strong class="text-ink font-semibold">dubati</strong> is lovingly handmade by rural women housewives in <strong class="text-ink font-semibold">Macche village, Karnataka</strong>—layering and hand-stitching recycled vintage cotton sarees into breathable heirloom blankets. Because every saree carries its own history, <strong class="text-terracotta font-semibold">every single dubati is strictly 1 of 1</strong> and can never be replicated once sold.
              </p>

              <!-- Hero CTAs -->
              <div class="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href="#shop"
                  class="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-terracotta text-cream font-semibold text-sm sm:text-base hover:bg-terracottaDark transition-all shadow-soft hover:shadow-lift active:scale-[0.98]"
                >
                  Explore One-Off Collection
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
                <a
                  href="#artisans"
                  class="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-transparent border-2 border-indigoDeep/85 text-indigoDeep font-semibold text-sm sm:text-base hover:bg-indigoDeep hover:text-cream transition-all"
                >
                  Meet Macche Artisans
                </a>
              </div>

              <!-- Trust Micro-strip -->
              <div class="mt-10 pt-6 border-t border-sandDark/80 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs sm:text-sm text-inkMuted">
                <div class="flex items-center gap-2">
                  <span class="text-turmeric text-base">✦</span>
                  <span>Strictly 1 of 1 — Never Restocked</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-turmeric text-base">✦</span>
                  <span>4–6 Vintage Sarees per Quilt</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-turmeric text-base">✦</span>
                  <span>Signed by the Maker</span>
                </div>
              </div>
            </div>

            <!-- Right Visual Centerpiece: Layered SVG Saree-Patchwork Artwork -->
            <div class="lg:col-span-6 relative">
              <div class="relative mx-auto max-w-lg lg:max-w-none">
                <div class="rounded-3xl p-3 sm:p-4 bg-sand border border-sandDark shadow-lift relative">
                  <div class="rounded-2xl overflow-hidden relative aspect-[4/3.6] bg-indigoDeep">
                    <svg viewBox="0 0 600 540" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Layered hand-stitched Indian recycled saree dubati quilt artwork">
                      <defs>
                        <pattern id="weaveGrid" width="8" height="8" patternUnits="userSpaceOnUse">
                          <path d="M 8 0 L 0 0 0 8" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="0.8" />
                        </pattern>
                        <pattern id="templeBorder" width="24" height="24" patternUnits="userSpaceOnUse">
                          <polygon points="12,2 22,22 2,22" fill="#D49A2A" opacity="0.88" />
                          <polygon points="12,9 17,20 7,20" fill="#B85032" />
                        </pattern>
                        <pattern id="floralIndigo" width="48" height="48" patternUnits="userSpaceOnUse">
                          <circle cx="24" cy="24" r="4" fill="#D49A2A" opacity="0.85" />
                          <circle cx="24" cy="14" r="3.5" fill="#FAF6F0" opacity="0.7" />
                          <circle cx="24" cy="34" r="3.5" fill="#FAF6F0" opacity="0.7" />
                          <circle cx="14" cy="24" r="3.5" fill="#FAF6F0" opacity="0.7" />
                          <circle cx="34" cy="24" r="3.5" fill="#FAF6F0" opacity="0.7" />
                          <circle cx="4" cy="4" r="2" fill="#D49A2A" opacity="0.45" />
                        </pattern>
                        <pattern id="terracottaIkat" width="36" height="36" patternUnits="userSpaceOnUse">
                          <path d="M18 3 L33 18 L18 33 L3 18 Z" fill="none" stroke="#FAF6F0" stroke-width="1.3" opacity="0.55" />
                          <path d="M18 10 L26 18 L18 26 L10 18 Z" fill="#D49A2A" opacity="0.75" />
                        </pattern>
                        <pattern id="ochreStripes" width="20" height="20" patternUnits="userSpaceOnUse">
                          <line x1="0" y1="6" x2="20" y2="6" stroke="#8C3B28" stroke-width="2" opacity="0.55" />
                          <line x1="0" y1="14" x2="20" y2="14" stroke="#1E2F4D" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.65" />
                        </pattern>
                      </defs>

                      <rect width="600" height="540" fill="#1E2F4D" />
                      <rect width="600" height="540" fill="url(#floralIndigo)" />
                      <g>
                        <rect x="24" y="24" width="270" height="240" rx="6" fill="#B85032" />
                        <rect x="24" y="24" width="270" height="240" rx="6" fill="url(#terracottaIkat)" />
                        <rect x="24" y="224" width="270" height="24" fill="#D49A2A" opacity="0.92" />
                        <rect x="24" y="232" width="270" height="8" fill="#7E2F1E" opacity="0.65" />
                      </g>
                      <g>
                        <rect x="308" y="24" width="268" height="170" rx="6" fill="#D49A2A" />
                        <rect x="308" y="24" width="268" height="170" rx="6" fill="url(#ochreStripes)" />
                        <rect x="308" y="24" width="268" height="22" fill="#1E2F4D" opacity="0.9" />
                        <rect x="308" y="46" width="268" height="24" fill="url(#templeBorder)" />
                      </g>
                      <g>
                        <rect x="308" y="208" width="268" height="308" rx="6" fill="#EFE6D8" />
                        <rect x="328" y="208" width="8" height="308" fill="#B85032" opacity="0.72" />
                        <rect x="342" y="208" width="3" height="308" fill="#1E2F4D" opacity="0.6" />
                        <rect x="372" y="255" width="175" height="210" rx="8" fill="#1E2F4D" />
                        <rect x="372" y="255" width="175" height="210" rx="8" fill="url(#floralIndigo)" />
                        <rect x="382" y="265" width="155" height="190" rx="5" fill="none" stroke="#D49A2A" stroke-width="1.5" stroke-dasharray="5 4" />
                      </g>
                      <g>
                        <rect x="24" y="278" width="270" height="238" rx="6" fill="#264C44" />
                        <g stroke="#FAF6F0" stroke-width="1.4" fill="none" opacity="0.62">
                          <polygon points="90,320 120,350 90,380 60,350" />
                          <polygon points="160,320 190,350 160,380 130,350" />
                          <polygon points="230,320 260,350 230,380 200,350" />
                          <polygon points="90,410 120,440 90,470 60,440" />
                          <polygon points="160,410 190,440 160,470 130,440" />
                          <polygon points="230,410 260,440 230,470 200,440" />
                        </g>
                        <rect x="24" y="476" width="270" height="24" fill="url(#templeBorder)" />
                      </g>
                      <rect width="600" height="540" fill="url(#weaveGrid)" />
                      <g stroke="#FAF6F0" stroke-width="1.6" stroke-dasharray="7 6" opacity="0.74" stroke-linecap="round">
                        <line x1="16" y1="70" x2="584" y2="70" />
                        <line x1="16" y1="125" x2="584" y2="125" />
                        <line x1="16" y1="180" x2="584" y2="180" />
                        <line x1="16" y1="235" x2="584" y2="235" />
                        <line x1="16" y1="290" x2="584" y2="290" />
                        <line x1="16" y1="345" x2="584" y2="345" />
                        <line x1="16" y1="400" x2="584" y2="400" />
                        <line x1="16" y1="455" x2="584" y2="455" />
                        <line x1="16" y1="505" x2="584" y2="505" />
                      </g>
                      <rect x="12" y="12" width="576" height="516" rx="10" fill="none" stroke="#D49A2A" stroke-width="2" stroke-dasharray="8 6" opacity="0.88" />
                    </svg>
                  </div>

                  <div class="animate-float absolute -bottom-5 -left-3 sm:-left-6 bg-cream border border-sandDark rounded-2xl px-4 py-3 shadow-lift flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-terracotta/15 flex items-center justify-center text-terracotta shrink-0">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                      </svg>
                    </div>
                    <div>
                      <p class="text-xs font-bold uppercase tracking-wider text-terracotta">Strictly 1 of 1</p>
                      <p class="text-xs sm:text-sm font-semibold text-ink">Once Sold, Gone Forever</p>
                    </div>
                  </div>

                  <div class="hidden sm:flex absolute -top-4 -right-4 bg-indigoDeep text-cream rounded-2xl px-4 py-2.5 shadow-lg items-center gap-2 border border-turmeric/50">
                    <span class="w-2.5 h-2.5 rounded-full bg-turmeric"></span>
                    <span class="text-xs font-semibold tracking-wide">Only 1 Made Per Design</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== 4. TRUST & CRAFT STRIP ==================== -->
      <section class="bg-sand border-y border-sandDark/90 py-12 sm:py-16">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div class="bg-cream/90 rounded-2xl p-6 border border-terracotta/25 shadow-sm hover:shadow-soft transition-shadow">
              <div class="w-11 h-11 rounded-xl bg-terracotta text-cream flex items-center justify-center mb-4 font-serif font-bold text-sm">
                1/1
              </div>
              <h3 class="font-serif text-lg font-bold text-ink">Strictly One-Off (1 of 1)</h3>
              <p class="mt-2 text-sm text-inkMuted leading-relaxed">
                Every dubati is an unrepeatable artwork. No two blankets ever share the same saree combination—once a piece is sold, it is gone forever.
              </p>
            </div>

            <div class="bg-cream/90 rounded-2xl p-6 border border-sandDark/80 shadow-sm hover:shadow-soft transition-shadow">
              <div class="w-11 h-11 rounded-xl bg-indigoDeep/10 text-indigoDeep flex items-center justify-center mb-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <h3 class="font-serif text-lg font-bold text-ink">100% Recycled Sarees</h3>
              <p class="mt-2 text-sm text-inkMuted leading-relaxed">
                4 to 6 pre-loved pure cotton sarees are rescued, sanitized, and layered per blanket—giving cherished Indian weaves a second life.
              </p>
            </div>

            <div class="bg-cream/90 rounded-2xl p-6 border border-sandDark/80 shadow-sm hover:shadow-soft transition-shadow">
              <div class="w-11 h-11 rounded-xl bg-turmeric/20 text-ink flex items-center justify-center mb-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <h3 class="font-serif text-lg font-bold text-ink">Hand-Stitched by Housewives</h3>
              <p class="mt-2 text-sm text-inkMuted leading-relaxed">
                Every running stitch is sewn completely by hand over 4 to 6 afternoons, creating breathable semi-thick comfort with zero electricity.
              </p>
            </div>

            <div class="bg-cream/90 rounded-2xl p-6 border border-sandDark/80 shadow-sm hover:shadow-soft transition-shadow">
              <div class="w-11 h-11 rounded-xl bg-terracotta/12 text-terracotta flex items-center justify-center mb-4">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 class="font-serif text-lg font-bold text-ink">Macche Village, Karnataka</h3>
              <p class="mt-2 text-sm text-inkMuted leading-relaxed">
                Crafted directly in Belagavi’s Macche village. Fair, direct payouts empower rural women artisans while preserving Karnataka’s textile heritage.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== 5. SHOP COLLECTION SECTION ==================== -->
      <section id="shop" class="py-16 sm:py-24">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span class="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">Exclusive Village Release</span>
              <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-bold text-ink">
                The One-Off Collection
              </h2>
              <p class="mt-3 text-inkMuted max-w-2xl text-sm sm:text-base">
                Semi-thick, breathable, and reversible. Each blanket below is an individual work of rural textile art stitched in Macche village.
              </p>
            </div>

            <!-- Category Filter Tabs -->
            <div class="flex flex-wrap gap-2" role="tablist" aria-label="Filter dubatis by size">
              @for (tab of filterTabs; track tab.key) {
                <button
                  type="button"
                  (click)="activeFilter.set(tab.key)"
                  class="px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all"
                  [ngClass]="
                    activeFilter() === tab.key
                      ? 'bg-indigoDeep text-cream shadow-sm'
                      : 'bg-sand text-ink hover:bg-sandDark'
                  "
                >
                  {{ tab.label }}
                </button>
              }
            </div>
          </div>

          <!-- Strictly One-Off Notice Banner -->
          <div class="mb-10 rounded-2xl bg-indigoDeep text-cream p-5 sm:p-6 border border-turmeric/40 shadow-soft flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-turmeric/20 border border-turmeric/50 text-turmeric flex items-center justify-center shrink-0 font-serif font-bold text-lg">
              1/1
            </div>
            <div class="flex-1">
              <p class="text-xs font-bold uppercase tracking-[0.18em] text-turmeric">Strictly One-Off Authenticity Guarantee</p>
              <p class="mt-1 text-sm sm:text-base text-cream/95 leading-relaxed">
                All products are strictly one-off. Because each dubati is hand-stitched from vintage recycled sarees, no two blankets will ever be identical. <strong>Only 1 piece exists per design</strong>—once reserved and sold, it can never be restocked.
              </p>
            </div>
          </div>

          <div class="stitch-divider mb-10"></div>

          @if (loadingProducts()) {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              @for (item of [1, 2, 3]; track item) {
                <div class="bg-cream rounded-3xl border border-sandDark h-[420px] animate-pulse"></div>
              }
            </div>
          } @else if (apiError()) {
            <div class="bg-sand/70 border border-sandDark rounded-3xl p-8 text-center max-w-xl mx-auto">
              <p class="font-serif text-xl font-bold text-ink">Unable to load live 1-of-1 inventory</p>
              <p class="mt-2 text-sm text-inkMuted">
                Ensure the FastAPI backend is running and reachable, then retry to see real-time availability.
              </p>
              <button
                type="button"
                (click)="loadCatalog()"
                class="mt-5 px-6 py-2.5 rounded-full bg-terracotta text-cream text-sm font-semibold hover:bg-terracottaDark transition-colors"
              >
                Retry Loading Collection
              </button>
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              @for (product of filteredProducts(); track product.id) {
                <article
                  class="group bg-cream rounded-3xl border border-sandDark overflow-hidden shadow-soft hover:shadow-lift transition-all duration-300 flex flex-col"
                  [class.opacity-80]="product.status === 'sold'"
                >
                  <!-- Quilt Preview -->
                  <div class="relative aspect-[5/4] overflow-hidden bg-sand cursor-pointer" (click)="selectedProduct.set(product)">
                    <div class="w-full h-full transform group-hover:scale-105 transition-transform duration-500">
                      <app-dubati-visual [product]="product" prefix="grid" />
                    </div>

                    <div class="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-1.5">
                      <span class="px-2.5 py-1 rounded-full bg-terracotta text-cream text-[11px] font-bold tracking-wide shadow-sm">
                        1 of 1 • One-Off
                      </span>
                      <span class="px-2.5 py-1 rounded-full bg-indigoDeep/90 text-cream text-[11px] font-semibold shadow-sm">
                        {{ product.sarees_recycled }} Sarees Rescued
                      </span>
                    </div>

                    <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      @if (product.status === 'available') {
                        <span class="px-2.5 py-1 rounded-lg bg-cream/95 text-terracotta text-[11px] font-bold shadow-sm flex items-center gap-1.5">
                          <span class="w-1.5 h-1.5 rounded-full bg-terracotta"></span>
                          Only 1 available
                        </span>
                      } @else if (product.status === 'reserved') {
                        <span class="px-2.5 py-1 rounded-lg bg-turmeric text-ink text-[11px] font-bold shadow-sm">
                          Reserved in Checkout
                        </span>
                      } @else {
                        <span class="px-2.5 py-1 rounded-lg bg-ink text-cream text-[11px] font-bold shadow-sm">
                          Sold — Gone Forever
                        </span>
                      }
                      <span class="px-2.5 py-1 rounded-lg bg-ink/80 text-cream text-[11px] font-medium backdrop-blur-sm">
                        {{ product.category_label }}
                      </span>
                    </div>
                  </div>

                  <!-- Card Body -->
                  <div class="p-5 sm:p-6 flex flex-col flex-1">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <p class="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                          {{ product.palette_name }} • {{ product.code }}
                        </p>
                        <h3 class="font-serif text-xl font-bold text-ink mt-0.5 group-hover:text-terracotta transition-colors">
                          <a [routerLink]="['/dubati', product.id]">{{ product.name }}</a>
                        </h3>
                      </div>
                      <span class="font-serif text-xl font-bold text-ink shrink-0">
                        ₹{{ product.price_inr | number: '1.0-0' : 'en-IN' }}
                      </span>
                    </div>

                    <div class="mt-3 space-y-1 text-xs text-inkMuted">
                      <p><strong class="text-ink">Size:</strong> {{ product.dimensions }}</p>
                      <p><strong class="text-ink">Artisan:</strong> Hand-stitched by {{ product.artisan_name }} (Macche)</p>
                    </div>

                    <div class="mt-5 pt-4 border-t border-sandDark/70 flex items-center gap-2.5 mt-auto">
                      <button
                        type="button"
                        (click)="selectedProduct.set(product)"
                        class="flex-1 py-2.5 px-3 rounded-full border border-indigoDeep/35 text-indigoDeep text-xs sm:text-sm font-semibold hover:bg-sand transition-colors"
                      >
                        Quick View
                      </button>
                      <button
                        type="button"
                        [disabled]="product.status !== 'available'"
                        (click)="reserveProduct(product)"
                        class="flex-1 py-2.5 px-3 rounded-full text-xs sm:text-sm font-semibold transition-colors shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        [ngClass]="
                          product.status !== 'available'
                            ? 'bg-inkMuted text-cream'
                            : cart.hasItem(product.id)
                            ? 'bg-indigoDeep text-cream hover:bg-indigoDeep/90'
                            : 'bg-terracotta text-cream hover:bg-terracottaDark'
                        "
                      >
                        @if (product.status === 'sold') {
                          Sold (1/1)
                        } @else if (product.status === 'reserved') {
                          Reserved
                        } @else if (cart.hasItem(product.id)) {
                          In Your Bag (1/1)
                        } @else {
                          Reserve 1 of 1
                        }
                      </button>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        </div>
      </section>

      <!-- ==================== 7. 4-STEP HAND-STITCHING PROCESS ==================== -->
      <section id="craft" class="py-16 sm:py-24 bg-sand/85 border-y border-sandDark/80 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-14">
            <span class="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">Slow Craft Tradition</span>
            <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-bold text-ink">
              From Vintage Saree to Heirloom Dubati
            </h2>
            <p class="mt-3 text-inkMuted text-sm sm:text-base">
              Rooted in North Karnataka’s cherished household art of <em>kowdi</em> and <em>dubati</em> quilting, every one-off piece passes through four mindful stages.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative">
            <div class="bg-cream rounded-2xl p-6 sm:p-7 border border-sandDark shadow-soft relative stitched-card">
              <div class="flex items-center justify-between mb-5">
                <span class="font-serif text-3xl font-bold text-terracotta/35">01</span>
                <div class="w-10 h-10 rounded-full bg-sand flex items-center justify-center text-terracotta">✓</div>
              </div>
              <h3 class="font-serif text-xl font-bold text-ink">Saree Collection & Sanitization</h3>
              <p class="mt-2.5 text-sm text-inkMuted leading-relaxed">
                Pre-loved pure cotton sarees are collected from Karnataka households, thoroughly sanitized, sun-washed with natural soapnut water, and inspected for fiber strength.
              </p>
            </div>

            <div class="bg-cream rounded-2xl p-6 sm:p-7 border border-sandDark shadow-soft relative stitched-card">
              <div class="flex items-center justify-between mb-5">
                <span class="font-serif text-3xl font-bold text-terracotta/35">02</span>
                <div class="w-10 h-10 rounded-full bg-sand flex items-center justify-center text-indigoDeep">▤</div>
              </div>
              <h3 class="font-serif text-xl font-bold text-ink">Hand-Layering for Semi-Thick Warmth</h3>
              <p class="mt-2.5 text-sm text-inkMuted leading-relaxed">
                Four to six saree layers are artfully stacked flat—curating contrasting Ilkal borders and earthy pallus to achieve breathable, all-season semi-thick comfort.
              </p>
            </div>

            <div class="bg-cream rounded-2xl p-6 sm:p-7 border border-sandDark shadow-soft relative stitched-card">
              <div class="flex items-center justify-between mb-5">
                <span class="font-serif text-3xl font-bold text-terracotta/35">03</span>
                <div class="w-10 h-10 rounded-full bg-sand flex items-center justify-center text-terracotta">✂</div>
              </div>
              <h3 class="font-serif text-xl font-bold text-ink">Traditional Running-Stitch</h3>
              <p class="mt-2.5 text-sm text-inkMuted leading-relaxed">
                Gathering in afternoon porch circles, Macche housewives sew thousands of rhythmic Kantha/Kowdi running stitches by hand, binding the layers into rippled softness.
              </p>
            </div>

            <div class="bg-cream rounded-2xl p-6 sm:p-7 border border-sandDark shadow-soft relative stitched-card">
              <div class="flex items-center justify-between mb-5">
                <span class="font-serif text-3xl font-bold text-terracotta/35">04</span>
                <div class="w-10 h-10 rounded-full bg-sand flex items-center justify-center text-turmeric">✦</div>
              </div>
              <h3 class="font-serif text-xl font-bold text-ink">Final Inspection & One-Off Tagging</h3>
              <p class="mt-2.5 text-sm text-inkMuted leading-relaxed">
                Edges are hand-hemmed, the quilt is inspected and sun-aired in Macche’s breeze, and a numbered <strong>1 of 1</strong> cotton tag signed by the artisan is stitched on.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== 8. ARTISANS OF MACCHE VILLAGE ==================== -->
      <section id="artisans" class="py-16 sm:py-24">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
            <div class="lg:col-span-7">
              <span class="text-xs font-bold uppercase tracking-[0.2em] text-terracotta">Rural Indian Art Representation</span>
              <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
                The Women Artisans of Macche Village, Karnataka
              </h2>
              <p class="mt-4 text-inkMuted leading-relaxed text-sm sm:text-base">
                Situated in the scenic Belagavi district of Karnataka, the housewives of <strong class="text-ink">Macche village</strong> have safeguarded the art of dubati making across generations. What began as a tender household ritual for welcoming newborns and preparing for monsoon nights has blossomed into a dignified rural collective.
              </p>
              <p class="mt-3 text-inkMuted leading-relaxed text-sm sm:text-base">
                Working right from their homes between family routines, our 45+ women artisans earn direct, fair wages for every one-off blanket they stitch—supporting children’s education and rural household independence without leaving their village.
              </p>
            </div>
            <div class="lg:col-span-5">
              <div class="bg-indigoDeep text-cream rounded-3xl p-7 sm:p-8 relative overflow-hidden shadow-lift">
                <div class="absolute top-0 right-0 w-32 h-32 bg-turmeric/15 rounded-full -mr-10 -mt-10"></div>
                <p class="font-serif italic text-xl sm:text-2xl leading-snug text-cream/95">
                  “When we stitch an old saree into a dubati, we don’t throw away its story—we fold its warmth into a one-of-a-kind gift for a new home.”
                </p>
                <div class="stitch-divider-light my-5"></div>
                <div class="flex items-center justify-between text-xs uppercase tracking-widest text-turmeric font-semibold">
                  <span>Macche Mahila Collective</span>
                  <span>Belagavi, Karnataka</span>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            @for (artisan of artisans(); track artisan.id) {
              <article class="bg-sand/60 rounded-3xl p-7 border border-sandDark hover:shadow-soft transition-all flex flex-col">
                <div class="flex items-center gap-4 mb-5">
                  <div class="w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-sm border-2 border-cream">
                    <svg viewBox="0 0 80 80" class="w-full h-full">
                      <rect width="80" height="80" [attr.fill]="artisan.avatar_bg" />
                      <circle cx="40" cy="40" r="32" fill="none" stroke="#D49A2A" stroke-width="1.5" stroke-dasharray="4 3" />
                      <path d="M0 62 Q40 48 80 62 L80 80 L0 80 Z" [attr.fill]="artisan.avatar_accent" opacity="0.9" />
                      <text x="40" y="45" text-anchor="middle" font-family="Playfair Display, serif" font-size="24" font-weight="700" fill="#FAF6F0">
                        {{ artisan.initials }}
                      </text>
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-serif text-xl font-bold text-ink">{{ artisan.name }}</h3>
                    <p class="text-xs font-semibold text-terracotta uppercase tracking-wider mt-0.5">
                      {{ artisan.years_craft }} Years of Craft
                    </p>
                    <p class="text-xs text-inkMuted mt-0.5">{{ artisan.specialty }}</p>
                  </div>
                </div>
                <p class="text-sm text-inkMuted italic leading-relaxed flex-grow">
                  “{{ artisan.quote }}”
                </p>
                <div class="mt-5 pt-4 border-t border-sandDark/70 flex items-center justify-between text-xs text-inkMuted">
                  <span>{{ artisan.village_ward }}</span>
                  <span class="font-semibold text-indigoDeep">{{ artisan.pieces_stitched }}+ One-Offs Stitched</span>
                </div>
              </article>
            }
          </div>
        </div>
      </section>

      <!-- ==================== 9. CIRCULAR SUSTAINABILITY & IMPACT ==================== -->
      <section id="sustainability" class="py-16 sm:py-24 bg-indigoDeep text-cream relative overflow-hidden">
        <div class="absolute inset-x-0 top-3 stitch-divider-light opacity-50"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div class="text-center max-w-2xl mx-auto mb-14">
            <span class="text-xs font-bold uppercase tracking-[0.2em] text-turmeric">Circular Craft • Measurable Impact</span>
            <h2 class="mt-2 font-serif text-3xl sm:text-4xl font-bold text-cream">
              Gentle on the Earth, Soft on Your Skin
            </h2>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 mb-14">
            <div class="bg-cream/5 border border-cream/15 rounded-2xl p-6 text-center backdrop-blur-sm">
              <p class="font-serif text-3xl sm:text-4xl font-bold text-turmeric">2,800+</p>
              <p class="mt-2 text-xs sm:text-sm text-cream/85 font-medium">Vintage Sarees Rescued from Landfills</p>
            </div>
            <div class="bg-cream/5 border border-cream/15 rounded-2xl p-6 text-center backdrop-blur-sm">
              <p class="font-serif text-3xl sm:text-4xl font-bold text-turmeric">5.6M L</p>
              <p class="mt-2 text-xs sm:text-sm text-cream/85 font-medium">Fresh Water Saved vs. New Textiles</p>
            </div>
            <div class="bg-cream/5 border border-cream/15 rounded-2xl p-6 text-center backdrop-blur-sm">
              <p class="font-serif text-3xl sm:text-4xl font-bold text-turmeric">0%</p>
              <p class="mt-2 text-xs sm:text-sm text-cream/85 font-medium">Industrial Dye or Machine Power Used</p>
            </div>
            <div class="bg-cream/5 border border-cream/15 rounded-2xl p-6 text-center backdrop-blur-sm">
              <p class="font-serif text-3xl sm:text-4xl font-bold text-turmeric">100%</p>
              <p class="mt-2 text-xs sm:text-sm text-cream/85 font-medium">Rural Women Artisan Representation</p>
            </div>
          </div>

          <div class="bg-cream/8 border border-cream/15 rounded-3xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7">
              <h3 class="font-serif text-2xl sm:text-3xl font-bold text-cream">
                Why Recycled Cotton Sarees Make the Softest Semi-Thick Blankets
              </h3>
              <p class="mt-4 text-sm sm:text-base text-cream/80 leading-relaxed">
                Unlike factory-bleached comforters stuffed with synthetic polyester, pre-loved Indian cotton sarees have already been worn and washed to cloud-like softness. When 4 to 6 breathable layers are hand-stitched together by Macche artisans, natural air pockets form between the weaves—keeping you comfortable under a fan or AC on warm nights and gently cozy through monsoon and winter breezes.
              </p>
            </div>
            <div class="lg:col-span-5 space-y-3.5 text-sm">
              <div class="flex items-start gap-3 bg-cream/5 p-3.5 rounded-xl border border-cream/10">
                <span class="text-turmeric font-bold">01.</span>
                <span class="text-cream/90"><strong>Zero Synthetic Fill:</strong> 100% breathable layered cotton—never traps sweat or heat.</span>
              </div>
              <div class="flex items-start gap-3 bg-cream/5 p-3.5 rounded-xl border border-cream/10">
                <span class="text-turmeric font-bold">02.</span>
                <span class="text-cream/90"><strong>Zero Electricity or New Dyes:</strong> Hand-stitched in daylight using existing vintage saree colors.</span>
              </div>
              <div class="flex items-start gap-3 bg-cream/5 p-3.5 rounded-xl border border-cream/10">
                <span class="text-turmeric font-bold">03.</span>
                <span class="text-cream/90"><strong>Truly One-Off Heirloom:</strong> Only one exists in the world, and it softens further with every wash.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <app-quick-view-modal
      [product]="selectedProduct()"
      (close)="selectedProduct.set(null)"
      (reserve)="reserveProduct($event)"
    />
  `,
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly onCatalogRefresh = () => this.loadCatalog();

  readonly products = signal<Product[]>([]);
  readonly artisans = signal<Artisan[]>([]);
  readonly loadingProducts = signal(true);
  readonly apiError = signal(false);
  readonly activeFilter = signal<'all' | 'double' | 'single' | 'throw'>('all');
  readonly selectedProduct = signal<Product | null>(null);

  readonly filterTabs: { key: 'all' | 'double' | 'single' | 'throw'; label: string }[] = [
    { key: 'all', label: 'All Dubatis' },
    { key: 'double', label: 'Double Bed' },
    { key: 'single', label: 'Single Bed' },
    { key: 'throw', label: 'Throws & Wraps' },
  ];

  readonly filteredProducts = computed(() => {
    const filter = this.activeFilter();
    const list = this.products();
    return filter === 'all' ? list : list.filter((p) => p.category === filter);
  });

  ngOnInit(): void {
    this.loadCatalog();
    this.loadArtisans();
    window.addEventListener('macche-catalog-refresh', this.onCatalogRefresh);
  }

  ngOnDestroy(): void {
    window.removeEventListener('macche-catalog-refresh', this.onCatalogRefresh);
  }

  loadCatalog(): void {
    this.loadingProducts.set(true);
    this.apiError.set(false);
    this.api.getProducts().subscribe({
      next: (data) => {
        this.products.set(data);
        this.cart.syncWithLiveProducts(data);
        this.loadingProducts.set(false);
      },
      error: () => {
        this.loadingProducts.set(false);
        this.apiError.set(true);
      },
    });
  }

  loadArtisans(): void {
    this.api.getArtisans().subscribe({
      next: (data) => this.artisans.set(data),
    });
  }

  reserveProduct(product: Product): void {
    const result = this.cart.addItem(product);
    if (result.added) {
      this.toast.show(`Reserved "${product.name}" (1 of 1) in your bag`);
    } else if (result.reason) {
      this.toast.show(result.reason);
    }
  }
}
