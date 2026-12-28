/**
 * The site's opening: on every full page load the preloader covers the page
 * (html[data-psq-loading], set before first paint by `revealBootScript`), and
 * hero intros wait for it to hand over. Client-side navigations never show it.
 */
export const LOADING_ATTR = "data-psq-loading";
/** Fired on window when the preloader hands the page over. */
export const REVEAL_EVENT = "psq:revealed";

/** Set instead on every other page: the opening is not shown there at all. */
export const QUIET_ATTR = "data-psq-quiet";

/**
 * Runs before first paint, right after the theme. The opening plays only on a
 * homepage (/ and /na): a visitor who lands on any other page sees it at once.
 * There it marks the page as loading, starts the load at the top (the opening
 * is the hero), and lets the page go by itself if the preloader never
 * hydrates, so nothing can stay covered.
 */
export const revealBootScript = `(function(){var d=document.documentElement;if(!/^\\/(na\\/?)?$/.test(location.pathname)){d.setAttribute("${QUIET_ATTR}","");return}d.setAttribute("${LOADING_ATTR}","");try{if(!location.hash){history.scrollRestoration="manual";scrollTo(0,0)}}catch(e){}setTimeout(function(){if(d.hasAttribute("${LOADING_ATTR}")){d.removeAttribute("${LOADING_ATTR}");dispatchEvent(new Event("${REVEAL_EVENT}"))}},9000)})()`;

function isRevealed() {
  return typeof document === "undefined" || !document.documentElement.hasAttribute(LOADING_ATTR);
}

/**
 * Calls `cb` once the page is handed over: at once if it already is (a
 * client-side navigation), else when the preloader lets go. Returns a cleanup.
 */
export function onRevealed(cb: () => void): () => void {
  if (isRevealed()) {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener(REVEAL_EVENT, h, { once: true });
  return () => window.removeEventListener(REVEAL_EVENT, h);
}
