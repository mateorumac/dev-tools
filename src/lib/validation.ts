/** Check if a string is a valid URL */
export function isValidURL(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/** Check if a string is a valid email address */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Check if a string is a valid hex color */
export function isValidHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
}

/** Validate a file against size and type constraints */
export interface FileConstraints {
  maxSizeBytes?: number;
  allowedTypes?: string[];
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFile(file: File, constraints: FileConstraints): ValidationResult {
  if (constraints.maxSizeBytes && file.size > constraints.maxSizeBytes) {
    const maxMB = (constraints.maxSizeBytes / 1024 / 1024).toFixed(0);
    return { valid: false, error: `File must be smaller than ${maxMB} MB` };
  }
  if (constraints.allowedTypes && !constraints.allowedTypes.includes(file.type)) {
    return { valid: false, error: `File type "${file.type}" is not supported` };
  }
  return { valid: true };
}
