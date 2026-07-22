import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 py-24 text-center">
      <div className="animate-floaty text-7xl" aria-hidden="true">
        🏠
      </div>
      <h1 className="text-3xl font-bold sm:text-4xl">This page took the day off.</h1>
      <p className="text-muted max-w-md">
        We couldn&apos;t find what you were looking for. Let&apos;s get you back to
        something useful.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/services"
          className="rounded-full bg-genie-gradient px-6 py-3 font-semibold text-white shadow-glow transition hover:opacity-90"
        >
          Browse services
        </Link>
        <Link
          href="/"
          className="surface rounded-full px-6 py-3 font-semibold transition hover:text-genie-violet"
        >
          Go home
        </Link>
      </div>
    </section>
  );
}
