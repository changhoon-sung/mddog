import { Table } from '@cloudflare/kumo/components/table';
import { ArrowRightIcon, CheckIcon, XIcon } from '@phosphor-icons/react';
import { whyColumns as columns, whyNote, whyRows as rows } from '@/components/why-mddog-data';
import { cn } from '@/lib/cn';
import { useEffect, useRef, useState } from 'react';

// The mddog column is the one place in the table with emphasis: a surface step and full-strength checks.
const mddogColumn = 'bg-fd-accent/40';

function Mark({ value, strong }: { value: boolean | string; strong: boolean }) {
  if (typeof value === 'string') return <span className="text-fd-muted-foreground">{value}</span>;
  const Icon = value ? CheckIcon : XIcon;
  return (
    <Icon
      size={16}
      weight={value && strong ? 'bold' : 'regular'}
      aria-label={value ? 'Yes' : 'No'}
      className={cn(
        'inline-block align-middle',
        value && strong ? 'text-fd-primary' : 'text-fd-muted-foreground',
        !value && 'opacity-60',
      )}
    />
  );
}

/** A check mark, as the comparison table draws a yes. For MDX tables such as Compatibility's. */
export function Yes() {
  return <Mark value strong />;
}

export function No() {
  return <Mark value={false} strong={false} />;
}

/** The "Why mddog?" comparison table and the note on what it was compared to. Used on the home page and in Quick start. */
function useMoreToRight() {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    read();
    el.addEventListener('scroll', read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      observer.disconnect();
    };
  }, []);
  return [ref, more] as const;
}

export function WhyMddogTable({ className }: { className?: string }) {
  const [scroller, more] = useMoreToRight();
  return (
    <div className={cn('not-prose text-sm', className)}>
      <div className="relative">
        {/* Focusable and named so keyboard users can scroll it on narrow screens. */}
        <div ref={scroller} tabIndex={0} role="region" aria-label="mddog compared to other Markdown viewers" className="overflow-x-auto rounded-xl border">
          <Table className="min-w-xl [&_td]:text-sm [&_th]:text-sm">
            <Table.Header>
              <Table.Row>
                <Table.Head>
                  <span className="sr-only">Feature</span>
                </Table.Head>
                {columns.map((c, i) => (
                  <Table.Head key={c} className={cn('w-1/5 text-center', i === 0 && cn(mddogColumn, 'text-fd-foreground'))}>
                    {c}
                  </Table.Head>
                ))}
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row key={row.label}>
                  {/* A row header, styled as a plain cell (Kumo's Table.Head has no scope prop), so each mark is read with its feature. */}
                  <th scope="row" className="!border-b-0 !bg-transparent !font-normal">
                    {row.label}
                  </th>
                  {row.cells.map((cell, i) => (
                    <Table.Cell key={columns[i]} className={cn('text-center', i === 0 && mddogColumn)}>
                      <Mark value={cell} strong={i === 0} />
                    </Table.Cell>
                  ))}
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </div>
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-y-px right-px w-16 rounded-r-xl bg-linear-to-l from-fd-background to-transparent transition-opacity duration-200',
            more ? 'opacity-100' : 'opacity-0',
          )}
        />
      </div>
      {more && (
        <p aria-hidden className="mt-2 flex items-center justify-end gap-1 text-xs text-fd-muted-foreground">
          Scroll for more <ArrowRightIcon size={12} />
        </p>
      )}
      <p className="mt-4 italic text-fd-muted-foreground">
        {whyNote}
      </p>
    </div>
  );
}
