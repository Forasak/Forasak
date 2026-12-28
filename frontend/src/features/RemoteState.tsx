import { useEffect, useState } from "react";
import type { Lang } from "../types";

// Ignore late results when the visitor changes resource or filter mid-request.
export function useResource<T>(read: (key: string) => Promise<T>, key = "", initial?: Promise<T | undefined>) {
    const [attempt, retry] = useState(0);
    const [result, setResult] = useState<{
        read: typeof read;
        key: string;
        attempt: number;
        value?: T;
        failed: boolean;
    }>();
    useEffect(() => {
        let current = true;
        const request = { read, key, attempt };
        let settled=false;
        if (!attempt && initial) void initial.then(value=>{
            if(current && !settled && value!==undefined) setResult({...request,value,failed:false});
        });
        void read(key)
            .then((value) => {
                settled=true;
                if (current) setResult({ ...request, value, failed: false });
            })
            .catch(() => {
                settled=true;
                if (current) setResult(previous=>previous?.read===read && previous.key===key && previous.value!==undefined ? {...request,value:previous.value,failed:true} : {...request,failed:true});
            });
        return () => {
            current = false;
        };
    }, [read, key, attempt, initial]);
    const latest =
        result?.read === read &&
        result.key === key &&
        result.attempt === attempt
            ? result
            : undefined;
    return {
        value: latest?.value,
        loading: !latest,
        failed: !!latest?.failed,
        retry: () => retry((n) => n + 1),
    };
}

export function RemoteState({
    lang,
    request,
    empty = false,
}: {
    lang: Lang;
    request: { loading: boolean; failed: boolean; retry: () => void };
    empty?: boolean;
}) {
    const ar = lang === "ar";
    if (!request.loading && !request.failed && !empty) return null;
    return (
        <div className="load-state" role="status" aria-busy={request.loading}>
            {request.loading ? (
                ar ? (
                    "جارٍ التحميل…"
                ) : (
                    "Loading…"
                )
            ) : request.failed ? (
                <>
                    <p>
                        {ar
                            ? "تعذّر تحميل البيانات. تحقق من الاتصال وحاول مرة أخرى."
                            : "Unable to load data. Check your connection and try again."}
                    </p>
                    <button type="button" onClick={request.retry}>
                        {ar ? "إعادة المحاولة" : "Retry"}
                    </button>
                </>
            ) : ar ? (
                "لا توجد عناصر منشورة هنا بعد."
            ) : (
                "Nothing has been published here yet."
            )}
        </div>
    );
}
