'use client';

import { useState } from 'react';
import { ArrowRight, CalendarDays, ChevronDown, LockKeyhole, Menu, X } from 'lucide-react';

export function GoldAgeHeader({ onBuyerLogin }: { onBuyerLogin?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="ga-header-shell">
      <div className="ga-header">
        <a href="/" className="ga-brand" aria-label="GoldAge HK home">
          <img src="/images/goldage-logo-clear.png" alt="Goldage Jewellery Limited" />
        </a>
        <nav className={menuOpen ? 'ga-nav is-open' : 'ga-nav'} aria-label="Primary navigation">
          <a href="/#gallery" onClick={close}>Collections</a>
          <a href="/manufacturing" onClick={close}>Manufacturing</a>
          <a href="/#compliance" onClick={close}>Compliance</a>
          <div className="ga-nav-group">
            <a href="/#services" onClick={close}>About <ChevronDown /></a>
            <div className="ga-submenu">
              <a href="/#services" onClick={close}>About GoldAge</a>
              <a href="/#appointments" onClick={close}><CalendarDays /> Appointments for international buyers.</a>
            </div>
          </div>
        </nav>
        <div className="ga-header-actions">
          {onBuyerLogin ? (
            <button className="ga-login-button" onClick={onBuyerLogin}><LockKeyhole /> Buyer login</button>
          ) : (
            <a className="ga-login-button" href="/#buyer-access"><LockKeyhole /> Buyer login</a>
          )}
          <a className="ga-access-link" href="/#kyc">Wholesale access <ArrowRight /></a>
          <button className="ga-menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function GoldAgeFooter() {
  return (
    <footer className="ga-footer">
      <div className="ga-footer-brand">
        <img src="/images/goldage-logo-clear.png" alt="Goldage Jewellery Limited" />
        <p>B2B jewelry development, manufacturing and international buyer support from Hong Kong.</p>
      </div>
      <div><span>Explore</span><a href="/#gallery">Collections</a><a href="/manufacturing">Manufacturing</a><a href="/#services">About</a></div>
      <div><span>Trade</span><a href="/#buyer-access">Buyer login</a><a href="/#kyc">Wholesale access</a><a href="/#appointments">International appointments</a></div>
      <p className="ga-copyright">© 2026 Goldage Jewellery Limited. All rights reserved.</p>
    </footer>
  );
}
