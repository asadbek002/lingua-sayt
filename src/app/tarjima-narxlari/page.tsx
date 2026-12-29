import type { Metadata } from "next";
import ServicePage from "@/components/ServicePage";
import { serviceMetadata } from "@/lib/seo/localizedMetadata";

export const metadata: Metadata = serviceMetadata("tarjima-narxlari", "ru");

export default function Page() {
  return <ServicePage slug="tarjima-narxlari" lang="ru" />;
}
