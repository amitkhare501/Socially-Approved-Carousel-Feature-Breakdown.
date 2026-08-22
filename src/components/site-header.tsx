import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200/80 bg-[#f6f1e8]/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-heading text-xl tracking-[0.2em]">
          RIVET
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-zinc-600 sm:flex">
          <a href="#shop" className="hover:text-zinc-950">
            Shop
          </a>
          <a href="#socially-approved" className="hover:text-zinc-950">
            Socially Approved
          </a>
          <a href="#story" className="hover:text-zinc-950">
            Story
          </a>
        </nav>
        <a
          href="#socially-approved"
          className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-medium tracking-wide text-white uppercase"
        >
          Watch the proof
        </a>
      </div>
    </header>
  );
}
