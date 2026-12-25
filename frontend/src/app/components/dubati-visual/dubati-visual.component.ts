import { Component, Input, computed, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Product } from '../../models/dubati.model';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dubati-visual',
  standalone: true,
  template: `
    @if (resolvedImage(); as imgUrl) {
      <img
        [src]="imgUrl"
        [alt]="product.name + ' hand-stitched one-off saree patchwork quilt'"
        class="w-full h-full object-cover"
        loading="lazy"
      />
    } @else {
      <div class="w-full h-full" [innerHTML]="svgMarkup()"></div>
    }
  `,
})
export class DubatiVisualComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly api = inject(ApiService);

  @Input({ required: true }) product!: Product;
  @Input() prefix = 'card';

  readonly resolvedImage = computed(() => this.api.resolveImageUrl(this.product?.image_url));

  private safeHex(color: string, fallback: string): string {
    return /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : fallback;
  }

  private escapeAttr(val: string): string {
    return val.replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case '&':
          return '&amp;';
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '"':
          return '&quot;';
        default:
          return '&#39;';
      }
    });
  }

  readonly svgMarkup = computed<SafeHtml>(() => {
    const p = this.product;
    if (!p) return '';
    const bg = this.safeHex(p.theme.bg, '#B85032');
    const patch1 = this.safeHex(p.theme.patch1, '#D49A2A');
    const patch2 = this.safeHex(p.theme.patch2, '#6F2C1E');
    const patch3 = this.safeHex(p.theme.patch3, '#EFE6D8');
    const accent = this.safeHex(p.theme.accent, '#1E2F4D');
    const stitch = this.safeHex(p.theme.stitch, '#FAF6F0');
    const motif = p.theme.motif;
    const pid = this.escapeAttr(`${this.prefix}-${p.id}`.replace(/[^a-zA-Z0-9_-]/g, ''));
    const safeName = this.escapeAttr(p.name);

    let motifMarkup = '';
    if (motif === 'diamonds') {
      motifMarkup = `
        <pattern id="m-${pid}" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M16 3 L29 16 L16 29 L3 16 Z" fill="none" stroke="${stitch}" stroke-width="1.2" opacity="0.5"/>
          <circle cx="16" cy="16" r="2.5" fill="${patch1}" opacity="0.8"/>
        </pattern>
      `;
    } else if (motif === 'florals') {
      motifMarkup = `
        <pattern id="m-${pid}" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="3" fill="${patch1}" opacity="0.85"/>
          <circle cx="20" cy="12" r="2.8" fill="${stitch}" opacity="0.65"/>
          <circle cx="20" cy="28" r="2.8" fill="${stitch}" opacity="0.65"/>
          <circle cx="12" cy="20" r="2.8" fill="${stitch}" opacity="0.65"/>
          <circle cx="28" cy="20" r="2.8" fill="${stitch}" opacity="0.65"/>
        </pattern>
      `;
    } else if (motif === 'temples') {
      motifMarkup = `
        <pattern id="m-${pid}" width="24" height="24" patternUnits="userSpaceOnUse">
          <polygon points="12,3 22,21 2,21" fill="${patch1}" opacity="0.72"/>
          <polygon points="12,10 17,20 7,20" fill="${bg}" opacity="0.8"/>
        </pattern>
      `;
    } else {
      motifMarkup = `
        <pattern id="m-${pid}" width="22" height="22" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="22" y2="6" stroke="${patch1}" stroke-width="2" opacity="0.65"/>
          <line x1="0" y1="15" x2="22" y2="15" stroke="${stitch}" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.6"/>
        </pattern>
      `;
    }

    const svg = `
      <svg viewBox="0 0 400 320" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeName} hand-stitched one-off saree patchwork quilt">
        <defs>
          ${motifMarkup}
          <pattern id="t-${pid}" width="18" height="18" patternUnits="userSpaceOnUse">
            <polygon points="9,2 16,16 2,16" fill="${accent}" opacity="0.78"/>
          </pattern>
        </defs>
        <rect width="400" height="320" fill="${bg}" />
        <rect width="400" height="320" fill="url(#m-${pid})" />
        <rect x="18" y="18" width="175" height="145" rx="4" fill="${patch1}" opacity="0.92" />
        <rect x="18" y="18" width="175" height="145" rx="4" fill="url(#m-${pid})" opacity="0.45" />
        <rect x="18" y="138" width="175" height="16" fill="${accent}" opacity="0.88" />
        <rect x="205" y="18" width="177" height="110" rx="4" fill="${patch3}" opacity="0.94" />
        <rect x="205" y="18" width="177" height="18" fill="${patch2}" opacity="0.85" />
        <rect x="205" y="36" width="177" height="16" fill="url(#t-${pid})" />
        <rect x="18" y="175" width="175" height="127" rx="4" fill="${patch2}" opacity="0.93" />
        <rect x="30" y="188" width="151" height="101" rx="3" fill="none" stroke="${patch1}" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.75"/>
        <rect x="205" y="140" width="177" height="162" rx="4" fill="${bg}" />
        <rect x="205" y="140" width="177" height="162" rx="4" fill="url(#m-${pid})" />
        <rect x="205" y="274" width="177" height="18" fill="${patch1}" opacity="0.88" />
        <g stroke="${stitch}" stroke-width="1.4" stroke-dasharray="6 5" opacity="0.72" stroke-linecap="round">
          <line x1="10" y1="48" x2="390" y2="48" />
          <line x1="10" y1="92" x2="390" y2="92" />
          <line x1="10" y1="136" x2="390" y2="136" />
          <line x1="10" y1="180" x2="390" y2="180" />
          <line x1="10" y1="224" x2="390" y2="224" />
          <line x1="10" y1="268" x2="390" y2="268" />
        </g>
        <rect x="8" y="8" width="384" height="304" rx="8" fill="none" stroke="${stitch}" stroke-width="1.6" stroke-dasharray="7 5" opacity="0.78" />
      </svg>
    `;
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  });
}
