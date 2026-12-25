import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <footer class="bg-sand border-t border-sandDark pt-16 pb-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-sandDark">
          <!-- Brand & Origin -->
          <div class="lg:col-span-4">
            <div class="flex items-center gap-2.5">
              <span class="font-serif text-2xl font-bold text-ink">Macche Dubati</span>
            </div>
            <p class="mt-3 text-sm text-inkMuted leading-relaxed">
              Handcrafted with pride in <strong class="text-ink">Macche Village, Belagavi District, Karnataka, India</strong>. Celebrating rural women’s textile heritage through strictly one-off, zero-waste, hand-stitched recycled saree blankets.
            </p>
            <p class="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-terracotta bg-cream px-3 py-1.5 rounded-full border border-sandDark">
              ✦ Direct from Macche Village Collective • All Pieces 1 of 1
            </p>
          </div>

          <!-- Care Instructions Summary -->
          <div class="lg:col-span-3">
            <h4 class="font-serif text-base font-bold text-ink mb-3">Dubati Care Guide</h4>
            <ul class="space-y-2 text-sm text-inkMuted">
              <li>• Gentle cold machine or hand wash</li>
              <li>• Use mild, eco-friendly liquid detergent</li>
              <li>• Line dry in shade to preserve vintage hues</li>
              <li>• Reversible—flip occasionally for even wear</li>
            </ul>
          </div>

          <!-- Quick Links -->
          <div class="lg:col-span-2">
            <h4 class="font-serif text-base font-bold text-ink mb-3">Explore</h4>
            <ul class="space-y-2 text-sm text-inkMuted">
              <li><a routerLink="/" fragment="shop" class="hover:text-terracotta transition-colors">Shop One-Offs</a></li>
              <li><a routerLink="/track" class="hover:text-terracotta transition-colors">Track Your Order</a></li>
              <li><a routerLink="/account" class="hover:text-terracotta transition-colors">My Account & Orders</a></li>
              <li><a routerLink="/" fragment="craft" class="hover:text-terracotta transition-colors">Our Craft</a></li>
              <li><a routerLink="/" fragment="artisans" class="hover:text-terracotta transition-colors">Macche Artisans</a></li>
              <li><a routerLink="/admin" class="hover:text-terracotta transition-colors">Artisan Collective Admin</a></li>
            </ul>
          </div>

          <!-- Newsletter -->
          <div class="lg:col-span-3">
            <h4 class="font-serif text-base font-bold text-ink mb-2">Get Early Access to New One-Off Drops</h4>
            <p class="text-sm text-inkMuted mb-4">
              Because every dubati is 1 of 1 and sells out individually, join our list to preview newly stitched pieces from Macche first.
            </p>
            <form (ngSubmit)="submitNewsletter()" class="flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <input
                type="email"
                name="email"
                [(ngModel)]="email"
                required
                placeholder="you@example.com"
                class="w-full px-4 py-2.5 rounded-xl bg-cream border border-sandDark text-sm text-ink placeholder:text-inkMuted/60 focus:outline-none focus:border-terracotta"
              />
              <button
                type="submit"
                [disabled]="submitting()"
                class="px-5 py-2.5 rounded-xl bg-indigoDeep text-cream text-sm font-semibold hover:bg-terracotta transition-colors shrink-0 disabled:opacity-50"
              >
                {{ submitting() ? 'Joining...' : 'Join One-Off Drop List' }}
              </button>
            </form>
          </div>
        </div>

        <div class="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-inkMuted">
          <p>© 2026 Macche Dubati Artisan Collective. Hand-Stitched in Macche Village, Karnataka, India.</p>
          <p>Every stitch supports rural Indian women artisans.</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  email = '';
  readonly submitting = signal(false);

  submitNewsletter(): void {
    const trimmed = this.email.trim();
    if (!trimmed) return;
    this.submitting.set(true);
    this.api.subscribeNewsletter(trimmed).subscribe({
      next: (res) => {
        this.toast.show(res.message);
        this.email = '';
        this.submitting.set(false);
      },
      error: () => {
        this.toast.show('Could not subscribe right now. Please try again.');
        this.submitting.set(false);
      },
    });
  }
}
