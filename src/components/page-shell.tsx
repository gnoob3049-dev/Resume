import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

/**
 * Page shell: sticky header on top, flex-1 main content, footer pinned to the
 * bottom via mt-auto (pushed down naturally when content is long).
 *
 * Includes a skip-to-content link for keyboard/screen-reader users — the first
 * Tab on any page reveals it, and Enter jumps focus to the main content.
 */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="noise-overlay flex min-h-screen flex-col">
      {/* Skip-to-content link (visually hidden until focused) */}
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:shadow-lg"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
