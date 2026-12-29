"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema, type ApplicationFormData } from "@/lib/validations/applicationSchema";
import { Upload, X, CheckCircle2, Loader2, FileText } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";

const ALLOWED_TYPES = ".pdf,.jpg,.jpeg,.png,.doc,.docx";
const MAX_SIZE_MB = 15;

export default function ContactForm() {
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLocale();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
  });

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
      if (value !== undefined && value !== null) {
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
        reset();
        setFile(null);
      } else {
        setServerError(result.message || t.form.errorServer);
      }
    } catch {
      setServerError(t.form.errorConnection);
    }
  };

  const fieldClass = (hasError: boolean) => `field ${hasError ? "!border-error" : ""}`;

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

        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 lg:col-start-6 rule-top">
          {/* Section 1: Contact */}
          <div className="py-8 border-b border-rule">
            <h3 className="text-ink mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">1</span>
              {t.form.section1}
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.name} <span className="text-error">*</span>
                </label>
                <input
                  {...register("fullName")}
                  placeholder={t.form.namePlaceholder}
                  className={fieldClass(!!errors.fullName)}
                />
                {errors.fullName && <p className="mt-1 text-xs text-error">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.phone} <span className="text-error">*</span>
                </label>
                <input
                  {...register("phone")}
                  placeholder={t.form.phonePlaceholder}
                  type="tel"
                  className={fieldClass(!!errors.phone)}
                />
                {errors.phone && <p className="mt-1 text-xs text-error">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.city} <span className="text-error">*</span>
                </label>
                <select {...register("city")} className={`${fieldClass(!!errors.city)}`}>
                  <option value="">{t.form.cityPlaceholder}</option>
                  {t.form.cityOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                {errors.city && <p className="mt-1 text-xs text-error">{errors.city.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.messenger} <span className="text-error">*</span>
                </label>
                <select {...register("preferredMessenger")} className={`${fieldClass(!!errors.preferredMessenger)}`}>
                  <option value="">{t.form.messengerPlaceholder}</option>
                  {t.form.messengerOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                {errors.preferredMessenger && (
                  <p className="mt-1 text-xs text-error">{errors.preferredMessenger.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.messengerContact}
                </label>
                <input
                  {...register("messengerContact")}
                  placeholder={t.form.messengerContactPlaceholder}
                  className={fieldClass(false)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Translation Info */}
          <div className="py-8 border-b border-rule">
            <h3 className="text-ink mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">2</span>
              {t.form.section2}
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.service} <span className="text-error">*</span>
                </label>
                <select {...register("serviceType")} className={`${fieldClass(!!errors.serviceType)}`}>
                  <option value="">{t.form.servicePlaceholder}</option>
                  {t.form.serviceOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                {errors.serviceType && (
                  <p className="mt-1 text-xs text-error">{errors.serviceType.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.sourceLanguage}
                </label>
                <select {...register("sourceLanguage")} className={`${fieldClass(false)}`}>
                  <option value="">{t.form.sourceLangPlaceholder}</option>
                  {t.form.languageList.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.targetLanguage}
                </label>
                <select {...register("targetLanguage")} className={`${fieldClass(false)}`}>
                  <option value="">{t.form.targetLangPlaceholder}</option>
                  {t.form.languageList.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-ink-2 mb-1.5">
                  {t.form.urgency} <span className="text-error">*</span>
                </label>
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
                {errors.urgency && (
                  <p className="mt-1 text-xs text-error">{errors.urgency.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Document */}
          <div className="py-8 border-b border-rule">
            <h3 className="text-ink mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">3</span>
              {t.form.section3}
            </h3>

            {!file ? (
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted cursor-pointer hover:border-ink hover:bg-paper transition-colors">
                <Upload className="w-8 h-8 text-gray-500 mb-2" />
                <p className="text-sm font-medium text-gray-600 mb-1">{t.form.fileTitle}</p>
                <p className="text-xs text-gray-500">{t.form.fileSubtitle}</p>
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
                <div className="w-10 h-10 bg-green-100 flex items-center justify-center flex-shrink-0">
                  <FileText aria-hidden="true" className="w-5 h-5 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-100 text-gray-400 hover:text-error transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Section 4: Comment */}
          <div className="py-8">
            <h3 className="text-ink mb-5 flex items-baseline gap-3">
              <span aria-hidden="true" className="font-display text-gold">4</span>
              {t.form.section4}
            </h3>

            <textarea
              {...register("comment")}
              rows={3}
              placeholder={t.form.commentPlaceholder}
              className="field resize-none"
            />

            {serverError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{serverError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn mt-6 w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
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
