import type { Metadata } from "next";
import ServicePage from "@/components/ServicePage";
import { serviceMetadata } from "@/lib/seo/localizedMetadata";

export const metadata: Metadata = serviceMetadata("onlayn-notarial-tarjima", "ru");

export default function Page() {
  return <ServicePage slug="onlayn-notarial-tarjima" lang="ru" />;
}
