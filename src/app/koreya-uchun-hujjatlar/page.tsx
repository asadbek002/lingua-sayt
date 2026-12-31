import type { Metadata } from "next";
import ServicePage from "@/components/ServicePage";
import { serviceMetadata } from "@/lib/seo/localizedMetadata";

export const metadata: Metadata = serviceMetadata("koreya-uchun-hujjatlar", "ru");

export default function Page() {
  return <ServicePage slug="koreya-uchun-hujjatlar" lang="ru" />;
}
