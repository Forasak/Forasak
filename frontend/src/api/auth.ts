import { request } from "./http";
export const auth = {
  async login(email: string, password: string): Promise<void> {
    await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async me(): Promise<void> {
    await request("/auth/me");
  },
  async logout(): Promise<void> {
    await request<void>("/auth/logout", {
      method: "POST",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async csrf(): Promise<string> {
    return (await request<{ token: string }>("/auth/csrf")).token;
  },
};
