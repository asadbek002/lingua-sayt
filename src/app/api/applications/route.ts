import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { applicationSchema, applicationDefaults } from "@/lib/validations/applicationSchema";
import { findServiceOption } from "@/data/serviceOptions";
import { sendAllNotifications } from "@/lib/services/notificationService";
import { storeUploadedFile } from "@/lib/utils/uploadedFile";
import { checkRateLimit } from "@/lib/utils/rateLimit";
import { sanitizeFormData } from "@/lib/utils/sanitize";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
  const rateCheck = checkRateLimit(ip);

  if (!rateCheck.allowed) {
    return NextResponse.json(
      { success: false, message: "Слишком много запросов. Попробуйте позже." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();

    const text = (key: string) => {
      const v = formData.get(key);
      return typeof v === "string" && v.trim() !== "" ? v : undefined;
    };
    const rawData = {
      fullName: text("fullName"),
      phone: (formData.get("phone") as string) ?? "",
      city: text("city"),
      preferredMessenger: text("preferredMessenger"),
      messengerContact: text("messengerContact"),
      serviceType: (formData.get("serviceType") as string) ?? "",
      sourceLanguage: text("sourceLanguage"),
      targetLanguage: text("targetLanguage"),
      urgency: text("urgency"),
      comment: text("comment"),
    };

    const validation = applicationSchema.safeParse(rawData);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Ошибка валидации", errors: validation.error.flatten() },
        { status: 400 }
      );
    }

    const sanitizedData = sanitizeFormData(validation.data);

    const stored = await storeUploadedFile(formData);
    if (stored && "error" in stored) {
      return NextResponse.json({ success: false, message: stored.error }, { status: 400 });
    }

    // The form sends a service option id; the stored value is its readable name (same as /buyurtma orders)
    const service = findServiceOption(sanitizedData.serviceType)!;

    const application = await prisma.application.create({
      data: {
        fullName: sanitizedData.fullName || applicationDefaults.fullName,
        phone: sanitizedData.phone,
        city: sanitizedData.city || applicationDefaults.city,
        preferredMessenger: sanitizedData.preferredMessenger || applicationDefaults.preferredMessenger,
        messengerContact: sanitizedData.messengerContact || null,
        serviceType: service.stored,
        sourceLanguage: sanitizedData.sourceLanguage || null,
        targetLanguage: sanitizedData.targetLanguage || null,
        urgency: sanitizedData.urgency || applicationDefaults.urgency,
        comment: sanitizedData.comment || null,
        fileUrl: stored?.fileUrl ?? null,
        fileName: stored?.fileName ?? null,
        fileType: stored?.fileType ?? null,
        fileSize: stored?.fileSize ?? null,
        source: "WEBSITE",
      },
    });

    // after() keeps the work alive on serverless runtimes after the response is sent
    after(() =>
      sendAllNotifications(application, stored?.buffer).catch((err) => {
        console.error("[API/applications] Notification error:", err);
      })
    );

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully",
      applicationId: application.id,
      serviceType: application.serviceType,
    });
  } catch (err) {
    console.error("[API/applications] Error:", err);
    return NextResponse.json(
      { success: false, message: "Произошла ошибка. Попробуйте ещё раз." },
      { status: 500 }
    );
  }
}
