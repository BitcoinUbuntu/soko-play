// The picture shown while the files arrive. PoWBoT is as far along his road as the files are; the name over his head is
// painted that far too. The last stretch is the market being built. It runs before every other script, needs none of them, and takes itself away when the title is up.
(() => {
  const box = document.getElementById("loading"), scripts = [...document.scripts];
  const HEAVY = "js/world-models.js", here = new Set(), want = new Set(scripts.map(s => s.src));
  // A file can get lost on the way. The first time the page waits for the rest, which then stays at hand, and fetches the lost one again by itself; only the second time does it say so.
  const AGAIN = "soko-again", note = (...v) => { try { const s = sessionStorage; if (!v.length) return s.getItem(AGAIN); if (v[0] === null) s.removeItem(AGAIN); else s.setItem(AGAIN, v[0]); return s.getItem(AGAIN); } catch { return null; } };
  const before = note();
  let far = 0, over = false, lost = false;
  const go = to => { if (to > far) { far = to; box.style.setProperty("--far", far.toFixed(3)); } };
  // The models are three quarters of all there is to fetch, in one file: until they are here he slows down, but never stops.
  const tick = () => {
    if (over) return;
    const heavy = [...here].some(u => u.endsWith(HEAVY)), light = (here.size - heavy) / Math.max(1, want.size - 1);
    const least = .05 + .3 * light + (heavy ? .5 : 0), most = least + (heavy ? .1 : .42);
    go(Math.max(least, far + (most - far) * .022));
  };
  const seen = list => { for (const e of list) if (want.has(e.name)) here.add(e.name); tick(); if (lost && here.size >= want.size) again(); };
  try { new PerformanceObserver(l => seen(l.getEntries())).observe({ type: "resource", buffered: true }); } catch { /* he still rolls, by the clock */ }
  go(Number(before) || 0); // on the second try he goes on from where he was
  const clock = setInterval(tick, 400);
  const end = () => { over = true; clearInterval(clock); };
  const again = () => { if (!over) { note(far.toFixed(3)); end(); location.reload(); } };
  const stuck = () => {
    if (over || lost) return;
    if (before === null && note("0") !== null) { lost = true; seen([]); return; } // no note kept: no second try, or it would go round for ever
    end(); box.classList.add("stuck");
    const button = document.createElement("button");
    button.className = "btn"; button.textContent = "Try again"; button.onclick = () => location.reload();
    box.querySelector(".load-words").textContent = "Part of the market didn’t arrive.";
    box.querySelector(".load-more").replaceWith(button);
  };
  for (const s of scripts) s.addEventListener("error", stuck);
  // Every script has run by now, so the title (or a message about what went wrong) stands behind this picture.
  addEventListener("DOMContentLoaded", () => {
    if (lost) return again();
    if (over) return;
    note(null); end(); box.classList.add("last"); go(1); // quickly now: the last of the paint, then the title takes the name over
    setTimeout(() => { box.classList.add("done"); setTimeout(() => box.remove(), 470); }, 560);
  });
})();
