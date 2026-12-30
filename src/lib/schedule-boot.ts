export const ALL_DAYS_HASH = "#svi-dani";
export const ZOOM_KEY = "bt-schedule-zoom";
/** The sizes of the table of all days, in percent. */
export const ZOOMS = [20, 25, 30, 40, 50, 67, 80, 100, 125, 150];

/**
 * The server sees neither the saved zoom nor the # of an old address, where the view used to be named.
 * This runs while the page is being read, before the first paint: the table starts at the saved zoom,
 * and a view named after a # stays hidden until it is drawn. A reload then shows one state, not two.
 */
export const SCHEDULE_BOOT = `(function(){var d=document.documentElement;` +
  `if(location.hash.length>1&&location.hash!==${JSON.stringify(ALL_DAYS_HASH)}&&!/[?&]view=/.test(location.search)){d.setAttribute("data-schedule-hash","");setTimeout(function(){d.removeAttribute("data-schedule-hash")},4000)}` +
  `try{var z=+localStorage.getItem(${JSON.stringify(ZOOM_KEY)});if(${JSON.stringify(ZOOMS)}.indexOf(z)>=0)d.style.setProperty("--schedule-zoom",z)}catch(e){}})()`;
