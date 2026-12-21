import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";
import { alternates } from "@/lib/metadata";

export const metadata: Metadata = { alternates: alternates("ar", "/") };

export default function Page() {
  return <HomePage lang="ar" />;
}
