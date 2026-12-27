import { useId } from 'react';
import { templateById, type CoverPalette } from '../../features/covers/templates';
import type { Book, CoverConfig } from '../../features/books/types';

/**
 * Renders a book cover from structured data (title, subtitle, age, cover
 * config) using original local SVG artwork.
 *
 * The same CoverConfig + template definitions will drive the PDF export
 * cover page, so preview and export stay visually consistent.
 */

interface CoverData {
  title: string;
  subtitle?: string;
  ageRange?: string;
  cover?: CoverConfig;
}

const STAR = 'M0 -12 L3.2 -4.2 L11.4 -3.8 L5 1.8 L7 9.8 L0 5.2 L-7 9.8 L-5 1.8 L-11.4 -3.8 L-3.2 -4.2 Z';

function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars || !current) current = next;
    else {
      lines.push(current);
      current = word;
    }
    if (lines.length === maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.map((l, i) =>
    i === lines.length - 1 && l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l,
  );
}

function Motif({ kind, p }: { kind: string; p: CoverPalette }) {
  switch (kind) {
    case 'hills':
      return (
        <g>
          <circle cx="252" cy="70" r="30" fill={p.accent2} />
          <circle cx="252" cy="70" r="42" fill="none" stroke={p.accent2} strokeWidth="3" opacity="0.45" strokeDasharray="2 8" strokeLinecap="round" />
          <ellipse cx="70" cy="84" rx="34" ry="13" fill="#fff" opacity="0.9" />
          <ellipse cx="92" cy="74" rx="24" ry="11" fill="#fff" opacity="0.9" />
          <ellipse cx="210" cy="118" rx="28" ry="11" fill="#fff" opacity="0.75" />
          {( [[58,150,p.accent],[84,132,p.accent2],[238,176,p.accent3]] as const).map(([x,y,c],i)=>(
            <g key={i}>
              <ellipse cx={x} cy={y} rx="13" ry="17" fill={c} />
              <path d={`M${x} ${y+16} q4 16 0 30`} stroke={p.ink} strokeWidth="1.6" fill="none" opacity="0.55" />
              <circle cx={x} cy={y} r="4" fill="#fff" opacity="0.7" />
            </g>
          ))}
          <path d="M0 400 L0 318 Q80 258 160 306 T300 300 L300 400 Z" fill={p.bg2} />
          <path d="M0 400 L0 352 Q90 306 185 344 T300 340 L300 400 Z" fill={p.ink} opacity="0.28" />
          {([[46,356],[96,368],[150,358],[205,370],[255,360]] as const).map(([x,y],i)=>(
            <g key={i}><circle cx={x} cy={y} r="5" fill={i%2?p.accent2:p.accent}/><line x1={x} y1={y} x2={x} y2={y+10} stroke="#fff" strokeWidth="2" opacity="0.7"/></g>
          ))}
        </g>
      );
    case 'shapes':
      return (
        <g>
          {([[42,86,p.accent,'c'],[252,74,p.accent2,'t'],[262,180,p.accent3,'s'],[36,196,p.accent2,'s'],[250,300,p.accent,'c'],[48,312,p.accent3,'t']] as const).map(([x,y,c,t],i)=>(
            <g key={i} transform={`translate(${x} ${y}) rotate(${i*23})`} opacity="0.92">
              {t==='c' && <circle r="17" fill={c}/>}
              {t==='t' && <path d="M0 -19 L18 14 L-18 14 Z" fill={c}/>}
              {t==='s' && <rect x="-15" y="-15" width="30" height="30" rx="7" fill={c}/>}
            </g>
          ))}
          {([[90,140],[215,120],[150,330],[70,262],[238,252]] as const).map(([x,y],i)=>(
            <path key={i} d={STAR} transform={`translate(${x} ${y}) scale(1.15)`} fill={i%2?p.accent:p.accent2} />
          ))}
          {([[120,92],[185,210],[95,330]] as const).map(([x,y],i)=>(
            <g key={i} transform={`translate(${x} ${y})`}><path d="M0 -14 Q13 0 0 14 Q-13 0 0 -14" fill={p.accent3}/><circle r="4" fill="#fff"/></g>
          ))}
          <path d="M18 352 Q80 322 150 348 T282 344" stroke={p.accent} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="1 13" />
        </g>
      );
    case 'scholar':
      return (
        <g>
          <rect x="26" y="128" width="248" height="168" rx="6" fill="none" stroke={p.accent} strokeWidth="2.5" />
          <rect x="36" y="138" width="228" height="148" rx="4" fill="none" stroke={p.accent} strokeWidth="1" opacity="0.65" />
          {/* laurel dots */}
          {([0,1,2,3,4] as const).map((i)=>(
            <g key={i} fill={p.accent} opacity={0.95-i*0.09}>
              <ellipse cx={56+i*4} cy={268-i*14} rx="11" ry="5" transform={`rotate(${-38-i*7} ${56+i*4} ${268-i*14})`} />
              <ellipse cx={244-i*4} cy={268-i*14} rx="11" ry="5" transform={`rotate(${38+i*7} ${244-i*4} ${268-i*14})`} />
            </g>
          ))}
          {/* open book */}
          <path d="M150 178 C132 164 104 160 78 166 L78 248 C104 242 132 246 150 260 C168 246 196 242 222 248 L222 166 C196 160 168 164 150 178 Z" fill="#FDF6E3" />
          <path d="M150 178 L150 260" stroke={p.accent} strokeWidth="2.5" />
          {[0,1,2,3].map((i)=>(
            <g key={i} stroke={p.soft} strokeWidth="2.4" strokeLinecap="round" opacity="0.75">
              <line x1="90" y1={188+i*15} x2="138" y2={183+i*15} />
              <line x1="162" y1={183+i*15} x2="210" y2={188+i*15} />
            </g>
          ))}
          <path d="M138 284 L162 284 L157 304 L150 298 L143 304 Z" fill={p.accent} />
          <path d={STAR} transform="translate(150 150) scale(0.9)" fill={p.accent} />
        </g>
      );
    case 'blocks':
      return (
        <g>
          {([40,80,120,160,200,240,280] as const).map((x,i)=>(
            <circle key={i} cx={x} cy={330} r="4" fill="#fff" opacity={0.35+i*0.05}/>
          ))}
          <g transform="translate(88 268) rotate(-8)">
            <rect x="-34" y="-34" width="68" height="68" rx="12" fill={p.accent3} />
            <rect x="-26" y="-26" width="52" height="52" rx="8" fill="none" stroke="#fff" strokeWidth="3" opacity="0.8"/>
            <text textAnchor="middle" dy="14" fontSize="40" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">A</text>
          </g>
          <g transform="translate(158 282) rotate(6)">
            <rect x="-34" y="-34" width="68" height="68" rx="12" fill={p.accent2} />
            <rect x="-26" y="-26" width="52" height="52" rx="8" fill="none" stroke="#fff" strokeWidth="3" opacity="0.85"/>
            <text textAnchor="middle" dy="14" fontSize="40" fontWeight="800" fill={p.accent2==='#FFC53D'?'#7A5510':'#fff'} fontFamily="Inter, sans-serif">B</text>
          </g>
          <g transform="translate(226 262) rotate(-5)">
            <rect x="-34" y="-34" width="68" height="68" rx="12" fill="#fff" />
            <rect x="-26" y="-26" width="52" height="52" rx="8" fill="none" stroke={p.accent} strokeWidth="3"/>
            <text textAnchor="middle" dy="14" fontSize="40" fontWeight="800" fill={p.accent} fontFamily="Inter, sans-serif">C</text>
          </g>
          {/* pencil */}
          <g transform="translate(238 148) rotate(38)">
            <rect x="-9" y="-52" width="18" height="74" rx="3" fill={p.accent2}/>
            <path d="M-9 22 L0 44 L9 22 Z" fill="#F5D7B0"/>
            <path d="M-3.5 33 L0 44 L3.5 33 Z" fill={p.ink}/>
            <rect x="-9" y="-62" width="18" height="12" rx="3" fill={p.accent3}/>
          </g>
          <circle cx="66" cy="140" r="9" fill="#fff" opacity="0.85"/>
          <path d={STAR} transform="translate(96 168) scale(0.9)" fill={p.accent2}/>
        </g>
      );
    case 'numbers':
      return (
        <g fontFamily="Inter, sans-serif" fontWeight="800">
          {([[36,120,'7',p.accent3],[252,104,'%',p.accent2],[262,196,'+',p.accent],[42,212,'3',p.accent2],[70,316,'=',p.accent],[246,320,'9',p.accent3]] as const).map(([x,y,t,c],i)=>(
            <text key={i} x={x} y={y} fontSize={i%2?40:48} fill={c} opacity="0.55" textAnchor="middle">{t}</text>
          ))}
          <rect x="52" y="216" width="196" height="96" rx="16" fill="#fff" opacity="0.14"/>
          <rect x="52" y="216" width="196" height="96" rx="16" fill="none" stroke="#fff" strokeWidth="2" opacity="0.35"/>
          <text x="150" y="248" textAnchor="middle" fontSize="22" fill={p.soft} fontWeight="700" letterSpacing="4">7 × 8 = ?</text>
          <text x="150" y="296" textAnchor="middle" fontSize="46" fill="#fff">123</text>
          {([76,112,148,184,220] as const).map((x,i)=>(
            <circle key={i} cx={x} cy="358" r="5" fill={[p.accent,p.accent2,p.accent3,p.accent,p.accent2][i]} opacity="0.9"/>
          ))}
        </g>
      );
    case 'rocket':
      return (
        <g>
          {([[48,92],[100,64],[250,110],[270,190],[38,190],[214,52]] as const).map(([x,y],i)=>(
            <path key={i} d={STAR} transform={`translate(${x} ${y}) scale(${i%2?0.75:1.1})`} fill={i%2?p.accent3:p.accent2} opacity="0.95"/>
          ))}
          <circle cx="150" cy="282" r="36" fill={p.accent3}/>
          <ellipse cx="150" cy="282" rx="62" ry="15" fill="none" stroke={p.accent2} strokeWidth="6" transform="rotate(-14 150 282)"/>
          <circle cx="138" cy="272" r="8" fill="#fff" opacity="0.5"/>
          <g transform="translate(150 208) rotate(18)">
            <path d="M0 -66 C26 -38 30 8 24 52 L-24 52 C-30 8 -26 -38 0 -66 Z" fill="#fff"/>
            <path d="M-24 34 C-44 48 -50 66 -48 80 L-22 62 Z" fill={p.accent}/>
            <path d="M24 34 C44 48 50 66 48 80 L22 62 Z" fill={p.accent}/>
            <circle cx="0" cy="-8" r="15" fill={p.accent3}/><circle cx="0" cy="-8" r="9" fill="#DFF4FF"/>
            <path d="M-10 52 Q0 86 10 52 Q0 62 -10 52 Z" fill={p.accent2}/>
            <path d="M-5 54 Q0 74 5 54" fill="#FF9F45"/>
          </g>
        </g>
      );
    case 'paint':
      return (
        <g>
          <path d="M52 150 q26 -30 48 -6 q22 22 -4 38 q-30 14 -48 -6 q-12 -12 4 -26Z" fill={p.accent}/>
          <path d="M206 128 q34 -18 48 10 q10 30 -24 36 q-36 4 -40 -22 q-2 -16 16 -24Z" fill={p.accent2}/>
          <path d="M224 268 q40 -6 44 26 q2 34 -34 36 q-34 0 -32 -32 q2 -24 22 -30Z" fill={p.accent3}/>
          <circle cx="78" cy="284" r="20" fill="#FFC53D"/>
          <circle cx="150" cy="318" r="13" fill={p.accent}/>
          <path d="M40 326 Q120 292 168 322 T264 318" stroke={p.accent2} strokeWidth="9" fill="none" strokeLinecap="round"/>
          <path d="M66 96 Q140 62 214 88" stroke={p.accent3} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="1 16"/>
          {([[104,176],[168,196],[120,240],[196,232],[148,140]] as const).map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r={i%2?5:8} fill={[p.accent3,p.accent,'#FFC53D',p.accent2,p.accent][i]} opacity="0.9"/>
          ))}
          {/* brush */}
          <g transform="translate(248 206) rotate(42)">
            <rect x="-6" y="-44" width="12" height="62" rx="5" fill="#B07A45"/>
            <rect x="-8" y="14" width="16" height="10" fill="#C9CED6"/>
            <path d="M-8 24 Q0 48 8 24 Z" fill={p.accent}/>
          </g>
        </g>
      );
    case 'puzzle':
      return (
        <g>
          {[
            [48,150,p.accent,-8],[150,138,p.accent2,6],[246,156,p.accent3,-5],
            [66,250,p.accent3,7],[168,262,p.accent,-6],[252,246,p.accent2,9],
          ].map(([x,y,c,r],i)=>(
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-30" y="-24" width="60" height="48" rx="9" fill={c as string}/>
              <circle cx="0" cy="-24" r="12" fill={c as string}/>
              <circle cx="30" cy="0" r="12" fill={c as string}/>
              <circle cx="0" cy="0" r="8" fill="#fff" opacity="0.28"/>
            </g>
          ))}
          <path d={STAR} transform="translate(150 214) scale(1.5)" fill="#fff" opacity="0.95"/>
          <circle cx="150" cy="214" r="10" fill={p.accent2}/>
        </g>
      );
    case 'maze':
      return (
        <g>
          <rect x="42" y="140" width="216" height="176" rx="16" fill={p.bg} stroke={p.accent} strokeWidth="3" opacity="1"/>
          <g stroke={p.accent} strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.9">
            <path d="M42 196 L150 196 L150 252"/>
            <path d="M258 196 L196 196 L196 284 L108 284"/>
            <path d="M84 316 L84 240 L150 240"/>
            <path d="M258 258 L214 258"/>
          </g>
          <circle cx="66" cy="168" r="11" fill={p.accent2}/><circle cx="66" cy="168" r="5" fill="#fff"/>
          <path d={STAR} transform="translate(234 292) scale(1.35)" fill="#fff"/>
          <path d="M84 258 Q130 276 158 262 T224 278" stroke={p.accent3} strokeWidth="4" fill="none" strokeDasharray="1 11" strokeLinecap="round"/>
        </g>
      );
    case 'tiles':
      return (
        <g fontFamily="Inter, sans-serif" fontWeight="800">
          {[
            [62,150,'W',p.accent,-8,false],[122,138,'O',p.accent3,5,false],[182,146,'R',p.accent,7,false],[238,158,'D',p.accent2,-6,false],
            [86,214,'P',p.accent2,6,false],[146,226,'L',p.accent3,-5,false],[204,218,'A',p.accent,8,false],
            [112,282,'Y',p.accent3,-6,false],[172,294,'!',p.accent,4,false],
          ].map(([x,y,t,c,r],i)=>(
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-24" y="-24" width="48" height="48" rx="9" fill={c as string}/>
              <rect x="-18" y="-18" width="36" height="36" rx="6" fill="none" stroke="#fff" strokeWidth="2" opacity="0.7"/>
              <text textAnchor="middle" dy="10" fontSize="28" fill="#fff">{t}</text>
            </g>
          ))}
          <path d="M36 336 Q110 314 180 334 T266 330" stroke={p.accent} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="1 12"/>
        </g>
      );
    case 'speech':
      return (
        <g fontFamily="Inter, sans-serif" fontWeight="700">
          {[
            [66,158,'Hello!',p.accent,54,-4],[168,142,'Hola!',p.accent2,58,3],[206,216,'Bonjour!','#fff',92,-2],[78,238,'Ciao!',p.accent3,58,5],[150,292,'Welcome!','#fff',84,-3],
          ].map(([x,y,t,c,w,r],i)=>(
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x={-(w as number)/2} y="-19" width={w as number} height="38" rx="17" fill={c as string}/>
              <path d="M-12 16 L-20 32 L4 18 Z" fill={c as string}/>
              <text textAnchor="middle" dy="6" fontSize="16" fill={c==='#fff'?p.ink:'#fff'}>{t}</text>
            </g>
          ))}
          <path d={STAR} transform="translate(254 292) scale(1.2)" fill={p.accent2}/>
          <circle cx="44" cy="300" r="8" fill={p.accent}/>
        </g>
      );
    case 'globe':
      return (
        <g>
          <ellipse cx="150" cy="232" rx="118" ry="34" fill="none" stroke={p.accent} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" transform="rotate(-10 150 232)"/>
          <circle cx="150" cy="232" r="66" fill={p.accent3}/>
          <clipPath id="globeclip"><circle cx="150" cy="232" r="66"/></clipPath>
          <g clipPath="url(#globeclip)" fill="#2FBF71">
            <path d="M112 192 q26 -22 44 -6 q14 14 -4 30 q-22 16 -40 4 q-14 -12 0 -28Z"/>
            <path d="M164 246 q30 -14 42 8 q8 24 -18 34 q-30 8 -38 -14 q-4 -20 14 -28Z"/>
            <path d="M104 252 q18 -8 26 8 q4 18 -14 22 q-18 -2 -20 -16 q0 -10 8 -14Z" opacity="0.85"/>
          </g>
          <circle cx="150" cy="232" r="66" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.7"/>
          <ellipse cx="150" cy="232" rx="30" ry="66" fill="none" stroke="#fff" strokeWidth="2" opacity="0.45"/>
          <line x1="84" y1="232" x2="216" y2="232" stroke="#fff" strokeWidth="2" opacity="0.45"/>
          <circle cx="240" cy="196" r="10" fill={p.accent}/>
          <path d="M232 192 l14 -4 l-8 12 l-3 -6 Z" fill="#fff"/>
          <path d={STAR} transform="translate(56 160) scale(1.2)" fill="#fff"/>
          <path d={STAR} transform="translate(252 278) scale(0.9)" fill={p.accent2}/>
        </g>
      );
    default:
      return null;
  }
}

export default function BookCoverArt({
  book,
  className = '',
  decorative = false,
}: {
  book: CoverData | Book;
  className?: string;
  decorative?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const template = templateById(book.cover?.templateId);
  const p = template.palette;
  const title = book.title.trim() || 'Untitled Book';
  const hasAgeBadge = book.cover?.showAgeBadge !== false && Boolean(book.ageRange);
  // Reserve horizontal room for the age badge so titles never run under it.
  const titleMaxW = hasAgeBadge ? 196 : 248;
  // Pick the largest size whose wrapped lines fit the available width.
  let titleSize = 19;
  let titleLines = wrap(title, 18, 3);
  for (const size of [34, 30, 26, 22, 19]) {
    const maxChars = Math.max(8, Math.floor(titleMaxW / (size * 0.6)));
    const lines = wrap(title, maxChars, 3);
    titleSize = size;
    titleLines = lines;
    if (
      lines.length <= 3 &&
      !lines.some((l) => l.includes('…')) &&
      lines.every((l) => l.length * size * 0.6 <= titleMaxW + 6)
    )
      break;
  }
  const subtitleLines = book.subtitle ? wrap(book.subtitle, 34, 2) : [];
  const age = book.cover?.showAgeBadge !== false && book.ageRange ? book.ageRange : '';
  const author = book.cover?.author?.trim();
  const publisher = book.cover?.publisher?.trim();
  const footerW = Math.min(
    262,
    Math.max(110, (author?.length ?? 0) * 7.6 + 28, (publisher?.length ?? 0) * 8.4 + 36),
  );
  const layout = template.layout;

  const titleY = layout === 'classic' ? 62 : layout === 'split' ? 66 : 74;
  const lineH = titleSize * 1.12;

  return (
    <svg
      viewBox="0 0 300 400"
      className={`cover-art ${className}`}
      role="img"
      aria-label={decorative ? undefined : `Book cover: ${title}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.bg} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
        <clipPath id={`clip${uid}`}>
          <rect width="300" height="400" rx="12" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip${uid})`}>
        <rect width="300" height="400" fill={`url(#bg${uid})`} />
        {layout === 'split' && <rect x="0" y="118" width="300" height="282" fill={p.bg2} opacity="0.55" />}
        <Motif kind={template.motif} p={p} />

        {/* playful title pill backdrop */}
        {layout === 'playful' && (
          <rect x="26" y="34" width="248" height={44 + titleLines.length * lineH + subtitleLines.length * 20} rx="20" fill="#fff" opacity="0.92" />
        )}

        {/* Title */}
        <text
          x="150"
          y={titleY}
          textAnchor="middle"
          fill={p.ink}
          fontFamily="'Fraunces', Georgia, serif"
          fontWeight="700"
          fontSize={titleSize}
        >
          {titleLines.map((line, i) => {
            const estW = line.length * titleSize * 0.6;
            const fitProps =
              estW > titleMaxW
                ? ({ textLength: titleMaxW, lengthAdjust: 'spacingAndGlyphs' } as const)
                : {};
            return (
              <tspan key={i} x="150" dy={i === 0 ? 0 : lineH} {...fitProps}>
                {line}
              </tspan>
            );
          })}
        </text>

        {/* Subtitle */}
        {subtitleLines.length > 0 && (
          <text
            x="150"
            y={titleY + titleLines.length * lineH + 14}
            textAnchor="middle"
            fill={layout === 'playful' ? p.soft : p.soft}
            fontFamily="Inter, sans-serif"
            fontSize="14.5"
            fontWeight="600"
          >
            {subtitleLines.map((line, i) => (
              <tspan key={i} x="150" dy={i === 0 ? 0 : 19}>
                {line}
              </tspan>
            ))}
          </text>
        )}

        {/* Age badge */}
        {age && (
          <g transform="translate(260 42)">
            <circle r="24" fill={p.accent2} stroke="#fff" strokeWidth="3" />
            <text textAnchor="middle" dy="-1" fontSize="10" fontWeight="800" fill="#fff" fontFamily="Inter, sans-serif">
              {age.replace('Ages ', '')}
            </text>
            <text textAnchor="middle" dy="10" fontSize="7.5" fontWeight="700" fill="#fff" opacity="0.9" fontFamily="Inter, sans-serif">
              {age.startsWith('Ages') ? 'AGES' : 'FOR'}
            </text>
          </g>
        )}

        {/* Footer author / publisher on a soft label for legibility on any artwork */}
        {(author || publisher) && (
          <g fontFamily="Inter, sans-serif">
            <rect
              x={150 - footerW / 2}
              y={author ? 340 : 352}
              width={footerW}
              height={author && publisher ? 46 : 26}
              rx="13"
              fill="#ffffff"
              opacity="0.88"
            />
            <g textAnchor="middle">
              {author && (
                <text x="150" y="360" fontSize="13" fontWeight="700" fill="#16233a">
                  {author}
                </text>
              )}
              {publisher && (
                <text x="150" y={author ? 378 : 369} fontSize="9.5" fontWeight="700" letterSpacing="2.5" fill="#5f7089">
                  {publisher.toUpperCase()}
                </text>
              )}
            </g>
          </g>
        )}

        {/* Spine shading */}
        <rect x="0" y="0" width="16" height="400" fill="#000" opacity="0.16" />
        <rect x="16" y="0" width="2.5" height="400" fill="#fff" opacity="0.35" />
        <rect x="0" y="0" width="300" height="400" fill="none" stroke="#000" strokeOpacity="0.08" rx="12" />
      </g>
    </svg>
  );
}
