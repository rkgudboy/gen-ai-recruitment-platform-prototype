import { Types } from 'mongoose';

/**
 * Validates email format using regex
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates MongoDB ObjectId format
 */
export function isValidObjectId(id: string): boolean {
  return Types.ObjectId.isValid(id);
}

/**
 * Validates cover letter length
 */
export function isValidCoverLetterLength(coverLetter: string): boolean {
  const trimmed = coverLetter.trim();
  return trimmed.length >= 100 && trimmed.length <= 2000;
}

/**
 * Validates file size (in bytes)
 */
export function isValidFileSize(size: number, maxSizeMB: number = 10): boolean {
  const maxBytes = maxSizeMB * 1024 * 1024;
  return size > 0 && size <= maxBytes;
}

/**
 * Validates file extension
 */
export function isValidFileExtension(filename: string, allowedExtensions: string[] = ['.pdf', '.doc', '.docx', '.txt']): boolean {
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return allowedExtensions.includes(ext);
}
