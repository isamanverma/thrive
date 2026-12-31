"use client";

const ACCESSIBILITY_SCRIPT = `(function(){try{var raw=localStorage.getItem("thrive_accessibility");if(!raw)return;var p=JSON.parse(raw);var r=document.documentElement;if(p&&(p.textSize==="large"||p.textSize==="xlarge"))r.setAttribute("data-text-size",p.textSize);if(p&&p.highContrast===true)r.setAttribute("data-contrast","high");if(p&&p.reduceMotion===true)r.setAttribute("data-reduce-motion","true");if(p&&p.underlineLinks===true)r.setAttribute("data-underline-links","true");if(p&&p.strongFocus===true)r.setAttribute("data-strong-focus","true")}catch(e){}})();`;

/** Applies cached accessibility preferences before hydration to avoid a flash. */
export function AccessibilityScript() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: ACCESSIBILITY_SCRIPT }}
    />
  );
}
