"use client";

import qrcode from "qrcode-generator";
import { useEffect, useState, type FormEvent } from "react";
import { useMounted } from "@/lib/season";
import {
  canSync, createGroup, formatCode, joinGroup, leaveGroup, linkUrl, parseCode, removeDevice, renameThis, syncNow, useSync,
  type Device,
} from "@/lib/sync";
import { Icon } from "./Icon";
import { QrScanner } from "./QrScanner";

function Qr({ text }: { text: string }) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  // Luôn đen trên trắng, kể cả chế độ tối, để máy nào cũng quét được.
  return (
    <svg viewBox={`-4 -4 ${n + 8} ${n + 8}`} role="img" aria-label="Mã QR đồng bộ" shapeRendering="crispEdges" className="mx-auto w-full max-w-64 rounded-2xl bg-white">
      <path d={d} fill="#000" />
    </svg>
  );
}

function ago(ms: number) {
  const min = Math.floor(ms / 60_000);
  if (min < 2) return "Đang hoạt động";
  if (min < 60) return `${min} phút trước`;
  const hours = Math.floor(min / 60);
  return hours < 24 ? `${hours} giờ trước` : `${Math.floor(hours / 24)} ngày trước`;
}

function DeviceRow({ device: d, now, busy }: { device: Device; now: number; busy: boolean }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(d.name);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || (await renameThis(name.trim()))) setEditing(false);
  };

  if (editing) {
    return (
      <li className="py-2">
        <form onSubmit={save} className="flex gap-2">
          <input
            aria-label="Tên thiết bị này"
            value={name}
            maxLength={40}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-page px-3"
          />
          <button type="submit" disabled={busy} className="btn bg-copy text-card disabled:opacity-50">
            Lưu
          </button>
        </form>
      </li>
    );
  }
  return (
    <li className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="font-semibold wrap-anywhere">{d.name}</p>
        <p className="text-sm text-muted">{d.me ? "Thiết bị này" : ago(now - d.at)}</p>
      </div>
      {d.me ? (
        <button type="button" onClick={() => { setName(d.name); setEditing(true); }} className="min-h-11 px-3 font-semibold text-copy">
          Đổi tên
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => window.confirm(`Ngắt “${d.name}” khỏi nhóm? Tiến độ trên máy đó vẫn còn.`) && removeDevice(d.id)}
          className="min-h-11 px-3 font-semibold text-shu disabled:opacity-50"
        >
          Ngắt
        </button>
      )}
    </li>
  );
}

export function SyncPanel() {
  const mounted = useMounted();
  const { link, devices, now, busy, error } = useSync();
  const [scanning, setScanning] = useState(false);
  const [input, setInput] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [pending, setPending] = useState<string | null>(null); // mã từ link, chờ người dùng đồng ý
  const [copied, setCopied] = useState(false);

  // Mở bằng link trong QR: lấy mã rồi xoá khỏi thanh địa chỉ.
  useEffect(() => {
    const read = () => {
      const code = location.hash ? parseCode(location.hash) : null;
      if (!code) return;
      setPending(code);
      history.replaceState(history.state, "", location.pathname);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // Đang xem danh sách thì cập nhật nhanh hơn, để thấy ngay máy vừa kết nối.
  const code = link?.code;
  useEffect(() => {
    if (!code) return;
    const timer = setInterval(() => document.visibilityState === "visible" && syncNow(), 5000);
    return () => clearInterval(timer);
  }, [code]);

  if (!mounted) return <section className="card h-64" aria-hidden="true" />;
  if (!canSync()) {
    return <p className="card p-5">Đồng bộ chỉ chạy trên địa chỉ HTTPS. Hãy mở bản web đã deploy.</p>;
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const c = parseCode(input);
    setInvalid(!c);
    if (c) joinGroup(c).then((ok) => ok && setInput(""));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatCode(code!));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Không chép được thì mã vẫn hiện trên màn hình.
    }
  };

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="rounded-2xl bg-edit-bg px-4 py-3">{error}</p>}

      {pending && pending !== code && (
        <section className="card space-y-3 p-5">
          <h2 className="text-lg font-bold">Kết nối thiết bị này?</h2>
          <p>
            Mã {formatCode(pending)}. Tiến độ trên máy này sẽ được gộp với nhóm
            {code ? ", và máy này sẽ rời nhóm hiện tại." : "."}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPending(null)} className="btn flex-1 bg-page">Bỏ qua</button>
            <button type="button" disabled={busy} onClick={() => joinGroup(pending).then((ok) => ok && setPending(null))} className="btn flex-1 bg-copy text-card disabled:opacity-50">
              Kết nối
            </button>
          </div>
        </section>
      )}

      {link ? (
        <>
          <section className="card space-y-4 p-5 text-center">
            <p>Trên thiết bị kia, mở Mochi Kaiwa, vào Cài đặt &gt; Đồng bộ thiết bị rồi quét mã này.</p>
            <Qr text={linkUrl(link.code)} />
            <p className="text-lg font-bold tracking-wide whitespace-nowrap tabular-nums">{formatCode(link.code)}</p>
            <button type="button" onClick={copy} className="btn w-full bg-page">{copied ? "Đã chép" : "Chép mã"}</button>
            <p className="text-sm text-muted">Ai có mã này đều xem và sửa được tiến độ của bạn, nên đừng đăng công khai.</p>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-bold">Thiết bị đang đồng bộ{devices.length > 0 && ` (${devices.length})`}</h2>
            <ul className="divide-y divide-line">
              {devices.map((d) => <DeviceRow key={d.id} device={d} now={now} busy={busy} />)}
            </ul>
            {devices.length === 0 && <p className="py-2 text-muted">Đang tải danh sách…</p>}
            <button type="button" onClick={syncNow} className="btn mt-3 w-full bg-copy text-card">
              <Icon name="sync" />
              Đồng bộ ngay
            </button>
          </section>

          <button
            type="button"
            disabled={busy}
            onClick={() => window.confirm("Ngừng đồng bộ trên máy này? Tiến độ trên máy vẫn còn.") && leaveGroup()}
            className="btn w-full text-shu disabled:opacity-50"
          >
            Ngừng đồng bộ máy này
          </button>
        </>
      ) : (
        <>
          <section className="card space-y-3 p-5">
            <h2 className="text-lg font-bold">Thiết bị đầu tiên</h2>
            <p>Tạo mã để các máy khác quét. Không cần tài khoản.</p>
            <button type="button" disabled={busy} onClick={createGroup} className="btn w-full bg-copy text-card disabled:opacity-50">
              <Icon name="qr" />
              Tạo mã đồng bộ
            </button>
          </section>

          <section className="card space-y-3 p-5">
            <h2 className="text-lg font-bold">Đã có mã trên máy khác</h2>
            <button type="button" disabled={busy} onClick={() => setScanning(true)} className="btn w-full bg-paste text-card disabled:opacity-50">
              <Icon name="qr" />
              Quét mã QR
            </button>
            <form onSubmit={submit} className="space-y-2">
              <label htmlFor="sync-code" className="block text-sm text-muted">Hoặc nhập mã</label>
              <div className="flex flex-col gap-2">
                <input
                  id="sync-code"
                  value={input}
                  onChange={(e) => { setInput(e.target.value); setInvalid(false); }}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  autoCapitalize="characters"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={invalid}
                  className="min-h-12 w-full rounded-xl border border-line bg-page px-3 text-center tabular-nums"
                />
                <button type="submit" disabled={busy} className="btn bg-page text-copy disabled:opacity-50">Kết nối</button>
              </div>
              {invalid && <p role="alert" className="text-sm text-shu">Mã gồm 16 chữ và số, hãy kiểm tra lại.</p>}
            </form>
          </section>
          <p className="px-1 text-sm text-muted">
            Đồng bộ ngày đã thuộc, lần ôn, ngày đang học và lịch học. Cài đặt như giọng đọc, tốc độ thì mỗi máy giữ riêng.
          </p>
        </>
      )}

      {scanning && (
        <QrScanner
          onClose={() => setScanning(false)}
          onScan={(text) => {
            const c = parseCode(text);
            if (c) joinGroup(c);
            return !!c;
          }}
        />
      )}
    </div>
  );
}
