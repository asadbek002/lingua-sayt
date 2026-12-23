import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validations/applicationSchema";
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

    const rawData = {
      fullName: formData.get("fullName") as string,
      phone: formData.get("phone") as string,
      city: formData.get("city") as string,
      preferredMessenger: formData.get("preferredMessenger") as string,
      messengerContact: (formData.get("messengerContact") as string) || undefined,
      serviceType: formData.get("serviceType") as string,
      sourceLanguage: (formData.get("sourceLanguage") as string) || undefined,
      targetLanguage: (formData.get("targetLanguage") as string) || undefined,
      urgency: formData.get("urgency") as string,
      comment: (formData.get("comment") as string) || undefined,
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

    const application = await prisma.application.create({
      data: {
        ...sanitizedData,
        messengerContact: sanitizedData.messengerContact || null,
        sourceLanguage: sanitizedData.sourceLanguage || null,
        targetLanguage: sanitizedData.targetLanguage || null,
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
    });
  } catch (err) {
    console.error("[API/applications] Error:", err);
    return NextResponse.json(
      { success: false, message: "Произошла ошибка. Попробуйте ещё раз." },
      { status: 500 }
    );
  }
}
