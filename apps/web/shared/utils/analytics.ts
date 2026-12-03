declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
    }
}

/**
 * Sends a Google Analytics 4 custom event when gtag is loaded.
 */
export function trackGAEvent(eventName: string, params?: Record<string, string | number | boolean>) {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, params || {});
}
