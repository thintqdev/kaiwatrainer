import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link href="/" className="btn bg-copy text-card">
        Về danh sách bài
      </Link>
    </div>
  );
}
