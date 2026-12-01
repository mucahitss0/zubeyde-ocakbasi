"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-[#F8F7F4] px-6 text-[#161615]">
        <div className="max-w-md border border-[#E5E2DC] p-8 text-center">
          <p className="text-xs uppercase tracking-[0.08em] text-[#B84A27]">
            Sistem Hatası
          </p>
          <h1 className="mt-2 font-serif text-3xl">Beklenmeyen bir hata oluştu</h1>
          <p className="mt-3 text-sm text-[#66625A]">
            Uygulama geçici olarak yanıt veremedi.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 border border-[#161615] bg-[#161615] px-6 py-3 text-xs uppercase tracking-[0.08em] text-[#F8F7F4]"
          >
            Yeniden Dene
          </button>
        </div>
      </body>
    </html>
  );
}
