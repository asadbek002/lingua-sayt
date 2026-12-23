import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderForm from "@/components/OrderForm";
import { SITE_URL } from "@/i18n/routes";

export const metadata: Metadata = {
  title: "Онлайн-заказ перевода с оплатой Payme и Click / Onlayn buyurtma",
  description:
    "Закажите перевод документа онлайн: выберите документ, загрузите скан и оплатите через Payme или Click. Tarjimaga onlayn buyurtma va to'lov.",
  alternates: { canonical: `${SITE_URL}/buyurtma` },
};

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams;
  return (
    <>
      <Header />
      <main>
        <OrderForm initialItem={item} />
      </main>
      <Footer />
    </>
  );
}
