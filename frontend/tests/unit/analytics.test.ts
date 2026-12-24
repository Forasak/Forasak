import {expect, test} from "vitest";
import {publicPath, reportPage, reportEvent, saveConsent} from "../../src/analytics";

test("page categories exclude admin, private paths and record slugs",()=>{
  expect(publicPath("/admin/settings")).toBeNull();
  expect(publicPath("/api/v1/leave/token")).toBeNull();
  expect(publicPath("/team/private-slug")).toBe("/team/detail");
});

test("analytics requires consent and a measurement ID, deduplicates views and strips personal data",()=>{
  const win = window as Window & {dataLayer?: IArguments[]};
  saveConsent("rejected");
  reportPage("G-TEST123","/","ar","");
  expect(win.dataLayer).toBeUndefined();
  saveConsent("accepted");
  reportPage("invalid","/","ar","");
  expect(win.dataLayer).toBeUndefined();
  reportPage("G-TEST123","/team/private-slug","ar","");
  reportPage("G-TEST123","/team/private-slug","ar","");
  reportPage("G-TEST123","/about","en","");
  reportEvent("join_community");
  const events=win.dataLayer?.filter(entry=>entry[0]==="event").map(entry=>entry[1]);
  expect(events).toEqual(["page_view","page_view","join_community"]);
  expect(JSON.stringify(win.dataLayer)).not.toContain("private-slug");
});
