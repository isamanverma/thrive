export const MIU_BAR_EXPAND_MS = 420;
export const MIU_PANEL_EXPAND_MS = 260;
export const MIU_PANEL_MINIMIZE_MS = 320;

/** Widths for the pill -> search island -> panel expansion (px). */
export function computeMiuSurfaceWidths(
  viewportWidth: number,
  pillWidth: number,
): { startWidth: number; targetWidth: number } {
  const targetWidth =
    viewportWidth < 768
      ? Math.max(240, viewportWidth - 16)
      : Math.min(720, viewportWidth - 32);
  return {
    startWidth: Math.round(pillWidth > 0 ? pillWidth : 108),
    targetWidth: Math.round(targetWidth),
  };
}
