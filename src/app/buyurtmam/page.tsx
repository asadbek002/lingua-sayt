import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrackOrders from "@/components/TrackOrders";
import { SITE_URL } from "@/i18n/routes";

export const metadata: Metadata = {
  title: "Мой заказ: статус и оплата / Buyurtmam: holati va to'lov",
  description:
    "Проверьте статус заказа перевода и оплатите его по номеру телефона. Buyurtma holatini telefon raqami orqali tekshiring va to'lang.",
  alternates: { canonical: `${SITE_URL}/buyurtmam` },
};

export default function TrackPage() {
  return (
    <>
      <Header />
      <main>
        <TrackOrders />
      </main>
      <Footer />
    </>
  );
}
