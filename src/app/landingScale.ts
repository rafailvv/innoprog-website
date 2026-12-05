export function getLandingScale(viewportWidth: number, designWidth: number, isMobile: boolean) {
  const horizontalGutters = isMobile ? 24 : 48;
  return Math.min(1, (viewportWidth - horizontalGutters) / designWidth);
}
