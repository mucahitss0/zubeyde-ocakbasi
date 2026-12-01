"use client";

import { ErrorFallback } from "@/components/states/store-states";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="px-6 py-12 md:px-12">
      <ErrorFallback
        title="Sayfa yüklenemedi"
        description="Geçici bir bağlantı sorunu oluştu. Lütfen tekrar deneyin."
        onRetry={reset}
      />
    </div>
  );
}
