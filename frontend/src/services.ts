import { mockStore } from "./data";
import type { ContentItem, NewsItem, StoryItem, TeamMember } from "./types";

const pause = (ms = 140) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

export const mockServices = {
  async listContent(): Promise<ContentItem[]> {
    await pause();
    return [...mockStore.content];
  },
  async getContent(id: string): Promise<ContentItem | undefined> {
    await pause();
    return mockStore.content.find((item) => item.id === id);
  },
  async listTeam(): Promise<TeamMember[]> {
    await pause();
    return [...mockStore.team];
  },
  async listNews(): Promise<NewsItem[]> {
    await pause();
    return [...mockStore.news];
  },
  async listStories(): Promise<StoryItem[]> {
    await pause();
    return [...mockStore.stories];
  },
  async subscribe(email: string): Promise<void> {
    await pause(220);
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      throw new Error("Enter a valid email address.");
    }
    if (!mockStore.subscribers.some((subscriber) => subscriber.email === normalized)) {
      mockStore.subscribers.push({
        email: normalized,
        consentAt: new Date().toISOString(),
        status: "subscribed",
      });
    }
  },
  async submitFeedback(rating: 1 | 2 | 3 | 4 | 5, comment?: string): Promise<void> {
    await pause(220);
    mockStore.feedback.push({
      id: crypto.randomUUID(),
      rating,
      comment: comment?.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
  },
  async submitInquiry(kind: "contact" | "support", message: string): Promise<void> {
    await pause(220);
    mockStore.inquiries.push({
      id: crypto.randomUUID(),
      kind,
      message,
      createdAt: new Date().toISOString(),
      status: "new",
    });
  },
  async adminSummary() {
    await pause();
    return {
      content: mockStore.content.length,
      team: mockStore.team.length,
      subscribers: mockStore.subscribers.length,
      feedback: mockStore.feedback.length,
    };
  },
};
