import { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { DEMO_COUPONS } from './data.js';

const Ctx = createContext();
const WISH_KEY = 'casurina_wishlist_v1';

function readWishlist() {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function reduce(s, a) {
  switch (a.t) {
    case 'add': {
      const key = `${a.p.id}::${a.size || ''}::${a.color || ''}`;
      return s.find((i) => i.key === key)
        ? s.map((i) => (i.key === key ? { ...i, qty: i.qty + (a.qty || 1) } : i))
        : [
            ...s,
            {
              ...a.p,
              key,
              selectedSize: a.size || a.p.sizes?.[0] || '',
              selectedColor: a.color || a.p.colors?.[0] || '',
              qty: a.qty || 1,
            },
          ];
    }
    case 'qty':
      return s.map((i) => (i.key === a.key ? { ...i, qty: Math.max(1, i.qty + a.d) } : i));
    case 'del':
      return s.filter((i) => i.key !== a.key);
    case 'clear':
      return [];
    default:
      return s;
  }
}

export const CartProvider = ({ children }) => {
  const [items, dispatch] = useReducer(reduce, []);
  const [wishlist, setWishlist] = useState(readWishlist);
  const [couponCode, setCouponCode] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage errors
    }
  }, [wishlist]);

  const showToast = (msg) => setToast({ id: Date.now(), msg });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2300);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleWish = (p) => {
    setWishlist((prev) => {
      const exists = prev.includes(p.id);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== p.id) : [...prev, p.id];
    });
  };

  const isWished = (id) => wishlist.includes(id);

  const addItem = (p, qty = 1, opts = {}) => {
    dispatch({ t: 'add', p, qty, size: opts.size, color: opts.color });
    showToast(`Added to bag · ${p.name.replace(/^Casurina\s+/i, '').slice(0, 26)}`);
  };

  const applyCoupon = (raw) => {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) {
      setCouponCode('');
      return { ok: true, msg: 'Coupon cleared' };
    }
    if (!DEMO_COUPONS[code]) {
      return { ok: false, msg: 'Try demo codes: CASURINA15, MATCH20, or SAVE25' };
    }
    setCouponCode(code);
    showToast(`Demo coupon ${code} applied`);
    return { ok: true, msg: DEMO_COUPONS[code].label };
  };

  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
  const coupon = couponCode ? DEMO_COUPONS[couponCode] : null;
  const discount = coupon ? Math.round((subtotal * coupon.pct) / 100) : 0;
  const shipping = 0; // Confirmed Free Pan-India Shipping on casurina.in/about-us/
  const total = Math.max(0, subtotal - discount + shipping);
  const count = items.reduce((n, i) => n + i.qty, 0);

  return (
    <Ctx.Provider
      value={{
        items,
        dispatch,
        addItem,
        count,
        subtotal,
        couponCode,
        coupon,
        discount,
        shipping,
        total,
        applyCoupon,
        clearCoupon: () => setCouponCode(''),
        wishlist,
        wishCount: wishlist.length,
        toggleWish,
        isWished,
        toast,
      }}
    >
      {children}
    </Ctx.Provider>
  );
};

export const useCart = () => useContext(Ctx);
