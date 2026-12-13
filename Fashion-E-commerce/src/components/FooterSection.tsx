'use client';

import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { BRAND_NAME } from '../data/mockData';
import { CURRENCIES, useCurrency } from '../context/CurrencyContext';

export function FooterSection() {
  const { currency, setCurrency } = useCurrency();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#E5E2DC] bg-[#F6F5F1] text-[#181818]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-12 lg:gap-10">
          {/* Private Atelier Dispatch Newsletter */}
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6A63]">
              PRIVATE ATELIER DISPATCH
            </p>
            <h3 className="font-serif text-2xl md:text-[26px] font-normal text-[#181818] mt-2 leading-snug max-w-sm">
              Receive private invitations to seasonal previews and limited editions.
            </h3>

            {subscribed ? (
              <div className="mt-6 inline-flex items-center gap-2 text-xs text-[#181818] py-2 border-b border-[#181818]">
                <Check className="w-3.5 h-3.5 stroke-[2]" />
                <span>You are on the Milan Atelier guest list.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-6 flex items-center border-b border-[#181818] max-w-sm pb-2"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full bg-transparent text-xs text-[#181818] placeholder:text-[#8C8275] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.22em] uppercase font-medium text-[#181818] hover:opacity-65 transition-opacity pl-3 cursor-pointer shrink-0"
                >
                  <span>JOIN</span>
                  <ArrowRight className="w-3 h-3 stroke-[1.5]" />
                </button>
              </form>
            )}
          </div>

          {/* Client Care */}
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6E6A63] mb-4">
              CLIENT CARE
            </p>
            <ul className="space-y-2.5 text-xs text-[#6E6A63]">
              <li>
                <a href="#lookbook" className="hover:text-[#181818] transition-colors">
                  DHL Express Shipping & Duties (DDP)
                </a>
              </li>
              <li>
                <a href="/collection" className="hover:text-[#181818] transition-colors">
                  Complimentary 30-Day Returns
                </a>
              </li>
              <li>
                <a href="#the-rail" className="hover:text-[#181818] transition-colors">
                  International Size Conversion
                </a>
              </li>
              <li>
                <a href="#atelier" className="hover:text-[#181818] transition-colors">
                  Garment Care & Atelier Repair
                </a>
              </li>
            </ul>
          </div>

          {/* The House */}
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6E6A63] mb-4">
              THE HOUSE
            </p>
            <ul className="space-y-2.5 text-xs text-[#6E6A63]">
              <li>
                <a href="#atelier" className="hover:text-[#181818] transition-colors">
                  Milan Atelier & Craftsmanship
                </a>
              </li>
              <li>
                <a href="#atelier" className="hover:text-[#181818] transition-colors">
                  Traceable Natural Fibres
                </a>
              </li>
              <li>
                <span className="text-[#8C8275]">Flagships: Milan · Paris · Tokyo</span>
              </li>
              <li>
                <span className="text-[#8C8275]">concierge@vela-atelier.com</span>
              </li>
            </ul>
          </div>

          {/* Currency & Legal */}
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6E6A63] mb-4">
              REGION & LEGAL
            </p>
            <div className="flex flex-wrap gap-1.5 mb-5">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`px-2.5 py-1 text-[10px] tracking-[0.16em] border transition-colors cursor-pointer ${
                    currency === c.code
                      ? 'bg-[#181818] text-[#F6F5F1] border-[#181818]'
                      : 'border-[#E5E2DC] text-[#6E6A63] hover:border-[#181818] hover:text-[#181818]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <ul className="space-y-2 text-[11px] text-[#8C8275]">
              <li>Privacy Policy (GDPR Compliant)</li>
              <li>Terms of Sale & Conditions</li>
              <li>Cookie Preferences</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-16 pt-6 border-t border-[#E5E2DC] flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-[#8C8275] tracking-[0.2em] uppercase">
          <span className="font-serif text-lg tracking-[0.34em] text-[#181818]">
            {BRAND_NAME}
          </span>
          <span>INTERNATIONAL FLAGSHIP · SECURE STRIPE & DHL EXPRESS</span>
          <span>© 2026 {BRAND_NAME} ATELIER</span>
        </div>
      </div>
    </footer>
  );
}
