import { request } from "./http";
import { reportEvent } from "../analytics";
export const engagement = {
  async subscribe(
    email: string,
    consent = true,
    demographics?: {
      ageRange?: string;
      studyStatus?: string;
      discoverySource?: string;
    },
  ): Promise<void> {
    await request("/subscriptions", {
      method: "POST",
      body: JSON.stringify({ email, consent, ...demographics }),
    });
    reportEvent("newsletter_signup");
  },
  async unsubscribe(email: string): Promise<void> {
    await request("/subscriptions/unsubscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  async submitFeedback(
    rating: 1 | 2 | 3 | 4 | 5,
    comment?: string,
    name?: string,
  ): Promise<void> {
    await request("/feedback", {
      method: "POST",
      body: JSON.stringify({ rating, comment, name }),
    });
  },
  async submitInquiry(
    kind: "contact" | "support",
    message: string,
    name = "Website visitor",
    email = "forasak.eg@gmail.com",
    subject?: string,
  ): Promise<void> {
    await request("/inquiries", {
      method: "POST",
      body: JSON.stringify({ kind, message, name, email, subject }),
    });
    reportEvent(kind === "support" ? "support_sent" : "contact_sent");
  },
};
