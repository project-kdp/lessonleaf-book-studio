import type { BookCategory } from '../features/books/types';

/** Small original SVG illustrations for the four book categories. */
export default function CategoryArt({ category }: { category: BookCategory }) {
  switch (category) {
    case 'educational_workbook':
      return (
        <svg viewBox="0 0 320 170" className="category-art" role="img" aria-label="Educational workbook illustration">
          <rect width="320" height="170" rx="18" fill="#E6F6F3" />
          <circle cx="272" cy="38" r="20" fill="#FFC53D" />
          <path d="M0 150 Q90 108 170 138 T320 128 L320 170 L0 170 Z" fill="#0E9594" opacity="0.25" />
          {/* open book */}
          <path d="M160 58 C142 44 112 40 84 48 L84 122 C112 114 142 118 160 132 C178 118 208 114 236 122 L236 48 C208 40 178 44 160 58 Z" fill="#fff" stroke="#0E9594" strokeWidth="4" />
          <path d="M160 58 L160 132" stroke="#0E9594" strokeWidth="3" />
          {[0, 1, 2].map((i) => (
            <g key={i} stroke="#9AD1D8" strokeWidth="4" strokeLinecap="round">
              <line x1="98" y1={68 + i * 16} x2="144" y2={63 + i * 16} />
              <line x1="176" y1={63 + i * 16} x2="222" y2={68 + i * 16} />
            </g>
          ))}
          <text x="30" y="94" fontSize="29" fontWeight="800" fill="#FF6B57" fontFamily="Inter, sans-serif">123</text>
          <text x="256" y="102" fontSize="27" fontWeight="800" fill="#7C5CFF" fontFamily="Inter, sans-serif">Ab</text>
          <path d="M250 40 l4 9 10 1 -7 6 2 10 -9-5 -9 5 2-10 -7-6 10-1Z" fill="#FF6B57" />
        </svg>
      );
    case 'childrens_activity':
      return (
        <svg viewBox="0 0 320 170" className="category-art" role="img" aria-label="Children's activity book illustration">
          <rect width="320" height="170" rx="18" fill="#FFF1E8" />
          <circle cx="278" cy="42" r="22" fill="#FFC53D" />
          <path d="M0 152 Q80 112 160 140 T320 132 L320 170 L0 170 Z" fill="#FF6B57" opacity="0.22" />
          {/* crayons */}
          {([[92, '#FF6B57'], [124, '#7C5CFF'], [156, '#0E9594'], [188, '#FFC53D']] as const).map(([x, c], i) => (
            <g key={i} transform={`translate(${x} ${88}) rotate(${-14 + i * 9})`}>
              <rect x="-11" y="-34" width="22" height="62" rx="5" fill={c} />
              <path d="M-11 28 L0 52 L11 28 Z" fill={c} />
              <path d="M-4 40 L0 52 L4 40 Z" fill="#fff" opacity="0.75" />
            </g>
          ))}
          <circle cx="52" cy="58" r="13" fill="#38BDF8" />
          <rect x="238" y="78" width="30" height="30" rx="8" fill="#7C5CFF" transform="rotate(14 253 93)" />
          <path d="M64 122 l4 9 10 1 -7 6 2 10 -9-5 -9 5 2-10 -7-6 10-1Z" fill="#FFC53D" />
          <path d="M258 128 q10 -14 22 -2 q8 10 -4 16 q-14 4 -22 -6 q-4 -6 4 -8Z" fill="#FF6B57" />
        </svg>
      );
    case 'puzzle_book':
      return (
        <svg viewBox="0 0 320 170" className="category-art" role="img" aria-label="Puzzle book illustration">
          <rect width="320" height="170" rx="18" fill="#EFEBFF" />
          <circle cx="44" cy="40" r="6" fill="#7C5CFF" opacity="0.5" />
          <circle cx="284" cy="124" r="7" fill="#FF6B57" opacity="0.6" />
          {([[84, 66, '#7C5CFF', -8], [160, 56, '#FFC53D', 5], [238, 70, '#FF6B57', -4], [118, 122, '#0E9594', 7], [204, 124, '#38BDF8', -6]] as const).map(([x, y, c, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x="-30" y="-24" width="60" height="48" rx="10" fill={c} />
              <circle cx="0" cy="-24" r="12" fill={c} />
              <circle cx="30" cy="0" r="12" fill={c} />
              <circle r="7" fill="#fff" opacity="0.3" />
            </g>
          ))}
          <text x="160" y="172" textAnchor="middle" fontSize="0" fill="none">?</text>
        </svg>
      );
    case 'language_learning':
      return (
        <svg viewBox="0 0 320 170" className="category-art" role="img" aria-label="Language learning book illustration">
          <rect width="320" height="170" rx="18" fill="#E3F4FD" />
          <circle cx="160" cy="88" r="46" fill="#2EA8E0" />
          <clipPath id="dart-globe"><circle cx="160" cy="88" r="46" /></clipPath>
          <g clipPath="url(#dart-globe)" fill="#2FBF71">
            <path d="M128 64 q22 -16 36 -4 q10 12 -4 24 q-18 12 -32 2 q-10 -10 0 -22Z" />
            <path d="M166 96 q24 -10 32 8 q6 20 -16 26 q-24 4 -28 -14 q-2 -16 12 -20Z" />
          </g>
          <circle cx="160" cy="88" r="46" fill="none" stroke="#fff" strokeWidth="3" />
          <ellipse cx="160" cy="88" rx="20" ry="46" fill="none" stroke="#fff" strokeWidth="2" opacity="0.55" />
          <g fontFamily="Inter, sans-serif" fontWeight="700" fontSize="14">
            <rect x="36" y="34" width="68" height="30" rx="15" fill="#FF6B57" />
            <text x="70" y="54" textAnchor="middle" fill="#fff">Hello!</text>
            <rect x="222" y="34" width="64" height="30" rx="15" fill="#7C5CFF" />
            <text x="254" y="54" textAnchor="middle" fill="#fff">¡Hola!</text>
            <rect x="232" y="122" width="70" height="30" rx="15" fill="#FFC53D" />
            <text x="267" y="142" textAnchor="middle" fill="#7A5510">Bonjour</text>
            <rect x="20" y="118" width="62" height="30" rx="15" fill="#0E9594" />
            <text x="51" y="138" textAnchor="middle" fill="#fff">Ciao!</text>
          </g>
        </svg>
      );
  }
}
