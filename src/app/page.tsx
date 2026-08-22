import { SiteHeader } from "@/components/site-header";
import { SociallyApproved } from "@/components/socially-approved";
import { listVideos } from "@/lib/video-store";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  const videos = listVideos();
  const params = await searchParams;
  const deepIndex = params.v
    ? videos.findIndex((video) => video.id === params.v)
    : -1;

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#f6f1e8] text-zinc-950">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:py-24">
          <div>
            <p className="text-xs font-medium tracking-[0.28em] text-zinc-500 uppercase">
              Gym hydration, built to commute
            </p>
            <h1 className="mt-4 font-heading text-4xl leading-[0.95] tracking-tight sm:text-6xl">
              The gallon bottle people actually finish.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-zinc-600">
              Rivet is a 2.5 litre steel bottle with a carry handle, time
              markers, and a lid that does not leak in a gym bag. The feed below
              is the socially approved proof — not studio ads.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#socially-approved"
                className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm text-white"
              >
                Watch Socially Approved
              </a>
              <a
                href="#shop"
                className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm"
              >
                Shop the gallon
              </a>
            </div>
          </div>
          <div className="rounded-[2rem] bg-zinc-950 p-8 text-white">
            <p className="text-sm text-white/60">This week</p>
            <p className="mt-3 font-heading text-4xl">36 clips</p>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Pulled from the dummy <code className="text-white">GET /videos</code>{" "}
              catalog. Outer strip keeps about eight live players. The inner
              modal shows three clips, with only the center one playing.
            </p>
          </div>
        </section>

        <div id="socially-approved">
          <SociallyApproved
            initialVideos={videos}
            initialOpenIndex={deepIndex >= 0 ? deepIndex : null}
          />
        </div>

        <section id="shop" className="border-t border-zinc-200 py-16">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-3">
            {[
              ["Rivet 2.5L Steel Gallon", "Rs. 1,999", "Handle, time marks, leak-lock lid."],
              ["Rivet Daily Sipper", "Rs. 799", "1L bottle for desk and commute days."],
              ["Rivet Strap Pack", "Rs. 399", "Shoulder strap that clips to the gallon."],
            ].map(([name, price, copy]) => (
              <article
                key={name}
                className="rounded-3xl border border-zinc-200 bg-white p-6"
              >
                <p className="text-xs tracking-wide text-zinc-500 uppercase">
                  Bestseller
                </p>
                <h3 className="mt-3 font-heading text-2xl">{name}</h3>
                <p className="mt-2 text-sm text-zinc-600">{copy}</p>
                <p className="mt-6 text-lg font-medium">{price}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="story" className="border-t border-zinc-200 py-16">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="font-heading text-3xl">Made for people who train in public.</h2>
            <p className="mt-4 text-zinc-600">
              Socially Approved is a performance carousel: lazy-loaded video,
              IntersectionObserver windowing, and API-backed likes, shares, and
              comments. The clips are dummy catalog files, never hardcoded in
              the UI.
            </p>
          </div>
        </section>
      </main>
      <footer className="border-t border-zinc-200 py-8 text-center text-xs text-zinc-500">
        Rivet · Socially Approved carousel assignment
      </footer>
    </div>
  );
}
