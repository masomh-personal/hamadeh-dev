export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "hamadeh-theme";
const THEME_CHANGE_EVENT = "hamadeh-theme-change";

const THEME_COLOR_BY_MODE: Record<ThemeMode, string> = {
    dark: "#1f2024",
    light: "#ffffff",
};

/**
 * Inline script executed in `<head>` before stylesheets paint so saved light
 * preferences never flash dark on reload. Defaults to `"dark"`.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var m=t==="light"?"light":"dark";var r=document.documentElement;if(m==="light"){r.dataset.theme="light";}else{delete r.dataset.theme;}r.style.colorScheme=m;}catch(e){}})();`;

export function getResolvedTheme(): ThemeMode {
    if (typeof document === "undefined") {
        return "dark";
    }
    return document.documentElement.dataset.theme === "light"
        ? "light"
        : "dark";
}

export function setTheme(mode: ThemeMode): void {
    if (typeof document === "undefined") {
        return;
    }

    const root = document.documentElement;
    if (mode === "light") {
        root.dataset.theme = "light";
    } else {
        delete root.dataset.theme;
    }
    root.style.colorScheme = mode;

    const themeColorMeta = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]'
    );
    if (themeColorMeta) {
        themeColorMeta.content = THEME_COLOR_BY_MODE[mode];
    }

    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
        // Storage may be unavailable in private browsing or restricted iframes.
    }

    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT));
}

export function subscribeTheme(callback: () => void): () => void {
    if (typeof window === "undefined") {
        return () => {};
    }

    const handleStorage = (event: StorageEvent): void => {
        if (event.key !== THEME_STORAGE_KEY) {
            return;
        }
        const nextMode: ThemeMode =
            event.newValue === "light" ? "light" : "dark";
        const root = document.documentElement;
        if (nextMode === "light") {
            root.dataset.theme = "light";
        } else {
            delete root.dataset.theme;
        }
        root.style.colorScheme = nextMode;
        callback();
    };

    window.addEventListener(THEME_CHANGE_EVENT, callback);
    window.addEventListener("storage", handleStorage);

    return () => {
        window.removeEventListener(THEME_CHANGE_EVENT, callback);
        window.removeEventListener("storage", handleStorage);
    };
}
