import type { Metadata } from "next";
import ServicePage from "@/components/ServicePage";
import { serviceMetadata } from "@/lib/seo/localizedMetadata";

export const metadata: Metadata = serviceMetadata("uzbek-tiliga-tarjima", "ru");

export default function Page() {
  return <ServicePage slug="uzbek-tiliga-tarjima" lang="ru" />;
}
