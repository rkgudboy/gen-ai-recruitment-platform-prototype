/**
 * Validates email format using regex
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates cover letter length
 */
export function isValidCoverLetterLength(coverLetter: string): {
  isValid: boolean;
  message?: string;
} {
  const trimmed = coverLetter.trim();

  if (trimmed.length === 0) {
    return { isValid: false, message: 'Cover letter cannot be empty' };
  }

  if (trimmed.length < 100) {
    return {
      isValid: false,
      message: `Cover letter is too short (${trimmed.length}/100 characters minimum)`
    };
  }

  if (trimmed.length > 2000) {
    return {
      isValid: false,
      message: `Cover letter is too long (${trimmed.length}/2000 characters maximum)`
    };
  }

  return { isValid: true };
}

/**
 * Validates file size (in bytes)
 */
export function isValidFileSize(size: number, maxSizeMB: number = 10): {
  isValid: boolean;
  message?: string;
} {
  const maxBytes = maxSizeMB * 1024 * 1024;

  if (size === 0) {
    return { isValid: false, message: 'File is empty' };
  }

  if (size > maxBytes) {
    return {
      isValid: false,
      message: `File is too large (${(size / 1024 / 1024).toFixed(2)}MB). Maximum size is ${maxSizeMB}MB`
    };
  }

  return { isValid: true };
}

/**
 * Validates file extension
 */
export function isValidFileExtension(
  filename: string,
  allowedExtensions: string[] = ['.pdf', '.doc', '.docx', '.txt']
): {
  isValid: boolean;
  message?: string;
} {
  const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));

  if (!allowedExtensions.includes(ext)) {
    return {
      isValid: false,
      message: `Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`
    };
  }

  return { isValid: true };
}
