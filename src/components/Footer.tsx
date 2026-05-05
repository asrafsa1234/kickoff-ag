import { Logo } from "./Logo";
import { Instagram, Youtube, Twitter, Facebook, ArrowRight } from "lucide-react";

const cols = [
  {
    title: "Shop",
    links: ["Whey Protein", "Creatine", "Mass Gainer", "Pre-Workout", "Bestsellers"],
  },
];

export function Footer() {
  const instagramUrl = "https://www.instagram.com/kickoff_gym?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";

  return (
    <footer className="bg-ink text-ink-foreground">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-12 md:py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="font-display text-3xl md:text-5xl uppercase leading-none">
              Join the <span className="text-primary">squad</span>
            </h3>
            <p className="mt-3 text-ink-foreground/70 max-w-md">
              Drops, deals, and training tips — straight to your inbox. No spam.
            </p>
          </div>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-lg md:ml-auto rounded-full bg-white/5 border border-white/15 p-1.5 focus-within:border-primary transition-base"
          >
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="flex-1 bg-transparent px-4 py-2 text-sm placeholder:text-ink-foreground/40 outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold tracking-[0.2em] uppercase text-primary-foreground hover:bg-primary-glow transition-base"
            >
              Sign Up <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 text-sm text-ink-foreground/60 max-w-xs">
            Premium gym supplements for athletes who refuse to settle. Made for India.
          </p>
          <div className="mt-5 flex gap-2">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:bg-primary hover:border-primary transition-base"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="font-display text-sm uppercase tracking-[0.25em] text-primary mb-4">
              {col.title}
            </h4>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l}>
                  <a
                    href="#"
                    className="text-sm text-ink-foreground/70 hover:text-primary transition-base"
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-foreground/50">
          <p>© {new Date().getFullYear()} KICKOFF Nutrition. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-primary transition-base">Privacy</a>
            <a href="#" className="hover:text-primary transition-base">Terms</a>
            <a href="#" className="hover:text-primary transition-base">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
