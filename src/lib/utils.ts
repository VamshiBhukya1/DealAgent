import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Intercepts merchant search redirects and handles clipboards + sandboxed fallback modal
export function triggerMerchantRedirect(url: string, store: string, queryName: string) {
  // Try copying to user's clipboard automatically
  try {
    navigator.clipboard.writeText(url);
  } catch (err) {
    console.warn("Clipboard access denied or blocked:", err);
  }

  // Dispatch global system event to present user feedback toast
  const event = new CustomEvent('external-merchant-redirect', {
    detail: { url, store, queryName }
  });
  window.dispatchEvent(event);

  // Attempt window launching
  try {
    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      console.warn("Direct popups blocked. Fallback modal handles resolution.");
    }
  } catch (e) {
    console.warn("Primary navigation blocked by sandboxed frame security policies:", e);
  }
}
