import { MAX_METADATA_URI_LENGTH, MAX_NAME_LENGTH } from "./constants";

export function validateName(name: string): { valid: boolean; error?: string } {
  if (!name || name.length === 0)
    return { valid: false, error: "Name cannot be empty" };
  if (name.length > MAX_NAME_LENGTH)
    return { valid: false, error: `Name max ${MAX_NAME_LENGTH} characters` };
  if (name.startsWith("-") || name.endsWith("-"))
    return { valid: false, error: "Name cannot start or end with a hyphen" };
  if (!/^[a-z0-9-]+$/.test(name))
    return {
      valid: false,
      error: "Name must be lowercase alphanumeric or hyphens only",
    };
  return { valid: true };
}

export function validateMetadataUri(uri: string): {
  valid: boolean;
  error?: string;
} {
  if (!uri) return { valid: false, error: "Metadata URI required" };
  if (uri.length > MAX_METADATA_URI_LENGTH)
    return {
      valid: false,
      error: `URI max ${MAX_METADATA_URI_LENGTH} characters`,
    };
  try {
    new URL(uri);
    return { valid: true };
  } catch {
    return { valid: false, error: "Invalid URI format" };
  }
}
