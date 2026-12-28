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

/** Con dấu hoa anh đào giáo viên Nhật hay đóng vào bài làm tốt. */
export function WellDoneStamp() {
  return (
    <svg viewBox="-60 -60 120 120" className="stamp size-36" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} transform={`rotate(${a}) scale(5.4)`} d="M0 0C-6-3-5.5-9.5-1.6-10.5L0-8.8 1.6-10.5C5.5-9.5 6-3 0 0Z" fill="#e2483d" />
      ))}
      <circle r="30" fill="#e2483d" stroke="#fff" strokeWidth="2.5" />
      <g className="display" fill="#fff" fontSize="12.5" textAnchor="middle" lang="ja">
        <text y="-8">よく</text>
        <text y="6">でき</text>
        <text y="20">ました</text>
      </g>
    </svg>
  );
}

/** Dấu chân Mochi đóng vào ngày có luyện, mỗi ngày một màu. */
export function PawSeal({ color, className = "size-10" }: { color: string; className?: string }) {
  return (
    <svg viewBox="-24 -24 48 48" className={`-rotate-6 ${className}`} aria-hidden="true">
      <circle r="22" fill={color} />
      <g fill="#fff">
        <path d="M0 0C7 0 11 6 10 10S4 14 0 13-9 14-10 10-7 0 0 0Z" />
        <ellipse cx="-12" cy="-1" rx="3.4" ry="4.4" />
        <ellipse cx="12" cy="-1" rx="3.4" ry="4.4" />
        <ellipse cx="-5" cy="-9" rx="3.4" ry="4.8" />
        <ellipse cx="5" cy="-9" rx="3.4" ry="4.8" />
      </g>
    </svg>
  );
}
