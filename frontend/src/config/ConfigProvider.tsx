import {apiFetch} from "../apiFetch";
import {lastVisit,published,rememberConfig} from "../published";
import { apiOrigin, preview } from "../hosting";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import {
    defaultSiteConfiguration,
    mergeSiteConfiguration,
    type SiteConfiguration,
} from "./siteConfig";

interface ConfigurationContextValue {
    config: SiteConfiguration;
    refresh: () => Promise<void>;
    publish: (config: SiteConfiguration) => Promise<SiteConfiguration>;
    saveDraft: (config: SiteConfiguration) => Promise<SiteConfiguration>;
    apiAvailable: boolean | null;
    lastSyncedAt: string | null;
}

const ConfigurationContext = createContext<ConfigurationContextValue | null>(
    null,
);
const apiBase = apiOrigin;

async function fetchPublished(etag?: string) {
    const headers = etag ? { "If-None-Match": etag } : undefined;
    if (preview) return { unchanged: false as const, etag: null, value: defaultSiteConfiguration };
    const response = await apiFetch(`${apiBase}/api/v1/site-config`, {
        headers,
        cache: "no-cache", signal: AbortSignal.timeout(90000),
    });
    if (response.status === 304) return { unchanged: true as const };
    if (!response.ok)
        throw new Error(`Configuration request failed: ${response.status}`);
    return {
        unchanged: false as const,
        etag: response.headers.get("ETag"),
        value: (await response.json()) as SiteConfiguration,
    };
}

async function writeConfiguration(
    path: "draft" | "publish",
    config: SiteConfiguration,
) {
    const csrfResponse = await fetch(`${apiBase}/api/v1/auth/csrf`, { credentials: "include",signal:AbortSignal.timeout(12000) });
    const csrf = (await csrfResponse.json()) as { token: string };
    const response = await fetch(
        `${apiBase}/api/v1/admin/site-config/${path}`,
        {
            method: "POST", signal: AbortSignal.timeout(30000),
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": csrf.token,
            },
            body: JSON.stringify(config),
        },
    );
    if (!response.ok)
        throw new Error(`Configuration ${path} failed: ${response.status}`);
    return mergeSiteConfiguration((await response.json()) as SiteConfiguration);
}

export function ConfigProvider({ children }: { children: ReactNode }) {
    const [config, setConfig] = useState(()=>mergeSiteConfiguration(lastVisit?.config ?? defaultSiteConfiguration));
    const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
    const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
    const etag = useRef<string | undefined>(undefined);

    const synced=useRef(false);
    const loading=useRef(false);
    const refresh = useCallback(async () => {
        if (loading.current) return;
        loading.current=true;
        try {
            const result = await fetchPublished(etag.current);
            synced.current=true;
            setApiAvailable(true);
            if (!result.unchanged) {
                etag.current = result.etag ?? undefined;
                rememberConfig(result.value);
                setConfig(mergeSiteConfiguration(result.value));
                setLastSyncedAt(new Date().toISOString());
            }
        } catch {
            setApiAvailable(false);
        } finally { loading.current=false; }
    }, []);

    useEffect(() => {
        let mounted=true;
        void published.then(snapshot=>{
            if(mounted && !synced.current && snapshot?.config && (!lastVisit?.config || snapshot.config.revision>lastVisit.config.revision))
                setConfig(mergeSiteConfiguration(snapshot.config));
        });
        void refresh();
        const onFocus = () => void refresh();
        window.addEventListener("focus", onFocus);
        const timer = window.setInterval(() => { if (!preview && !document.hidden) void refresh(); }, 30000);
        return () => {
            mounted=false;
            window.removeEventListener("focus", onFocus);
            window.clearInterval(timer);
        };
    }, [refresh]);

    useEffect(() => {
        const root = document.documentElement;
        const values: Record<string, string> = {
            "--brand-turquoise": config.theme.primary,
            "--brand-deep": config.theme.deep,
            "--brand-navy": config.theme.navy,
            "--brand-yellow": config.theme.accent,
            "--brand-coral": config.theme.coral,
            "--surface-page": config.theme.page,
            "--surface-mint": config.theme.surface,
            "--ink-muted": config.theme.muted,
            "--border-color": config.theme.border,
            "--layout-max-width": config.layout.maxWidth,
            "--radius-card": config.layout.radiusCard,
            "--radius-control": config.layout.radiusControl,
            "--motion-duration": `${config.motion.revealDurationMs}ms`,
        };
        for (const [name, value] of Object.entries(values))
            root.style.setProperty(name, value);
        root.style.setProperty(
            "--font-arabic",
            `'${config.typography.arabic}', 'Noto Sans Arabic', sans-serif`,
        );
        root.style.setProperty(
            "--font-arabic-display",
            `'${config.typography.arabicDisplay}', var(--font-arabic)`,
        );
        root.style.setProperty(
            "--font-english",
            `'${config.typography.english}', 'Inter', sans-serif`,
        );
        root.style.setProperty(
            "--font-mono",
            `'${config.typography.mono}', monospace`,
        );
        root.dataset.motionPreset = config.motion.enabled
            ? config.motion.preset
            : "off";
    }, [config]);

    const value = useMemo<ConfigurationContextValue>(
        () => ({
            config,
            refresh,
            apiAvailable,
            lastSyncedAt,
            saveDraft: async (next) => {
                const saved = await writeConfiguration("draft", next);
                return saved;
            },
            publish: async (next) => {
                const published = await writeConfiguration("publish", next);
                setConfig(published);
                return published;
            },
        }),
        [apiAvailable, config, lastSyncedAt, refresh],
    );

    return (
        <ConfigurationContext.Provider value={value}>
            {children}
        </ConfigurationContext.Provider>
    );
}

export function useSiteConfig() {
    const value = useContext(ConfigurationContext);
    if (!value)
        throw new Error("useSiteConfig must be used inside ConfigProvider");
    return value;
}
