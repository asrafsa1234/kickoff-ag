import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, User, ShoppingBag, Menu, X, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { AuthModal } from "./AuthModal";
import { CartSidebar } from "./CartSidebar";
import { SearchOverlay } from "./SearchOverlay";

const navItems = [
  { label: "Shop", href: "/" },
  { label: "Bestsellers", href: "/#bestsellers" },
  { label: "Categories", href: "/#categories" },
  { label: "About Us", href: "/about" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Scaffolding contexts
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-base bg-ink text-ink-foreground border-b border-white/5 ${
          scrolled ? "py-2 backdrop-blur-md bg-ink/95" : "py-4"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden lg:flex items-center gap-10">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="text-sm font-bold tracking-[0.18em] uppercase text-ink-foreground/80 hover:text-primary transition-base relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:w-0 after:bg-primary after:transition-all hover:after:w-full"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink-foreground/80 hover:text-primary hover:bg-white/5 transition-base"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            
            {user ? (
              <Link
                to="/account"
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-primary hover:bg-white/5 transition-base"
                aria-label="Account"
              >
                <User className="h-5 w-5" />
              </Link>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-ink-foreground/80 hover:text-primary hover:bg-white/5 transition-base"
                aria-label="Account"
              >
                <User className="h-5 w-5" />
              </button>
            )}

            <button
              onClick={() => setCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-foreground/80 hover:text-primary hover:bg-white/5 transition-base"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full text-ink-foreground/80 hover:text-primary hover:bg-white/5 transition-base"
              aria-label="Menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-white/5 animate-fade-in">
            <nav className="mx-auto flex max-w-7xl flex-col px-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className="py-3 text-sm font-bold tracking-[0.18em] uppercase text-ink-foreground/90 hover:text-primary transition-base border-b border-white/5 last:border-none"
                >
                  {item.label}
                </Link>
              ))}
              
              {user ? (
                <Link
                  to="/account"
                  onClick={() => setOpen(false)}
                  className="py-3 text-sm font-bold tracking-[0.18em] text-left uppercase text-primary transition-base border-none"
                >
                  Account
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false);
                    setAuthOpen(true);
                  }}
                  className="py-3 text-sm font-bold tracking-[0.18em] text-left uppercase text-primary transition-base border-none"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Scaffolded Modals */}
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <CartSidebar open={cartOpen} onOpenChange={setCartOpen} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
