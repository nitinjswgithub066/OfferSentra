"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CANDIDATE_SIDEBAR_STORAGE_KEY } from "@/lib/candidateNav";

interface SidebarContextValue {
  collapsed: boolean;
  hydrated: boolean;
  mobileOpen: boolean;
  toggleCollapsed: () => void;
  setCollapsedPreference: (value: boolean) => void;
  openMobile: () => void;
  closeMobile: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

interface SidebarPreferenceProviderProps {
  children: React.ReactNode;
  storageKey?: string;
}

export function SidebarPreferenceProvider({
  children,
  storageKey = CANDIDATE_SIDEBAR_STORAGE_KEY,
}: SidebarPreferenceProviderProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Isolated preference reader (can later sync with backend user preferences)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved === "true") {
        setCollapsed(true);
      } else if (saved === "false") {
        setCollapsed(false);
      }
    } catch {}
    setHydrated(true);
  }, [storageKey]);

  const setCollapsedPreference = useCallback(
    (next: boolean) => {
      setCollapsed(next);
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {}
    },
    [storageKey]
  );

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {}
      return next;
    });
  }, [storageKey]);

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (mobileOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [mobileOpen]);

  return (
    <SidebarContext.Provider
      value={{
        collapsed,
        hydrated,
        mobileOpen,
        toggleCollapsed,
        setCollapsedPreference,
        openMobile,
        closeMobile,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarPreference(): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebarPreference must be used inside SidebarPreferenceProvider");
  }
  return ctx;
}
