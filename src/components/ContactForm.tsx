"use client";

import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema, type ApplicationFormData } from "@/lib/validations/applicationSchema";
import { serviceOptions, isServiceOptionId } from "@/data/serviceOptions";
import { Upload, X, CheckCircle2, Loader2, FileText, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/i18n/LocaleContext";

const ALLOWED_TYPES = ".pdf,.jpg,.jpeg,.png,.doc,.docx";
const MAX_SIZE_MB = 15;

/**
 * Request form. Only the phone number and the document are required; the rest sits in a collapsed "more" block.
 * `defaultService` (a service option id, see data/serviceOptions.ts) preselects the document, e.g. on a service page;
 * `?service=<id>` in the URL does the same on any page.
 */
export default function ContactForm({ defaultService }: { defaultService?: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t, locale } = useLocale();

  const initialService = isServiceOptionId(defaultService) ? defaultService : "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { serviceType: initialService },
  });

  // ?service=<id> (read after hydration so static pages stay static)
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("service");
    if (isServiceOptionId(fromUrl)) setValue("serviceType", fromUrl);
  }, [setValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(t.form.fileTooLarge);
      return;
    }
    setFile(f);
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = async (data: ApplicationFormData) => {
    setServerError(null);

    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, String(value));
      }
    });

    if (file) {
      formData.append("file", file);
    }

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (result.success) {
        setSubmitted(true);
        reset({ serviceType: initialService });
        setFile(null);
      } else {
        setServerError(result.message || t.form.errorServer);
      }
    } catch {
      setServerError(t.form.errorConnection);
    }
  };

  const fieldClass = (hasError: boolean) => `field ${hasError ? "!border-error" : ""}`;
  const labelClass = "block text-sm font-medium text-ink-2 mb-1.5";
  const optionalMark = <span className="font-normal text-muted">({t.form.optional})</span>;

  if (submitted) {
    return (
      <section id="application" className="py-[var(--section-gap-s)] bg-paper-2 border-y border-rule">
        <div className="container">
          <div className="well max-w-2xl p-8 sm:p-12">
            <CheckCircle2 aria-hidden="true" className="w-8 h-8 text-success mb-5" />
            <h2 className="text-ink">{t.form.successTitle}</h2>
            <p className="lead mt-4 mb-8 text-ink-2">{t.form.successSubtitle}</p>
            <button onClick={() => setSubmitted(false)} className="btn">
              {t.form.sendAnother}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="application" className="py-[var(--section-gap-s)] bg-paper-2 border-y border-rule">
      <div className="container grid lg:grid-cols-12 gap-x-8 gap-y-10">
        <div className="lg:col-span-4">
          <h2 className="text-ink">{t.form.title}</h2>
          <p className="lead mt-5 text-ink-2">{t.form.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="lg:col-span-7 lg:col-start-6 rule-top">
          {/* 1. Phone and document: the only required fields */}
          <div className="py-8 border-b border-rule">
            <h3 className="text-ink mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">1</span>
              {t.form.section1}
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="app-phone" className={labelClass}>
                  {t.form.phone} <span className="text-error">*</span>
                </label>
                <input
                  id="app-phone"
                  {...register("phone")}
                  placeholder={t.form.phonePlaceholder}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  aria-invalid={!!errors.phone}
                  className={fieldClass(!!errors.phone)}
                />
                {errors.phone && <p className="mt-1 text-xs text-error">{errors.phone.message}</p>}
              </div>

              <div>
                <label htmlFor="app-service" className={labelClass}>
                  {t.form.service} <span className="text-error">*</span>
                </label>
                <select
                  id="app-service"
                  {...register("serviceType")}
                  aria-invalid={!!errors.serviceType}
                  className={fieldClass(!!errors.serviceType)}
                >
                  <option value="">{t.form.servicePlaceholder}</option>
                  {serviceOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.title[locale]}</option>
                  ))}
                </select>
                {errors.serviceType && (
                  <p className="mt-1 text-xs text-error">{errors.serviceType.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="app-source" className={labelClass}>
                  {t.form.sourceLanguage} {optionalMark}
                </label>
                <select id="app-source" {...register("sourceLanguage")} className={fieldClass(false)}>
                  <option value="">{t.form.sourceLangPlaceholder}</option>
                  {t.form.languageList.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="app-target" className={labelClass}>
                  {t.form.targetLanguage} {optionalMark}
                </label>
                <select id="app-target" {...register("targetLanguage")} className={fieldClass(false)}>
                  <option value="">{t.form.targetLangPlaceholder}</option>
                  {t.form.languageList.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 2. Photo of the document: optional, but it lets us quote right away */}
          <div className="py-8 border-b border-rule">
            <h3 className="text-ink mb-2 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">2</span>
              {t.form.section2}
            </h3>
            <p className="small mb-5">{t.form.fileHint}</p>

            {!file ? (
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted cursor-pointer hover:border-ink hover:bg-paper transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus">
                <Upload aria-hidden="true" className="w-8 h-8 text-muted mb-2" />
                <span className="text-sm font-medium text-ink-2 mb-1">{t.form.fileTitle}</span>
                <span className="text-xs text-muted">{t.form.fileSubtitle}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_TYPES}
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-success-wash border border-success">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                  <FileText aria-hidden="true" className="w-5 h-5 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{file.name}</p>
                  <p className="text-xs text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  aria-label={t.form.removeFile}
                  className="w-11 h-11 flex items-center justify-center rounded-full text-muted hover:text-error transition-colors"
                >
                  <X aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="mt-3 small">
              {t.form.filePrivacy}{" "}
              <Link href="/privacy" className="link">{t.form.filePrivacyLink}</Link>
            </p>
          </div>

          {/* More details: all optional, collapsed */}
          <details className="group border-b border-rule">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 py-6 font-medium text-ink hover:text-accent transition-colors">
              {t.form.more}
              <ChevronRight aria-hidden="true" className="w-5 h-5 text-muted group-open:rotate-90 transition-transform flex-shrink-0" />
            </summary>

            <div className="pb-8 grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="app-name" className={labelClass}>{t.form.name}</label>
                <input
                  id="app-name"
                  {...register("fullName")}
                  placeholder={t.form.namePlaceholder}
                  autoComplete="name"
                  aria-invalid={!!errors.fullName}
                  className={fieldClass(!!errors.fullName)}
                />
                {errors.fullName && <p className="mt-1 text-xs text-error">{errors.fullName.message}</p>}
              </div>

              <div>
                <label htmlFor="app-city" className={labelClass}>{t.form.city}</label>
                <select id="app-city" {...register("city")} className={fieldClass(false)}>
                  <option value="">{t.form.cityPlaceholder}</option>
                  {t.form.cityOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="app-messenger" className={labelClass}>{t.form.messenger}</label>
                <select id="app-messenger" {...register("preferredMessenger")} className={fieldClass(false)}>
                  <option value="">{t.form.messengerPlaceholder}</option>
                  {t.form.messengerOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="app-contact" className={labelClass}>{t.form.messengerContact}</label>
                <input
                  id="app-contact"
                  {...register("messengerContact")}
                  placeholder={t.form.messengerContactPlaceholder}
                  className={fieldClass(false)}
                />
              </div>

              <fieldset className="sm:col-span-2">
                <legend className={labelClass}>{t.form.urgency}</legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {t.form.urgencyOptions.map((opt) => (
                    <label key={opt.value} className="cursor-pointer">
                      <input
                        type="radio"
                        value={opt.value}
                        {...register("urgency")}
                        className="sr-only peer"
                      />
                      <div className="text-center min-h-11 flex items-center justify-center px-3 rounded-pill border border-muted text-sm text-ink-2 peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper-2 peer-checked:font-semibold transition-colors hover:border-ink">
                        {opt.label}
                      </div>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="sm:col-span-2">
                <label htmlFor="app-comment" className={labelClass}>{t.form.comment}</label>
                <textarea
                  id="app-comment"
                  {...register("comment")}
                  rows={3}
                  placeholder={t.form.commentPlaceholder}
                  className="field resize-none"
                />
              </div>
            </div>
          </details>

          <div className="pt-8">
            {serverError && (
              <div role="alert" className="mb-4 p-3 border border-error">
                <p className="text-sm text-error">{serverError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden="true" className="w-5 h-5 animate-spin" />
                  {t.form.submitting}
                </>
              ) : (
                t.form.submit
              )}
            </button>

            <p className="mt-3 small">{t.form.privacy}</p>
          </div>
        </form>
      </div>
    </section>
  );
}
