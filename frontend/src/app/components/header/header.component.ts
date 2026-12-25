import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <!-- 1. TOP ANNOUNCEMENT BAR -->
    <div class="bg-indigoDeep text-cream text-[11px] sm:text-xs font-medium tracking-wide border-b border-turmeric/30">
      <div class="max-w-7xl mx-auto px-4 py-2.5 text-center flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <span class="text-turmeric font-bold">✦ Every Dubati is a One-Off (1 of 1)</span>
        <span class="opacity-50 hidden sm:inline">•</span>
        <span>Hand-Stitched from Recycled Sarees in Macche Village, Karnataka</span>
        <span class="opacity-50 hidden sm:inline">•</span>
        <span class="text-cream/90">Free Shipping Across India</span>
      </div>
    </div>

    <!-- 2. STICKY NAVIGATION HEADER -->
    <header class="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-sandDark/80 transition-all">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20">
          <!-- Brand Logo -->
          <a routerLink="/" class="flex items-center gap-3 group focus:outline-none">
            <div class="w-11 h-11 rounded-xl bg-indigoDeep flex items-center justify-center shadow-sm group-hover:bg-terracotta transition-colors duration-300">
              <svg class="w-6 h-6 text-cream" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="24" height="24" rx="4" stroke="#D49A2A" stroke-width="1.5" stroke-dasharray="3 2.5" />
                <path d="M9 22L23 10" stroke="#FAF6F0" stroke-width="1.8" stroke-linecap="round" />
                <circle cx="21.5" cy="11.3" r="1.4" fill="#D49A2A" />
                <path d="M9 12H15M17 20H23" stroke="#FAF6F0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2.5 2.5" />
              </svg>
            </div>
            <div>
              <span class="block font-serif text-xl sm:text-2xl font-bold tracking-tight text-ink leading-none">
                Macche Dubati
              </span>
              <span class="block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-terracotta mt-1">
                Macche, Karnataka
              </span>
            </div>
          </a>

          <!-- Desktop Navigation -->
          <nav class="hidden lg:flex items-center gap-7 text-sm font-medium text-inkMuted">
            <a routerLink="/" fragment="shop" class="hover:text-terracotta transition-colors py-1">Shop One-Offs</a>
            <a routerLink="/" fragment="craft" class="hover:text-terracotta transition-colors py-1">Our Craft</a>
            <a routerLink="/" fragment="artisans" class="hover:text-terracotta transition-colors py-1">Macche Artisans</a>
            <a routerLink="/track" class="hover:text-terracotta transition-colors py-1">Track Order</a>
            <a routerLink="/account" class="hover:text-terracotta transition-colors py-1 font-semibold text-indigoDeep">
              {{ auth.isLoggedIn() ? 'Hi, ' + auth.firstName() : 'Sign In' }}
            </a>
          </nav>

          <!-- Actions: Cart + Mobile Menu -->
          <div class="flex items-center gap-3">
            <a
              routerLink="/account"
              class="lg:hidden px-3 py-2 rounded-full border border-sandDark text-xs font-semibold text-indigoDeep hover:bg-sand transition-colors"
            >
              {{ auth.isLoggedIn() ? auth.firstName() : 'Sign In' }}
            </a>
            <button
              type="button"
              aria-label="Open shopping cart"
              (click)="cart.openDrawer()"
              class="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigoDeep text-cream text-sm font-medium hover:bg-terracotta transition-all duration-200 shadow-sm active:scale-95"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span class="hidden sm:inline">Cart</span>
              <span class="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold rounded-full bg-turmeric text-ink">
                {{ cart.count() }}
              </span>
            </button>

            <!-- Mobile Hamburger -->
            <button
              type="button"
              aria-label="Toggle navigation menu"
              (click)="mobileOpen.set(!mobileOpen())"
              class="lg:hidden p-2.5 rounded-xl border border-sandDark text-ink hover:bg-sand transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Dropdown Navigation -->
      @if (mobileOpen()) {
        <div class="lg:hidden bg-cream border-t border-sandDark/60 px-4 pt-2 pb-5 space-y-1 shadow-lg">
          <a routerLink="/" fragment="shop" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-base font-medium text-ink hover:bg-sand">Shop One-Offs</a>
          <a routerLink="/" fragment="craft" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-base font-medium text-ink hover:bg-sand">Our Craft</a>
          <a routerLink="/" fragment="artisans" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-base font-medium text-ink hover:bg-sand">Macche Artisans</a>
          <a routerLink="/track" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-base font-medium text-ink hover:bg-sand">Track Order</a>
          <a routerLink="/account" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-base font-medium text-indigoDeep hover:bg-sand">
            {{ auth.isLoggedIn() ? 'My Account & Orders' : 'Sign In / Register' }}
          </a>
          <a routerLink="/admin" (click)="mobileOpen.set(false)" class="block px-3 py-3 rounded-xl text-sm font-medium text-inkMuted hover:bg-sand">Admin Portal</a>
        </div>
      }
    </header>
  `,
})
export class HeaderComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  readonly mobileOpen = signal(false);
}
