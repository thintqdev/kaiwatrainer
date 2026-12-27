import type { Metadata } from "next";
import { SyncPanel } from "@/components/SyncPanel";

export const metadata: Metadata = { title: "Đồng bộ thiết bị" };

export default function SyncPage() {
  return (
    <>
      <h1 className="heading mb-4">Đồng bộ thiết bị</h1>
      <SyncPanel />
    </>
  );
}
