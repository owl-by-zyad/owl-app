import { useEffect } from "react";
import type { OwlSite } from "../data/owlData";

interface SiteViewerModalProps {
  site: OwlSite | null;
  onClose: () => void;
}

export function SiteViewerModal({ site, onClose }: SiteViewerModalProps) {
  useEffect(() => {
    if (!site) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [site, onClose]);

  if (!site) return null;

  const safeHref = /^https:\/\//.test(site.u) ? site.u : undefined;

  return (
    <div
      className="owl-viewer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="owl-viewer"
        role="dialog"
        aria-modal="true"
        aria-label={site.n}
      >
        <div className="vbar">
          <strong>{site.n}</strong>
          {safeHref && (
            <a href={safeHref} target="_blank" rel="noopener noreferrer">
              فتح في المتصفح ↗
            </a>
          )}
          <button type="button" onClick={onClose}>
            إغلاق ✕
          </button>
        </div>
        <p>
          لو الصفحة فضلت فاضية أو ظهر خطأ، يبقى الموقع ده مانع العرض جوه مواقع
          تانية. افتحه من «فتح في المتصفح».
        </p>
        {safeHref && (
          <iframe
            src={safeHref}
            title="عرض الموقع"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-modals"
          />
        )}
      </div>
    </div>
  );
}
