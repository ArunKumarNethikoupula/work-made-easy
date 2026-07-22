'use client';

import { useState } from 'react';
import type { FaqEntry } from '@/lib/types';

interface FaqAccordionProps {
  entries: FaqEntry[];
}

/**
 * Accessible expand/collapse FAQ list. Each item is a button that toggles the
 * visibility of its answer, with aria-expanded/aria-controls wired for
 * screen readers and keyboard users.
 */
export function FaqAccordion({ entries }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div data-testid="faq-accordion" className="divide-y divide-[color:var(--border)]">
      {entries.map((entry) => {
        const isOpen = openId === entry.id;
        const panelId = `faq-panel-${entry.id}`;
        const buttonId = `faq-button-${entry.id}`;

        return (
          <div key={entry.id} data-testid="faq-item">
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : entry.id)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold transition hover:text-genie-magenta"
              >
                <span>{entry.question}</span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 text-genie-violet transition-transform duration-200 ${
                    isOpen ? 'rotate-45' : ''
                  }`}
                >
                  ＋
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="text-muted pb-4 text-sm leading-relaxed"
            >
              {entry.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default FaqAccordion;
