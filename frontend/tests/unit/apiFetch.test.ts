import {afterEach,expect,it,vi} from "vitest";
import {apiFetch} from "../../src/apiFetch";
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals()});
it("recovers a read during startup, without replaying writes or auth failures",async()=>{
  vi.useFakeTimers();
  const mock=vi.fn().mockResolvedValueOnce(new Response(null,{status:502}))
    .mockRejectedValueOnce(new TypeError("network")).mockResolvedValueOnce(new Response("ok"))
    .mockResolvedValueOnce(new Response(null,{status:503})).mockResolvedValueOnce(new Response(null,{status:401}));
  vi.stubGlobal("fetch",mock);
  const pending=apiFetch("/content",{});
  await vi.runAllTimersAsync();
  expect((await pending).status).toBe(200);
  expect((await apiFetch("/subscriptions",{method:"POST"})).status).toBe(503);
  expect((await apiFetch("/admin",{})).status).toBe(401);
  expect(mock).toHaveBeenCalledTimes(5);
});
