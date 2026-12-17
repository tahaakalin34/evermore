import Link from "next/link";

/** Minimal black not-found state — strong hierarchy, restrained copy, two actions. */
export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-[#060509] px-6 text-center">
      <div>
        <p className="font-mono text-[11px] tracking-[0.4em] text-[#5C5366]">EVERMORE</p>
        <h1 className="mt-6 text-[clamp(5rem,18vw,10rem)] font-semibold leading-none tracking-tight text-[#F5EDF2]">
          404
        </h1>
        <p className="mt-4 font-mono text-[12px] tracking-[0.2em] text-[#9A8FA3]">
          this corner of the universe doesn&apos;t exist
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-full border border-white/16 bg-white/[0.04] px-7 py-3.5 text-[14px] font-medium text-[#F5EDF2] shadow-[0_0_26px_rgba(255,54,93,0.14),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-300 hover:-translate-y-px hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060509]"
          >
            Return home
          </Link>
          <Link
            href="/#create"
            className="rounded-full border border-white/10 px-7 py-3.5 text-[14px] font-medium text-[#9A8FA3] transition-all duration-300 hover:-translate-y-px hover:text-[#F5EDF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5EAB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060509]"
          >
            Create Yours
          </Link>
        </div>
      </div>
    </main>
  );
}