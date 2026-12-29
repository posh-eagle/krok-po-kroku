import React, { useRef, useState } from 'react';
import { Check, FileText, Minus, Plus, Trash2 } from 'lucide-react';
import { PACKAGES, SAMPLE_SHEETS, type SampleSheet } from '../data/siteData';

export interface CartItem {
  packageId: string;
  quantity: number;
}

interface ArkuszePageProps {
  cart: CartItem[];
  onAddToCart: (packageId: string) => void;
  onUpdateQuantity: (packageId: string, delta: number) => void;
  onRemoveFromCart: (packageId: string) => void;
  onClearCart: () => void;
  onOpenSample: (subject: SampleSheet['id']) => void;
}

export const ArkuszePage: React.FC<ArkuszePageProps> = ({
  cart,
  onAddToCart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onOpenSample,
}) => {
  const [email, setEmail] = useState('');
  const [ordered, setOrdered] = useState(false);
  const [orderedEmail, setOrderedEmail] = useState('');
  const confirmationRef = useRef<HTMLDivElement | null>(null);

  const detailedCart = cart
    .map((entry) => {
      const pkg = PACKAGES.find((p) => p.id === entry.packageId);
      return pkg ? { ...entry, pkg } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const total = detailedCart.reduce((acc, item) => acc + item.pkg.price * item.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || detailedCart.length === 0) return;
    setOrderedEmail(email.trim());
    setOrdered(true);
    onClearCart();
    setTimeout(() => {
      confirmationRef.current?.focus();
    }, 30);
  };

  return (
    <div>
      {/* Hero */}
      <section
        className="py-16 md:py-24 border-b border-[#14211e]/10"
        style={{ backgroundColor: 'var(--pomarancz)' }}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#14211e]">
              Autorskie arkusze
            </h1>
            <p className="text-lg sm:text-xl text-[#14211e]/85 leading-relaxed">
              Pakiety w PDF, gotowe do druku. W każdym arkuszu znajdziesz pełne rozwiązania i zasady oceniania.
            </p>
          </div>
        </div>
      </section>

      {/* Free samples */}
      <section id="probne" className="bg-[var(--roz)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold">Zobacz, co kupujesz</h2>
            <p className="text-lg text-[#3d4f4a]">
              Pobierz za darmo arkusz pokazowy z każdego przedmiotu, razem z rozwiązaniami.
            </p>
          </div>

          <div id="lista-probnych" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SAMPLE_SHEETS.map((sample) => {
              const isMath = sample.id === 'matematyka';
              return (
                <article
                  key={sample.id}
                  className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="text-sm text-[#3d4f4a] tabular-nums">
                      <span>{sample.code}</span>
                      <span aria-hidden="true"> · </span>
                      <span>Bez opłat</span>
                    </div>
                    <h3 className="text-2xl font-bold">{sample.title}</h3>
                    <p className="text-[#3d4f4a] leading-relaxed">{sample.summary}</p>
                    <p className="text-sm text-[#3d4f4a]">
                      Zawiera {sample.tasks.length} wybrane zadania otwarte + schemat oceniania CKE i wzorcowe rozwiązania.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenSample(sample.id)}
                      className="btn-primary"
                      style={{
                        backgroundColor: isMath ? 'var(--niebieski-deep)' : 'var(--lila-deep)',
                        borderColor: isMath ? 'var(--niebieski-deep)' : 'var(--lila-deep)',
                      }}
                    >
                      <FileText className="w-4 h-4" />
                      <span>Otwórz i wydrukuj PDF</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Paid packages */}
      <section className="bg-[var(--papier)] py-16 md:py-24 border-b border-[#14211e]/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <h2 className="text-3xl sm:text-4xl font-bold">Pakiety arkuszy</h2>

          <div id="pakiety" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PACKAGES.map((pkg) => {
              const inCart = cart.find((c) => c.packageId === pkg.id);
              return (
                <article
                  key={pkg.id}
                  className="bg-white border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="text-sm text-[#3d4f4a]">
                      <span>{pkg.subjectLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{pkg.sheetsCount}</span>
                    </div>
                    <h3 className="text-2xl font-bold">{pkg.title}</h3>
                    <p className="text-[#3d4f4a] leading-relaxed">{pkg.description}</p>
                    <ul className="space-y-2 pt-1 text-sm text-[#14211e]/85">
                      {pkg.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#0b8a6f] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-[#14211e]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="tabular-nums">
                      <span className="font-display font-extrabold text-3xl text-[#14211e]">
                        {pkg.price} zł
                      </span>
                      {pkg.oldPrice && (
                        <span className="ml-2 text-base text-[#3d4f4a] line-through">
                          {pkg.oldPrice} zł
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {inCart ? (
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#0b8a6f] tabular-nums">
                            W koszyku: {inCart.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOrdered(false);
                              onAddToCart(pkg.id);
                            }}
                            className="btn-secondary text-sm px-3.5"
                          >
                            Dodaj kolejny
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setOrdered(false);
                            onAddToCart(pkg.id);
                          }}
                          className="btn-primary"
                        >
                          Dodaj do koszyka
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="text-sm text-[#3d4f4a]">Zawartość i ceny pakietów są przykładowe.</p>
        </div>
      </section>

      {/* Shopping Cart */}
      <section id="koszyk" className="bg-[var(--roz)] py-16 md:py-24">
        <div className="max-w-[680px] mx-auto px-4 sm:px-6 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">Koszyk</h2>

          {detailedCart.length === 0 && !ordered && (
            <p id="pusty" className="text-lg text-[#3d4f4a]">
              Koszyk jest pusty. Dodaj pakiet z listy powyżej.
            </p>
          )}

          {detailedCart.length > 0 && (
            <form
              id="kasa"
              onSubmit={handleCheckout}
              className="bg-[var(--papier)] border border-[#14211e]/12 rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <ul id="lista" className="divide-y divide-[#14211e]/10">
                {detailedCart.map(({ pkg, quantity }) => (
                  <li
                    key={pkg.id}
                    className="py-4 first:pt-0 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[#14211e]">{pkg.title}</div>
                      <div className="text-sm text-[#3d4f4a] tabular-nums">
                        {pkg.price} zł / szt.
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(pkg.id, -1)}
                        aria-label={`Zmniejsz ilość: ${pkg.title}`}
                        className="w-9 h-9 rounded-lg border border-[#14211e]/20 inline-flex items-center justify-center hover:bg-[#14211e]/6 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-7 text-center font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(pkg.id, 1)}
                        aria-label={`Zwiększ ilość: ${pkg.title}`}
                        className="w-9 h-9 rounded-lg border border-[#14211e]/20 inline-flex items-center justify-center hover:bg-[#14211e]/6 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCart(pkg.id)}
                        aria-label={`Usuń z koszyka: ${pkg.title}`}
                        className="w-9 h-9 rounded-lg text-[#3d4f4a] hover:text-[#b91c1c] hover:bg-[#b91c1c]/8 inline-flex items-center justify-center cursor-pointer ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-[#14211e]/15 flex items-baseline justify-between">
                <span className="text-lg font-semibold">Razem</span>
                <span id="suma" className="font-display font-extrabold text-3xl tabular-nums">
                  {total} zł
                </span>
              </div>

              <div className="space-y-2">
                <label htmlFor="k-email" className="block text-sm font-semibold text-[#14211e]">
                  E-mail, na który wyślemy arkusze
                </label>
                <input
                  id="k-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jan.kowalski@example.com"
                  className="w-full h-12 px-4 rounded-xl bg-white border border-[#14211e]/25 text-[#14211e] text-base"
                />
              </div>

              <button type="submit" className="btn-primary w-full">
                Zamawiam i płacę
              </button>
            </form>
          )}

          {ordered && (
            <div
              ref={confirmationRef}
              id="zamowione"
              tabIndex={-1}
              role="status"
              className="bg-[var(--mieta)] border border-[#14211e]/15 rounded-2xl p-6 sm:p-8 space-y-3"
            >
              <h3 className="text-2xl font-bold">Tu otworzy się płatność</h3>
              <p className="text-[#14211e]/85">
                To wersja testowa. Nic nie zostało pobrane ani wysłane na adres{' '}
                <strong>{orderedEmail}</strong>.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
