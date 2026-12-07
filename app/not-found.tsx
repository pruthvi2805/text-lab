"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg-darkest text-text-secondary text-sm">
      <meta httpEquiv="refresh" content="0;url=/" />
      Redirecting to home...
    </div>
  );
}
