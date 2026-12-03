import { Link } from 'react-router-dom';
import {
  Sprout,
  TrendingUp,
  Microscope,
  CloudSun,
  FlaskConical,
  MessageSquareText,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, LangCode, t } from '../i18n/translations';

export function LandingPage() {
  const { user, language, setLanguage } = useAuth();

  const questions = [
    {
      q: '1. What should I grow on my land?',
      a: 'AI Crop Recommendation trained on soil, season, rainfall, water availability, and expected profitability.',
      icon: Sprout,
    },
    {
      q: '2. How do I protect & nourish crops?',
      a: 'Soil Health Card fertilizer plans and instant AI crop leaf disease screening with safe organic & KVK guidance.',
      icon: Microscope,
    },
    {
      q: '3. What is happening with weather & land?',
      a: '5-day weather forecasts with spraying/irrigation advisories plus ISRO Bhuvan land & watershed context.',
      icon: CloudSun,
    },
    {
      q: '4. Where should I sell my produce?',
      a: 'Compare live/reference mandi prices across districts and states, arrivals, and eNAM market readiness.',
      icon: MapPin,
    },
    {
      q: '5. How do I maximize actual net profit?',
      a: 'Our flagship Profit Optimizer factors diesel, tolls, vehicle capacity, mandi fees, and transit spoilage.',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="min-h-screen bg-cream-100 text-charcoal">
      <header className="bg-white/95 backdrop-blur border-b border-forest-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-700 text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-forest-800 block leading-none">
                KrishiMitra
              </span>
              <span className="text-[11px] text-gray-500">{t(language, 'tagline')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LangCode)}
              className="border border-forest-100 bg-forest-50 text-forest-900 rounded-xl px-3 py-1.5 text-sm font-medium"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-forest-700 text-white text-sm font-semibold hover:bg-forest-800 transition"
              >
                Open Dashboard
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-forest-800 hover:bg-forest-50 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-forest-700 text-white text-sm font-semibold hover:bg-forest-800 transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-14">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-harvest-100 text-amber-900 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Built for Indian Farmers · 10 Indian Languages · Mobile-First
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-gray-900 leading-tight">
              Smart Farming.{' '}
              <span className="text-forest-700">Better Decisions.</span>{' '}
              Higher Profits.
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
              KrishiMitra brings crop recommendations, Soil Health Card fertilizer guidance, AI
              crop disease screening, weather alerts, and India’s smartest{' '}
              <strong className="text-forest-800">Mandi & Profit Optimizer</strong> into one
              simple mobile-friendly platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-forest-700 text-white font-semibold hover:bg-forest-800 shadow-sm transition"
              >
                Start Free Farmer Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-forest-200 text-forest-800 font-semibold hover:bg-forest-50 transition"
              >
                Try Demo Farmer (Pune)
              </Link>
            </div>
            <div className="flex flex-wrap gap-5 pt-3 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-leaf-600" />
                Honest live vs demo data labels
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-leaf-600" />
                OSRM road & diesel profit math
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-leaf-600" />
                Voice-ready AI assistant
              </span>
            </div>
          </div>

          {/* Illustrative Profit Optimizer Snapshot */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-forest-100 shadow-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">
                    Flagship Profit Optimizer
                  </p>
                  <h3 className="text-lg font-bold text-gray-900">100 Quintals Onion · From Pune</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-forest-50 text-forest-800">
                  Net Profit View
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  { mandi: 'Pune APMC (Local)', price: '₹2,000/q', transport: '₹6,200', net: '₹1,86,800', badge: 'Lowest Cost' },
                  { mandi: 'Lasalgaon APMC (Nashik)', price: '₹2,450/q', transport: '₹17,400', net: '₹2,18,500', badge: 'Best Risk-Adjusted', best: true },
                  { mandi: 'Nagpur Kalamna APMC', price: '₹2,650/q', transport: '₹39,800', net: '₹2,11,400', badge: 'High Price, High Freight' },
                ].map((row) => (
                  <div
                    key={row.mandi}
                    className={`p-3.5 rounded-2xl border ${
                      row.best ? 'border-forest-500 bg-forest-50/70' : 'border-gray-100 bg-cream-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-gray-900">{row.mandi}</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          row.best ? 'bg-forest-700 text-white' : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {row.badge}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-xs text-gray-600">
                      <div>Price: <strong className="text-gray-900">{row.price}</strong></div>
                      <div>Freight: <strong className="text-gray-900">{row.transport}</strong></div>
                      <div>Est. Net: <strong className="text-forest-800">{row.net}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Illustrative example. Inside the app, calculations use live OSRM road distances, vehicle capacity, mandi fees, spoilage & live/reference quotes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Farmer Questions */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Five Core Questions KrishiMitra Helps You Answer
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {questions.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-forest-100 p-5 shadow-card space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-gray-900">{item.q}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.a}</p>
              </div>
            );
          })}
          <div className="bg-forest-800 text-white rounded-2xl p-5 shadow-card flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-harvest-400 text-sm font-semibold">
                <MessageSquareText className="w-5 h-5" />
                <span>Multilingual KrishiMitra AI</span>
              </div>
              <h3 className="font-bold text-lg text-white">Ask in Hindi, Marathi, Tamil & 7 more languages</h3>
              <p className="text-sm text-forest-100">
                Simple, practical guidance with voice input & read-aloud support.
              </p>
            </div>
            <Link
              to={user ? '/assistant' : '/register'}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-harvest-400 hover:text-harvest-100"
            >
              Try KrishiMitra AI <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-forest-100 bg-white mt-10 py-6 px-4 text-center text-xs text-gray-500">
        KrishiMitra · Integrates AGMARKNET / Data.gov.in, eNAM, IMD / Open-Meteo, OpenStreetMap + OSRM, and ISRO Bhuvan architecture. Always verify statutory scheme criteria & chemical labels locally.
      </footer>
    </div>
  );
}
