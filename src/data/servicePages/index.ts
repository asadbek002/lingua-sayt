import type { Locale } from "@/i18n/config";
import type { ServiceDef } from "./types";
import { apostil } from "./apostil";
import { apostilNamangan } from "./apostil-namangan";
import { apostilTashkent } from "./apostil-tashkent";
import { apostilDiplom } from "./apostil-diplom";
import { notarialTarjima } from "./notarial-tarjima";
import { notarialTarjimaToshkent } from "./notarial-tarjima-toshkent";
import { notarialTarjimaNamangan } from "./notarial-tarjima-namangan";
import { pasportTarjimasi } from "./pasport-tarjimasi";
import { sudlanmaganlikTarjimasi } from "./sudlanmaganlik-malumotnomasi-tarjimasi";
import { haydovchilikTarjimasi } from "./haydovchilik-guvohnomasi-tarjimasi";
import { tarjimaNarxlari } from "./tarjima-narxlari";
import { onlaynNotarialTarjima } from "./onlayn-notarial-tarjima";
import { uzbekTiligaTarjima } from "./uzbek-tiliga-tarjima";
import { diplomTarjimasi } from "./diplom-tarjimasi";
import { metrkaTarjimasi } from "./metrka-tarjimasi";
import { nikohGuvohnomasiTarjimasi } from "./nikoh-guvohnomasi-tarjimasi";
import { tibbiyHujjatlarTarjimasi } from "./tibbiy-hujjatlar-tarjimasi";
import { tarjimaNamangan } from "./tarjima-namangan";
import { tarjimaTashkent } from "./tarjima-tashkent";
import { inglizTiligaTarjima } from "./ingliz-tiliga-tarjima";
import { koreysTiligaTarjima } from "./koreys-tiliga-tarjima";
import { koreyaUchunHujjatlar } from "./koreya-uchun-hujjatlar";
import { rusTiligaTarjima } from "./rus-tiliga-tarjima";

export type { ServiceCopy, ServiceDef } from "./types";

export const serviceDefs: ServiceDef[] = [
  notarialTarjima,
  notarialTarjimaToshkent,
  notarialTarjimaNamangan,
  pasportTarjimasi,
  sudlanmaganlikTarjimasi,
  haydovchilikTarjimasi,
  tarjimaNarxlari,
  onlaynNotarialTarjima,
  uzbekTiligaTarjima,
  apostil,
  apostilNamangan,
  apostilTashkent,
  apostilDiplom,
  diplomTarjimasi,
  metrkaTarjimasi,
  nikohGuvohnomasiTarjimasi,
  tibbiyHujjatlarTarjimasi,
  tarjimaNamangan,
  tarjimaTashkent,
  inglizTiligaTarjima,
  koreysTiligaTarjima,
  koreyaUchunHujjatlar,
  rusTiligaTarjima,
];

export { serviceSlugs } from "../serviceSlugs";

export function getServiceDef(slug: string): ServiceDef | undefined {
  return serviceDefs.find((s) => s.slug === slug);
}

export function serviceLabel(slug: string, locale: Locale): string {
  return getServiceDef(slug)?.copy[locale].label ?? slug;
}
