import { inquiryEndpoint } from "@/config/site";

/** Limits mirror the `inquiries` table constraints. */
export const limits = { name: 120, email: 254, message: 5000 } as const;

export type Inquiry = { name: string; email: string; service: string; message: string; locale: string };
export type InquiryErrors = Partial<Record<"name" | "email" | "service" | "message", "required" | "email" | "long">>;
export type InquiryResult = "sent" | "failed" | "not_connected";

export function validateInquiry(v: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!v.name) errors.name = "required";
  else if (v.name.length > limits.name) errors.name = "long";
  if (!v.email) errors.email = "required";
  else if (v.email.length > limits.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) errors.email = "email";
  if (!v.service) errors.service = "required";
  if (!v.message) errors.message = "required";
  else if (v.message.length > limits.message) errors.message = "long";
  return errors;
}

/** Reports "sent" only when a real endpoint confirms it. */
export async function submitInquiry(inquiry: Inquiry, endpoint: string | null = inquiryEndpoint): Promise<InquiryResult> {
  if (!endpoint) return "not_connected";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(inquiry),
      signal: AbortSignal.timeout(15000),
    });
    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
