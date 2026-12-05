import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'takumi-js/response';
import { Renderer } from 'takumi-js/node';

const ink = '#16150f';
const grey = '#7e838d';

const assets = (async () => {
  const [font, logo] = await Promise.all([
    readFile(join(process.cwd(), 'app/fonts/AlloVariable.woff2')),
    readFile(join(process.cwd(), 'public/logo.webp')),
  ]);
  const renderer = new Renderer();
  await renderer.registerFont({ name: 'Allo', data: font });
  return { renderer, logo };
})();

function OgImage({ title }: { title?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', backgroundColor: '#faf8f0', color: ink, padding: '64px 72px 52px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', fontSize: 92, fontWeight: 650, lineHeight: 1.04, letterSpacing: '-0.03em', maxWidth: 1000 }}>
        Read&nbsp;<span style={{ color: grey }}>Markdown</span>&nbsp;in your&nbsp;<span style={{ color: grey }}>terminal</span>&nbsp;like it's on GitHub
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <img src="logo" width={102} height={66} style={{ position: 'relative', top: 9 }} />
          <div style={{ display: 'flex', fontSize: 72, fontWeight: 700, letterSpacing: '-0.02em' }}>
            md<span style={{ color: grey }}>dog</span>
          </div>
        </div>
        {title ? (
          <div style={{ display: 'flex', fontSize: 28, color: grey, paddingBottom: 14 }}>Docs / {title}</div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: ink, color: '#faf8f0', fontSize: 36, fontWeight: 600, padding: '20px 36px', borderRadius: 999, marginBottom: 6 }}>
            Get started →
          </div>
        )}
      </div>
    </div>
  );
}

export async function renderOgImage(title?: string) {
  const { renderer, logo } = await assets;
  return new ImageResponse(<OgImage title={title} />, {
    renderer,
    width: 1200,
    height: 630,
    format: 'webp',
    images: [{ src: 'logo', data: logo }],
  });
}
