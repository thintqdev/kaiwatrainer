"use client";

/** iPhone, iPad đang mở bằng trình duyệt, chưa phải app ngoài màn hình chính. iPad mới tự nhận là máy Mac. */
function canInstallOnIos() {
  if (typeof window === "undefined") return false;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios && !window.matchMedia("(display-mode: standalone)").matches;
}

/** iOS không cho web tự hiện hộp thoại cài đặt nên phải chỉ người dùng tự thêm. Chỉ dùng trong khối mở sau khi mount. */
export function InstallHint() {
  if (!canInstallOnIos()) return null;
  return (
    <div className="rounded-xl bg-copy-bg px-3 py-2.5 text-sm">
      <p className="font-semibold">Cài thành app trên màn hình chính</p>
      <p>
        Bấm nút Chia sẻ của trình duyệt, chọn “Thêm vào MH chính” rồi bấm Thêm. Tiến độ trong app được lưu riêng, có thể
        không giống tiến độ trong trình duyệt.
      </p>
    </div>
  );
}
