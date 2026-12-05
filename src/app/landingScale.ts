export function getLandingScale(viewportWidth: number, designWidth: number, isMobile: boolean) {
  if (isMobile) {
    return viewportWidth / designWidth;
  }

  return Math.min(1, (viewportWidth - 48) / designWidth);
}
