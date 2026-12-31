import type { CatalogueCard } from "./api/publicContracts";
import { apiOrigin, root, routePath } from "./hosting";
import type { SiteConfiguration } from "./config/siteConfig";

type Snapshot = {api:string; generated:number; config?:SiteConfiguration; catalogue?:CatalogueCard[]};
const publicSite = !!apiOrigin && !root && !routePath().startsWith("/admin");
const cacheKey = "forasak.public.v1."+apiOrigin;
const maxAge = 24*60*60*1000;
export function recent(data?:Snapshot) {
  return data?.api===apiOrigin && data.generated<=Date.now() && Date.now()-data.generated<maxAge ? data : undefined;
}
function previous():Snapshot | undefined {
  if (!publicSite) return;
  try { return recent(JSON.parse(localStorage.getItem(cacheKey) || "null")); } catch { return; }
}
export const lastVisit=previous();
export function rememberConfig(config:SiteConfiguration) {
  if(!publicSite) return;
  try { localStorage.setItem(cacheKey,JSON.stringify({api:apiOrigin,generated:Date.now(),config})); }
  catch { /* Restricted storage must not block rendering. */ }
}
async function loadSnapshot(path:string) {
  const response=await fetch(path,{credentials:"omit",signal:AbortSignal.timeout(4000)});
  if(response.ok) return recent(await response.json());
}
export const published: Promise<Snapshot|undefined> = publicSite
  ? loadSnapshot("/published.json").catch(()=>undefined)
      .then(data=>data?.catalogue && data?.config ? data : loadSnapshot("/api/published").catch(()=>data))
  : Promise.resolve(undefined);

export function rememberCatalogue(catalogue:CatalogueCard[]) {
  if(!publicSite) return;
  try { localStorage.setItem(cacheKey+".list",JSON.stringify({api:apiOrigin,generated:Date.now(),catalogue})); }
  catch { /* Browsers may disable persistent storage. */ }
}
export function cachedList(){
  if (!publicSite) return;
  try { return recent(JSON.parse(localStorage.getItem(cacheKey+".list") || "null"))?.catalogue; }
  catch { return; }
}
