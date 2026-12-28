# Mochi Kaiwa: web luyện nói tiếng Nhật

## Mục tiêu
Làm một web **đơn giản** bằng Next.js để một người Việt (kỹ sư IT, trình độ N3–N2) luyện **nói** tiếng Nhật theo phương pháp COPY → PASTE → EDIT → REPEAT. Người học chỉ đọc và nói theo, **không gõ, không viết bài**.

Dữ liệu có sẵn trong `kaiwa_data.json`. Không cần đăng nhập. Phần server duy nhất là API đồng bộ thiết bị (`app/api/sync`).

## Công nghệ
- Next.js bản ổn định mới nhất, App Router, TypeScript, Tailwind CSS. Kiểm tra tài liệu của đúng phiên bản được cài trước khi viết code.
- Deploy trên Vercel. Mọi trang đều dựng tĩnh, chỉ `app/api/sync` chạy động nên không dùng `output: 'export'`. Chạy được bằng `npm run dev` và `npm run build`.
- Không thêm thư viện UI hay quản lý state nếu chưa thật sự cần.
- Đặt dữ liệu tại `data/kaiwa_data.json`. Nếu file đang ở thư mục gốc thì chuyển vào đó.
- File khoảng 1,7 MB: đọc ở Server Component, sinh trang tĩnh bằng `generateStaticParams`, chỉ truyền xuống client phần trang đó cần. Không import cả file vào Client Component.

## Cấu trúc dữ liệu

```ts
type Jp = { text: string; furigana: string; reading: string };
type Sentence = Jp & { vi: string };

type Pattern = Jp & {
  id: string;                    // "d001-p1"
  vi: string;                    // nghĩa của mẫu câu
  note: string;                  // giải thích tiếng Việt, có lẫn chữ Nhật kèm furigana
  examples: Sentence[];
  registers: (Jp & { to: 'boss' | 'colleague' | 'junior'; label: string })[];
  substitutions: (Jp & { vi: string; topic: string | null })[];
  practice: Sentence[];
};

type Day = {
  day: number;                   // 1..140
  title: string;
  situation: string;
  keywords: Jp | null;
  patterns: Pattern[];           // luôn có 2
  personalExamples: Sentence[];
  buildUp: Sentence[];           // câu gốc → mở rộng → cá nhân hóa
  buildUpNote: string | null;
  qa: { question: Sentence; answer: Sentence; why: Sentence; askBack: Sentence };
};

type Data = {
  title: string;
  version: number;
  days: Day[];
  appendices: {
    id: 'catchphrases' | 'situations';
    title: string;
    groups: { title: string; sentences: (Sentence & { id: string })[] }[];
  }[];
};
```

### Trường có thể trống (giao diện phải ẩn khối tương ứng)
- Ngày 1–20: `registers` là mảng rỗng.
- Ngày 101–140: `personalExamples` và `buildUp` rỗng, `buildUpNote` và `keywords` là `null`.
- `substitutions[].topic` có thể là `null`.

## Furigana
Định dạng là `漢字{かんじ}`. `note`, `buildUpNote` và các chuỗi tiếng Việt cũng có thể chứa định dạng này, nên mọi chuỗi hiển thị đều đi qua một component chung. Không dùng `dangerouslySetInnerHTML`.

```tsx
const RE = /([一-龯々]+)\{([^}]+)\}/g;

export function Ruby({ s }: { s: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(RE)) {
    out.push(s.slice(last, m.index));
    out.push(<ruby key={m.index}>{m[1]}<rt>{m[2]}</rt></ruby>);
    last = m.index! + m[0].length;
  }
  out.push(s.slice(last));
  return <>{out}</>;
}
```

Thẻ chứa tiếng Nhật đặt `lang="ja"`, `line-height` đủ rộng để furigana không chồng chữ.

## Các trang
1. **`/`**: danh sách 140 ngày chia theo giai đoạn, hiện tiến độ, nút "Học tiếp" tới ngày đang học.
2. **`/day/[day]`**: hai mẫu câu với các khối COPY, ba cách nói, PASTE, ví dụ, EDIT, REPEAT. Có nút ngày trước, ngày sau và đánh dấu đã thuộc.
3. **`/day/[day]/practice`**: luyện phản xạ từng thẻ.
4. **`/phrases`**: hai phụ lục, lọc theo nhóm.
5. **`/stamps`**: sổ dấu, gồm con dấu của 140 ngày và dấu thưởng chuỗi ngày học liền.

Giai đoạn (không có trong JSON, khai báo trong code):

| Ngày | Tên |
|---|---|
| 1–10 | Bản thân, sở thích, cuộc sống |
| 11–20 | Giao tiếp hằng ngày |
| 21–30 | Công việc và IT |
| 31–40 | Ý kiến, cảm xúc, lý do |
| 41–50 | Kể chuyện, quá khứ, tương lai |
| 51–60 | Hội thoại thực tế |
| 61–100 | Đời sống và mở rộng |
| 101–140 | Ngữ pháp nâng cao |

## Luyện phản xạ (tính năng quan trọng nhất)
- Mặt trước hiện **tiếng Việt**. Người học tự nói thành tiếng rồi mới lật xem tiếng Nhật.
- Nguồn thẻ: `examples`, `practice`, và `qa` theo đúng thứ tự hỏi → đáp → tại sao → hỏi ngược.
- Sau khi lật: nút nghe, nút "Nói được" và "Chưa được". Thẻ "Chưa được" quay lại cuối lượt.
- Phím tắt: `Space` lật, `1` chưa được, `2` nói được, `P` phát âm.

## Phát âm
- Dùng `window.speechSynthesis`, `lang = 'ja-JP'`, đọc trường `text`, bỏ ký tự `＿` trước khi đọc.
- Cho chọn tốc độ (0.7, 0.85, 1.0).
- Giọng nói tải bất đồng bộ, cần nghe sự kiện `voiceschanged`. Máy không có giọng tiếng Nhật thì báo cho người dùng.

## Cài đặt và lưu tiến độ
- Công tắc bật/tắt furigana và nghĩa tiếng Việt.
- Lưu vào `localStorage`: ngày đã thuộc, ngày đang học (mặc định **1**), cài đặt. Đọc sau khi mount để tránh lỗi hydration.
- Ôn lại: đánh dấu các ngày đến hạn sau 1, 3 và 7 ngày kể từ lúc đánh dấu đã thuộc, hiện ở trang chủ.

## Đồng bộ thiết bị
- Trang `/sync`: tạo mã 16 ký tự kèm QR, máy khác quét hoặc nhập mã để vào nhóm. Không có tài khoản.
- Dữ liệu mã hoá trên máy bằng khoá lấy từ mã (`lib/sync.ts`), server chỉ giữ bản mã hoá trong Upstash Redis, mỗi thiết bị một ô.
- Chỉ đồng bộ tiến độ, cài đặt thì mỗi máy giữ riêng. Đổi tiến độ của một ngày phải ghi cả `edits` để gộp đúng (`lib/store.ts`).
- Biến môi trường: `KAIWA_KV_REST_API_URL`, `KAIWA_KV_REST_API_TOKEN` (ưu tiên, dùng khi trùng tên với dự án khác), hoặc `KV_REST_API_URL`, `KV_REST_API_TOKEN` (hoặc `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`). Thiếu thì `npm run dev` lưu tạm trong bộ nhớ, production trả lỗi 503.

## Giao diện
- Ưu tiên điện thoại, chữ Nhật to (tối thiểu 18px), nút dễ bấm.
- Chủ đề "Tuyến tàu Mochi", theo kiểu sưu tầm con dấu ở ga tàu Nhật: mỗi giai đoạn là một tuyến có màu riêng (`lib/phases.ts`), mỗi ngày là một ga, thuộc bài thì đóng dấu.
- Nhiều màu nhưng phẳng, không đổ bóng. Vàng `--kin` dành cho toa tàu, sổ dấu và nút chính. Có chế độ tối theo hệ thống.
- Dela Gothic One (class `display`, `heading`) chỉ dùng cho tiêu đề và con số. Chữ Hán nhỏ dùng `font-ja` cho khỏi bết.
- Phân biệt màu: COPY xanh dương, PASTE xanh lá, EDIT cam, REPEAT tím.

## Linh vật và lộ trình
- Mochi (`components/Mascot.tsx`) có 9 bộ đồ khai báo ở `lib/skins.ts`: một bộ có sẵn, mỗi giai đoạn thuộc hết thì mở thêm một bộ. Trạng thái mở suy ra từ ngày đã thuộc, chỉ lưu bộ đang mặc.
- Trang chủ hiện 140 ngày thành đường ray theo từng giai đoạn (`components/Roadmap.tsx`), cảnh ngoài cửa sổ tàu đổi theo mùa (`components/TrainWindow.tsx`).
- Con dấu (`components/Stamp.tsx`, `lib/stamps.ts`): hình và khung của mỗi ngày là cố định, đổi là làm khác sổ của người học. Ôn đủ 3 lần thì thành dấu vàng. Tất cả suy ra từ `learned` và `studied`, không lưu thêm.
- Khoá bài (`lib/unlock.ts`): chặng sau mở khi thuộc ít nhất 2/3 chặng trước, trong một chặng phải thuộc ngày trước mới mở ngày sau, ngày đã thuộc luôn mở. Ngày đang học lấy bằng `activeDay`, không dùng thẳng `currentDay`.

## Quy tắc
- **Không tự sửa, thêm hay dịch lại nội dung trong JSON.** Nội dung chưa được người bản xứ hiệu đính, thấy chỗ nghi sai thì liệt kê cho người dùng.
- Không tự ghép `substitutions` vào chỗ `＿＿＿` để tạo câu mới, vì dạng từ không phải lúc nào cũng khớp ngữ pháp. Chỉ hiển thị để người học tự ghép miệng.
- Giao diện bằng tiếng Việt.

## Thứ tự làm
1. Khởi tạo project, định nghĩa type, hàm đọc dữ liệu, component `Ruby`.
2. Trang chủ và trang ngày.
3. Trang luyện phản xạ và phát âm.
4. Trang phụ lục, cài đặt, tiến độ, ôn tập.

## Hoàn thành khi
- `npm run build` không lỗi, không có lỗi hydration trong console.
- Mở được ngày 1, 21 và 101, khối không có dữ liệu được ẩn.
- Furigana đúng vị trí, tắt/bật được.
- Tải lại trang vẫn giữ tiến độ.
- Dùng tốt ở chiều ngang 375px.
