"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export function ExtensionInterferenceBanner() {
  const [detected, setDetected] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkForExtensionChanges = () => {
      const root = document.documentElement;
      return (
        root.hasAttribute("webcrx") ||
        root.hasAttribute("webcrx-bridged") ||
        document.querySelector("[fdprocessedid]") !== null
      );
    };

    const check = () => {
      if (checkForExtensionChanges()) setDetected(true);
    };

    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["webcrx", "webcrx-bridged", "fdprocessedid"],
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  if (!detected || dismissed) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Browser extension compatibility notice"
      className="extension-notice"
    >
      <div className="extension-notice__inner">
        <AlertTriangle className="extension-notice__icon" aria-hidden="true" />
        <div className="extension-notice__copy">
          <p className="extension-notice__title">A browser extension may be changing this page</p>
          <p>
            If buttons, sign-in, or forms fail, temporarily turn off extensions that change pages, such as autofill tools,
            password managers, translators, or content blockers, then refresh the page.
          </p>
          <p className="extension-notice__steps">
            In Chrome, open <strong>Chrome menu &gt; Extensions &gt; Manage extensions</strong>. Turn extensions off one at a time
            to identify which one is interfering. This site can detect page changes, but cannot identify the extension itself.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss browser extension notice"
          className="extension-notice__dismiss"
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}



