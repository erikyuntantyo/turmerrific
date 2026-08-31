"use client";

import { useEffect, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = () => {
    if (!localStorage.getItem("theme")) {
      callback();
    }
  };
  darkQuery.addEventListener("change", handleChange);

  return () => {
    listeners.delete(callback);
    darkQuery.removeEventListener("change", handleChange);
  };
}

function getSnapshot(): boolean {
  const stored = localStorage.getItem("theme");
  if (stored) return stored === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useTheme() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    // Keep both classes in sync — .light guards the CSS dark-mode media-query
    // fallback (globals.css) from misfiring when OS is dark but theme is light.
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.classList.toggle("light", !isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const newIsDark = !getSnapshot();
    localStorage.setItem("theme", newIsDark ? "dark" : "light");
    emitChange();
  };

  return { isDark, toggleTheme };
}
