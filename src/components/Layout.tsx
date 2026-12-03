import { useEffect, useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import { SearchDialog } from "./SearchDialog.tsx";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Lernen",
    end: true,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M8 10h8M8 14h5" />
      </svg>
    ),
  },
  {
    to: "/karte",
    label: "Karte",
    end: false,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3.5 12h17" />
      </svg>
    ),
  },
  {
    to: "/entdecken",
    label: "Entdecken",
    end: false,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5z" />
      </svg>
    ),
  },

  {
    to: "/rangliste",
    label: "Rangliste",
    end: false,
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 21V11H3v10M16 21V14h5v7M8 21h8V6H8" />
        <path d="M3 21h18" />
      </svg>
    ),
  },
];

function Wordmark() {
  return (
    <NavLink
      to="/"
      className="flex items-center gap-2 text-lg font-bold text-[#0b84d8]"
    >
      <span
        className="grid h-7 w-7 place-items-center rounded-[7px] bg-[#0b84d8] text-white"
        aria-hidden="true"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
          <circle cx="12" cy="10" r="2.3" />
        </svg>
      </span>
      <span>Metawissen</span>
    </NavLink>
  );
}

const searchIcon = (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
  </svg>
);

export function Layout({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = e.target as HTMLElement | null;
        const tag = el?.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          el?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f5f4] text-zinc-900">
      <header className="sticky top-0 z-30 bg-[#f6f5f4]/95 backdrop-blur md:static">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-4">
          <Wordmark />
          <div className="flex items-center gap-6">
            <nav
              aria-label="Hauptnavigation"
              className="hidden items-center gap-6 md:flex"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `text-[15px] font-medium transition-colors duration-150 ${isActive ? "text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Suche öffnen"
              className="flex items-center gap-2 rounded-full bg-zinc-200/70 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-300/70"
            >
              {searchIcon}
              <span className="hidden md:inline">Suchen</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] pb-24 md:px-6 md:pb-6">
        <div className="min-h-[60vh] bg-white px-4 py-5 md:rounded-2xl md:border md:border-zinc-200/70 md:px-10 md:py-9 md:shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          {children}
        </div>
      </main>

      <footer className="space-y-1 px-4 pt-6 pb-28 text-center text-xs text-zinc-500 md:pb-10">
        <p>
          Fotos: Mitwirkende von Mapillary (CC BY-SA 4.0) und Wikimedia Commons
        </p>
        <p>Metas recherchiert nach Plonk It und weiteren GeoGuessr-Guides</p>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-zinc-200 bg-white/95 backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors duration-150 ${isActive ? "text-[#0b84d8]" : "text-zinc-500"}`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
