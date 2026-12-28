// Azure may close connections or respond without CORS headers while starting.
// Retry safe reads only, sharing the caller's deadline across all attempts.
export async function apiFetch(url:string, init:RequestInit):Promise<Response> {
  if ((init.method ?? "GET").toUpperCase() !== "GET") return fetch(url,init);
  const delays=[1200,3500,7500];
  for(let attempt=0; ;attempt++){
    try {
      const response=await fetch(url,init);
      if(attempt===delays.length || ![502,503,504].includes(response.status) || response.headers.has("Retry-After")) return response;
      await response.body?.cancel();
    } catch(error) {
      if(attempt===delays.length || init.signal?.aborted || !(error instanceof TypeError)) throw error;
    }
    await new Promise(resolve=>setTimeout(resolve,delays[attempt]+Math.random()*500));
    init.signal?.throwIfAborted();
  }
}
