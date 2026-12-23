import { storageService } from "@/lib/services/storageService";
import { validateFileType, validateFileSize, validateFileExtension, matchesMagicBytes, MAX_FILE_SIZE_MB } from "./fileValidation";

export type StoredFile = { fileUrl: string; fileName: string; fileType: string; fileSize: number; buffer: Buffer };

/** Validates and stores the form's "file" field. Returns null when no file was sent, or an error message. */
export async function storeUploadedFile(formData: FormData): Promise<StoredFile | null | { error: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return null;

  if (!validateFileType(file.type) || !validateFileExtension(file.name)) {
    return { error: "Неподдерживаемый тип файла" };
  }
  if (!validateFileSize(file.size)) {
    return { error: `Файл слишком большой. Максимум ${MAX_FILE_SIZE_MB} МБ.` };
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(buffer, file.type)) {
    return { error: "Содержимое файла не соответствует его типу" };
  }
  const { fileUrl } = await storageService.uploadFile(buffer, file.name, file.type);
  return { fileUrl, fileName: file.name, fileType: file.type, fileSize: file.size, buffer };
}
