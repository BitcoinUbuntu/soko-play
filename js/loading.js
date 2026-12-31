// The picture shown while the files arrive. PoWBoT is as far along his road as the files are; the name over his head is
// painted that far too. The last stretch is the market being built. It runs before every other script, needs none of them, and takes itself away when the title is up.
(() => {
  const box = document.getElementById("loading"), scripts = [...document.scripts];
  const HEAVY = "js/world-models.js", here = new Set(), want = new Set(scripts.map(s => s.src));
  let far = 0, over = false;
  const go = to => { if (to > far) { far = to; box.style.setProperty("--far", far.toFixed(3)); } };
  // The models are three quarters of all there is to fetch, in one file: until they are here he slows down, but never stops.
  const tick = () => {
    if (over) return;
    const heavy = [...here].some(u => u.endsWith(HEAVY)), light = (here.size - heavy) / Math.max(1, want.size - 1);
    const least = .05 + .3 * light + (heavy ? .5 : 0), most = least + (heavy ? .1 : .42);
    go(Math.max(least, far + (most - far) * .022));
  };
  const seen = list => { for (const e of list) if (want.has(e.name)) here.add(e.name); tick(); };
  try { new PerformanceObserver(l => seen(l.getEntries())).observe({ type: "resource", buffered: true }); } catch { /* he still rolls, by the clock */ }
  const clock = setInterval(tick, 400);
  const end = () => { over = true; clearInterval(clock); };
  const stuck = () => {
    if (over) return;
    end(); box.classList.add("stuck");
    const again = document.createElement("button");
    again.className = "btn"; again.textContent = "Try again"; again.onclick = () => location.reload();
    box.querySelector(".load-words").textContent = "Part of the market didn’t arrive.";
    box.querySelector(".load-more").replaceWith(again);
  };
  for (const s of scripts) s.addEventListener("error", stuck);
  // Every script has run by now, so the title (or a message about what went wrong) stands behind this picture.
  addEventListener("DOMContentLoaded", () => {
    if (over) return;
    end(); box.classList.add("last"); go(1); // quickly now: the last of the paint, then the title takes the name over
    setTimeout(() => { box.classList.add("done"); setTimeout(() => box.remove(), 470); }, 560);
  });
})();
