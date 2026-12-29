/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  Layout,
  SampleSheetModal,
  type NavOptions,
  type PageRoute,
} from './components/Layout';
import {
  SAMPLE_SHEETS,
  type BookingRecord,
  type SampleSheet,
  type SubjectId,
} from './data/siteData';
import { ArkuszePage, type CartItem } from './pages/ArkuszePage';
import { HomePage } from './pages/HomePage';
import { KalkulatorPage } from './pages/KalkulatorPage';
import { SubjectPage } from './pages/SubjectPage';
import { ZapisyPage } from './pages/ZapisyPage';

const CART_STORAGE_KEY = 'ppp_cart_v1';
const BOOKINGS_STORAGE_KEY = 'ppp_bookings_v1';

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'Punkt po punkcie: korepetycje online i arkusze maturalne',
  matematyka: 'Matematyka rozszerzona: Punkt po punkcie',
  fizyka: 'Fizyka rozszerzona: Punkt po punkcie',
  arkusze: 'Arkusze maturalne: Punkt po punkcie',
  kalkulator: 'Kalkulator: ile punktów do celu? Punkt po punkcie',
  zapisy: 'Zapisy na zajęcia: Punkt po punkcie',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseInitialRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('#')[0].split('?')[0];
  if (
    hash === 'matematyka' ||
    hash === 'fizyka' ||
    hash === 'arkusze' ||
    hash === 'kalkulator' ||
    hash === 'zapisy'
  ) {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [page, setPage] = useState<PageRoute>(parseInitialRoute);
  const [bookingPreselect, setBookingPreselect] = useState<{
    tutor?: SubjectId;
    date?: string;
    time?: string;
  }>({});
  const [activeSample, setActiveSample] = useState<SampleSheet | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(CART_STORAGE_KEY, []));
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, []),
  );

  // Persist cart & bookings
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  // Update document title on page change
  useEffect(() => {
    document.title = PAGE_TITLES[page];
  }, [page]);

  // Listen to browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setPage(parseInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextPage: PageRoute, options?: NavOptions) => {
    if (nextPage === 'zapisy') {
      setBookingPreselect({
        tutor: options?.tutor,
        date: options?.date,
        time: options?.time,
      });
    }

    const nextHash = nextPage === 'home' ? '#/' : `#/${nextPage}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }

    setPage(nextPage);

    if (options?.anchor) {
      const targetId = options.anchor;
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (packageId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.packageId === packageId);
      if (existing) {
        return prev.map((item) =>
          item.packageId === packageId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { packageId, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (packageId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.packageId === packageId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveFromCart = (packageId: string) => {
    setCart((prev) => prev.filter((item) => item.packageId !== packageId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleCreateBooking = (record: BookingRecord) => {
    setBookings((prev) =>
      [...prev, record].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  const handleOpenSample = (subjectId: SampleSheet['id']) => {
    const found = SAMPLE_SHEETS.find((s) => s.id === subjectId) ?? null;
    setActiveSample(found);
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Layout currentPage={page} cartCount={totalCartItems} onNavigate={handleNavigate}>
      {page === 'home' && (
        <HomePage
          bookings={bookings}
          onNavigate={handleNavigate}
          onAddToCart={handleAddToCart}
          onOpenSample={handleOpenSample}
        />
      )}

      {page === 'matematyka' && (
        <SubjectPage subject="matematyka" onNavigate={handleNavigate} />
      )}

      {page === 'fizyka' && (
        <SubjectPage subject="fizyka" onNavigate={handleNavigate} />
      )}

      {page === 'arkusze' && (
        <ArkuszePage
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onOpenSample={handleOpenSample}
        />
      )}

      {page === 'kalkulator' && <KalkulatorPage onNavigate={handleNavigate} />}

      {page === 'zapisy' && (
        <ZapisyPage
          bookings={bookings}
          initialTutor={bookingPreselect.tutor}
          initialDate={bookingPreselect.date}
          initialTime={bookingPreselect.time}
          onCreateBooking={handleCreateBooking}
          onCancelBooking={handleCancelBooking}
        />
      )}

      <SampleSheetModal sheet={activeSample} onClose={() => setActiveSample(null)} />
    </Layout>
  );
}
