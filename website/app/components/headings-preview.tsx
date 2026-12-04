import { FlowSvgVertical } from '@/components/flow-svg';
import { MddogFrame, Page, StatusBar } from '@/components/mddog-frame';
import { previewLabels } from '@/components/mddog-preview-labels';
import { cn } from '@/lib/cn';

const COLS = 36;
const ROWS = 21;

const glowRows: [kind: 'h1' | 'h' | 'code' | null, text: string][] = [
  [null, ''],
  ['h1', ' This is heading 1 '],
  [null, ''],
  ['h', '## This is heading 2'],
  [null, ''],
  ['h', '### This is heading 3'],
  [null, ''],
  ['code', '  flowchart TD'],
  ['code', '    A[Write] --> B[Save]'],
  ['code', '    B --> C[mddog reloads]'],
];

export function HeadingsPreview({ className }: { className?: string }) {
  return (
    <div role="group" aria-label={previewLabels.HeadingsPreview} className={cn('mdd-pair', className)}>
      <MddogFrame label="glow" command="glow plan.md" cols={COLS} rows={ROWS} bar={null}>
        <div className="mdd-glow mdd-mono">
          {Array.from({ length: ROWS }, (_, i) => glowRows[i] ?? [null, '']).map(([kind, text], i) => (
            <div key={i}>{kind && <span className={`mdd-glow-${kind}`}>{text}</span>}</div>
          ))}
        </div>
      </MddogFrame>
      <MddogFrame label="mddog" command="mdd plan.md" cols={COLS} rows={ROWS} bar={<StatusBar left="plan.md" hints={[['?', 'help']]} />}>
        <Page>
          <h1>This is heading 1</h1>
          <h2>This is heading 2</h2>
          <h3>This is heading 3</h3>
          <div className="mdd-diagram mdd-pair-diagram">
            <FlowSvgVertical id="mdd-pair-flow" />
          </div>
        </Page>
      </MddogFrame>
    </div>
  );
}
