// Render the public landing page while a sleeping origin starts. No admin or visitor data.
export async function snapshotForVisitors() {
const api = process.env.VITE_API_BASE_URL?.replace(/\/$/, "");
if (api && new URL(api).protocol === "https:") {
  const snapshot = { generated: Date.now(), api };
  await Promise.all([["config","site-config"],["catalogue","content?pageSize=50&page=1"]].map(async ([key, path]) => {
    try {
      const response = await fetch(api+"/api/v1/"+path,{signal:AbortSignal.timeout(30000),redirect:"error"});
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (key === "config" && data.schemaVersion === 1) {
        const {schemaVersion,revision,branding,theme,typography,layout,navigation,motion,home,features,seo}=data;
        snapshot.config={schemaVersion,revision,branding,theme,typography,layout,navigation,motion,home,features,seo};
      }
      if (key === "catalogue" && Array.isArray(data.items)) {
        snapshot.catalogue=data.items.map(({slug,type,title,summary,image,courseKey,durationMinutes,instructor,date})=>
          ({slug,type,title,summary,image,courseKey,durationMinutes,instructor,date}));
      }
    } catch { console.warn("Public snapshot unavailable for "+key+". Live fetch remains enabled."); }
  }));
  return snapshot;
}
}
