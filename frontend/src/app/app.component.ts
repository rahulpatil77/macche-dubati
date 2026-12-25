import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer.component';
import { CheckoutModalComponent } from './components/checkout-modal/checkout-modal.component';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    CartDrawerComponent,
    CheckoutModalComponent,
    ToastComponent,
  ],
  template: `
    <app-header />
    <router-outlet />
    <app-footer />

    <app-cart-drawer (checkout)="checkoutOpen.set(true)" />
    <app-checkout-modal
      [open]="checkoutOpen()"
      (close)="checkoutOpen.set(false)"
      (orderCompleted)="onOrderCompleted()"
    />
    <app-toast />
  `,
})
export class AppComponent {
  readonly checkoutOpen = signal(false);

  onOrderCompleted(): void {
    // Reload route state seamlessly if user is on home or detail page
    window.dispatchEvent(new CustomEvent('macche-catalog-refresh'));
  }
}
