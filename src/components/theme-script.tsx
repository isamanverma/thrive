"use client";

const THEME_SCRIPT = `(function(){try{var a=localStorage.getItem("theme");if(a){document.documentElement.classList.add(a)}else if(window.matchMedia("(prefers-color-scheme:dark)").matches){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export function ThemeScript() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}
