"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiFetch, clearTokenCache } from "@/lib/api";

// ---------- Auth context: Better Auth session + fresh role from Express ----------
const AuthContext = createContext({ user: null, sessionUser: null, loading: true, refreshUser: () => {} });

export function useAuth() {
  return useContext(AuthContext);
}

function AuthProvider({ children }) {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const sessionUserId = session?.user?.id || null;

  const refreshUser = useCallback(async () => {
    if (!sessionUserId) {
      setUser(null);
      return;
    }
    setLoadingUser(true);
    try {
      const res = await apiFetch("/api/users/me");
      setUser(res.data);
    } catch (_) {
      // Fall back to the Better Auth session user (e.g. blocked account).
      setUser(
        session?.user
          ? {
              _id: session.user.id,
              name: session.user.name,
              email: session.user.email,
              image: session.user.image || "",
              role: session.user.role || "buyer",
              status: session.user.status || "active",
            }
          : null
      );
    } finally {
      setLoadingUser(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUserId]);

  useEffect(() => {
    clearTokenCache();
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      sessionUser: session?.user || null,
      loading: isPending || (Boolean(sessionUserId) && loadingUser && !user),
      refreshUser,
    }),
    [user, session, isPending, sessionUserId, loadingUser, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------- Cart + compare (localStorage) ----------
const CartContext = createContext(null);

export function useCart() {
  return useContext(CartContext);
}

function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [compare, setCompare] = useState([]);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("pixelmart-cart") || "[]"));
      setCompare(JSON.parse(localStorage.getItem("pixelmart-compare") || "[]"));
    } catch (_) {}
  }, []);

  const persistCart = (items) => {
    setCart(items);
    localStorage.setItem("pixelmart-cart", JSON.stringify(items));
  };
  const persistCompare = (items) => {
    setCompare(items);
    localStorage.setItem("pixelmart-compare", JSON.stringify(items));
  };

  const value = useMemo(
    () => ({
      cart,
      compare,
      addToCart(product) {
        if (cart.some((i) => i._id === product._id)) return false;
        persistCart([
          ...cart,
          {
            _id: product._id,
            name: product.name,
            thumbnail: product.thumbnail,
            category: product.category,
            sellerName: product.sellerName,
            price: product.price,
            discountPrice: product.discountPrice,
            flashPrice: product.flashPrice,
            flashEndsAt: product.flashEndsAt,
            effectivePrice: product.effectivePrice,
          },
        ]);
        return true;
      },
      removeFromCart(id) {
        persistCart(cart.filter((i) => i._id !== id));
      },
      clearCart() {
        persistCart([]);
      },
      isInCart(id) {
        return cart.some((i) => i._id === id);
      },
      toggleCompare(product) {
        if (compare.some((i) => i._id === product._id)) {
          persistCompare(compare.filter((i) => i._id !== product._id));
          return "removed";
        }
        if (compare.length >= 3) return "full";
        persistCompare([...compare, product]);
        return "added";
      },
      isComparing(id) {
        return compare.some((i) => i._id === id);
      },
      clearCompare() {
        persistCompare([]);
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, compare]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: { borderRadius: "12px", fontSize: "14px" },
            success: { iconTheme: { primary: "#6d28d9", secondary: "#fff" } },
          }}
        />
      </CartProvider>
    </AuthProvider>
  );
}
