import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold">
            work-made-<span className="text-genie-magenta">easy</span>
          </p>
          <p className="text-muted text-sm">Home services, made easy — on demand.</p>
        </div>
        <ul className="flex flex-wrap gap-4 text-sm">
          <li>
            <Link href="/services" className="hover:text-genie-violet">
              Services
            </Link>
          </li>
          <li>
            <Link href="/about" className="hover:text-genie-violet">
              About
            </Link>
          </li>
          <li>
            <Link href="/faq" className="hover:text-genie-violet">
              FAQ
            </Link>
          </li>
        </ul>
      </div>
      <div className="border-t border-[var(--border)] px-4 py-4">
        <p className="text-muted mx-auto max-w-6xl text-center text-xs">
          © {new Date().getFullYear()} work-made-easy. Demo experience with mocked data.
        </p>
      </div>
    </footer>
  );
}
