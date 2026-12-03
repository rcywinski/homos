/**
 * The site header shared by both pages (phase 5, step 5.5b; reordered when Live became the home page): the neutral
 * site name and two tabs, the Live simulation (/) and the AI assistant over the research archive (/assistant/), each
 * with one line saying what it is. Its look comes only from site-header.css, so it is the same on both pages.
 * The tabs exist only when the server forwards the Live data (`liveOn`); without it `/` redirects to the assistant and
 * the header shows the site name alone, as one part.
 */
import type { FC } from 'react';

export const SITE_NAME = 'DeFi liquidity-provision trading system';

/** Where the assistant lives; the Live page links to it from its tab and its call to action. */
export const ASSISTANT_PATH = '/assistant/';

const TABS = [
  { id: 'live', href: '/', name: 'Live simulation', line: "The trading algorithm on today's market: six simulated positions, updated every 15 minutes" },
  { id: 'archive', href: ASSISTANT_PATH, name: 'AI assistant', line: 'Ask about the closed 2026 project: answers from its journal and reports, with quotes' },
] as const;

export const SiteHeader: FC<{ current: 'archive' | 'live'; liveOn: boolean }> = ({ current, liveOn }) => (
  <header className="site-header">
    <div className="site-header-inner">
      <a className="site-header-name" href="/">
        {SITE_NAME}
      </a>
      {liveOn && (
        <nav className="site-tabs" aria-label="Site sections">
          {TABS.map((t) => (
            <a key={t.id} className="site-tab" href={t.href} aria-current={t.id === current ? 'page' : undefined}>
              <span className="site-tab-name">{t.name}</span>
              <span className="site-tab-line">{t.line}</span>
            </a>
          ))}
        </nav>
      )}
    </div>
  </header>
);

/** The card in the content that sends a reader to the other part of the site. */
export const CrossLink: FC<{ href: string; title: string; text: string; testId: string }> = ({ href, title, text, testId }) => (
  <a className="site-crosslink" href={href} data-testid={testId}>
    <span className="site-crosslink-title">{title} →</span>
    <span className="site-crosslink-text">{text}</span>
  </a>
);
