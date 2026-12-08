import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { isSafeUrl, subscribeNewsletter } from '../lib/api';

export function Footer() {
  const { content } = useSite();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setFeedback('');
    try {
      const res = await subscribeNewsletter(email.trim());
      setStatus('success');
      setFeedback(res.message);
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setFeedback(err.message || 'Unable to subscribe right now.');
    }
  }

  const categories = ['Sports Car', 'SUV', 'Exotic', 'Coupe', 'Sedan'];

  return (
    <footer className="bg-[#09090B] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand & Newsletter */}
          <div className="md:col-span-5 space-y-6">
            <div>
              <Link
                to="/"
                className="font-display text-3xl font-semibold tracking-[0.14em] uppercase text-white"
              >
                RAJI AUTOS
              </Link>
              <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-sm">
                International private showroom for collector-grade sports cars, flagship SUVs,
                executive sedans, and limited-production exotic automobiles.
              </p>
            </div>

            <div className="pt-2 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-3">
                Private Allocation Alerts
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for allocation alerts"
                  className="flex-1 min-w-0 bg-[#111114] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#B6FF2E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="px-4 py-2.5 bg-[#B6FF2E] text-[#09090B] text-xs font-semibold hover:bg-[#A3EB1C] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {status === 'success' ? (
                    <>
                      <Check className="w-4 h-4" />
                      Joined
                    </>
                  ) : (
                    <>
                      Join
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
              {feedback && (
                <p
                  className={`mt-2 text-xs ${
                    status === 'error' ? 'text-red-400' : 'text-[#B6FF2E]'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Showroom
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link to="/" className="hover:text-[#B6FF2E] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/inventory" className="hover:text-[#B6FF2E] transition-colors">
                  Our Inventory
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#B6FF2E] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#B6FF2E] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#B6FF2E] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Inventory Categories */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Categories
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/inventory?bodyType=${encodeURIComponent(cat)}`}
                    className="hover:text-[#B6FF2E] transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Flagship Gallery
            </h4>
            <div className="space-y-2 text-sm text-zinc-300">
              <p>{content.contact_address}</p>
              <p>{content.contact_city}</p>
              <p className="pt-1 font-mono text-xs text-zinc-400 tabular-nums">
                {content.contact_phone}
              </p>
              <p className="text-xs text-zinc-400">{content.contact_email}</p>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-zinc-400">
              {isSafeUrl(content.social_instagram) && (
                <a
                  href={content.social_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#B6FF2E] transition-colors"
                >
                  Instagram
                </a>
              )}
              {isSafeUrl(content.social_youtube) && (
                <a
                  href={content.social_youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#B6FF2E] transition-colors"
                >
                  YouTube
                </a>
              )}
              {isSafeUrl(content.social_linkedin) && (
                <a
                  href={content.social_linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#B6FF2E] transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {isSafeUrl(content.social_x) && (
                <a
                  href={content.social_x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#B6FF2E] transition-colors"
                >
                  X
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            <Link
              to="/admin"
              aria-label="RAJI AUTOS Internal Console"
              className="hover:text-zinc-400 transition-colors cursor-default"
            >
              ©
            </Link>{' '}
            {new Date().getFullYear()} RAJI AUTOS LLC. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/terms#privacy" className="hover:text-zinc-300 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-zinc-300 transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
