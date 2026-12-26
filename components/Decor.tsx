// Hình trang trí, đều ẩn với trình đọc màn hình.

export function Blossom({ x, y, r, fill = "var(--blossom)" }: { x: number; y: number; r: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0 0C-6-3-5.5-9.5-1.6-10.5L0-8.8 1.6-10.5C5.5-9.5 6-3 0 0Z" fill={fill} />
      ))}
      <circle r="1.8" fill="var(--sun)" />
    </g>
  );
}

/** Núi Phú Sĩ, mặt trời đỏ và cành anh đào; chế độ tối thành cảnh đêm trăng. */
export function FujiScene() {
  return (
    <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice" className="block h-40 w-full sm:h-72" aria-hidden="true">
      <rect width="400" height="180" fill="var(--sky)" />
      <circle cx="292" cy="66" r="42" fill="var(--sun)" />
      <g fill="var(--cloud)">
        <rect x="248" y="82" width="104" height="11" rx="5.5" />
        <rect x="282" y="93" width="110" height="11" rx="5.5" />
        <rect x="18" y="104" width="92" height="10" rx="5" />
        <rect x="-10" y="114" width="86" height="10" rx="5" />
      </g>
      <path d="M20 180C100 154 146 92 170 54q8-5 15 0 8-5 15 0 8-5 15 0C240 92 286 154 366 180Z" fill="var(--fuji)" />
      <path d="M170 54q8-5 15 0 8-5 15 0 8-5 15 0c8 13 17 26 26 38l-13-5-9 13-13-15-11 19-13-18-11 14-9-12-17 7c9-13 17-27 25-41Z" fill="var(--snow)" />
      <path d="M-4 14C34 12 62 24 96 22M42 17C54 30 66 38 84 42" fill="none" stroke="var(--branch)" strokeWidth="4" strokeLinecap="round" />
      <Blossom x={24} y={16} r={13} />
      <Blossom x={56} y={30} r={11} />
      <Blossom x={74} y={18} r={12} />
      <Blossom x={98} y={23} r={9} />
      <Blossom x={86} y={43} r={10} />
      <Blossom x={6} y={34} r={9} />
      <g fill="var(--blossom)">
        <ellipse cx="128" cy="52" rx="5" ry="3" transform="rotate(30 128 52)" />
        <ellipse cx="104" cy="78" rx="5" ry="3" transform="rotate(-25 104 78)" />
        <ellipse cx="236" cy="30" rx="5" ry="3" transform="rotate(50 236 30)" />
        <ellipse cx="366" cy="128" rx="5" ry="3" transform="rotate(15 366 128)" />
      </g>
    </svg>
  );
}

/** Con dấu hoa anh đào giáo viên Nhật hay đóng vào bài làm tốt. */
export function WellDoneStamp() {
  return (
    <svg viewBox="-60 -60 120 120" className="stamp mx-auto size-40" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a}) scale(5.4)`} d="M0 0C-6-3-5.5-9.5-1.6-10.5L0-8.8 1.6-10.5C5.5-9.5 6-3 0 0Z" fill="var(--shu)" />
      ))}
      <circle r="29" fill="var(--shu)" stroke="var(--card)" strokeWidth="2" />
      <g fill="var(--card)" fontSize="12.5" fontWeight="700" textAnchor="middle" lang="ja">
        <text y="-8">よく</text>
        <text y="6">でき</text>
        <text y="20">ました</text>
      </g>
    </svg>
  );
}

/** Dấu đỏ 済 (đã xong). */
export function DoneSeal() {
  return (
    <span lang="ja" aria-hidden="true" className="mincho grid size-10 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-shu bg-card text-xl leading-none font-bold text-shu">
      済
    </span>
  );
}
