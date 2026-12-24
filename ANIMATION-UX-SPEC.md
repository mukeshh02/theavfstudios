# AVF Studios — Animation & UX Feel Specification

Reference document capturing how the site's motion, scroll choreography, physics, and UX feel work in `js/main.js`, `css/styles.css`, and `index.html`, so future content/design edits preserve the exact feel.

---

## 1. Core Motion Philosophy & Global Guardrails

- **Engine:** GSAP + ScrollTrigger (`js/vendor/gsap.min.js`, `js/vendor/ScrollTrigger.min.js`), wrapped in `safe()` blocks inside `js/main.js`.
- **Motion Gate (`motion`):** Active only when `hasGsap && !prefers-reduced-motion && !window.__sinAnim`. When off, `html.has-motion` is removed and content stays readable.
- **Mobile Stability (`mob = html.mob`, `< 900px`):**
  - `ScrollTrigger.config({ ignoreMobileResize: true })` + `ScrollTrigger.normalizeScroll(true)` prevents iOS Safari address-bar resize jitter and keeps pinned sections locked to the JS scroll loop.
  - `filter` (blur) animations are stubbed out on mobile (`gsap.registerPlugin({ name: 'filter', ... })`) to avoid GPU artifacts.
  - `onResizeW` ignores height-only resizes on mobile.
- **Palette & CSS Easing (`css/styles.css` `:root`):**
  - `--paper: #F5F4F1`, `--ink: #1A1A1C`, `--magma: #EA4C39`, `--ease: cubic-bezier(.22, 1, .36, 1)`.

---

## 2. Scroll Choreography (Section by Section)

### A. Intro → Approach (`#enfoque`) → About (`#sobre-mi`) → Featured Videos (`#mejores-videos`)
Handled by `initIntro()` in `js/main.js` as a single pinned master timeline (`pin: .intro__stage`, `scrub: 0.7`, `end: +=4.25 * vh` desktop / `3.75 * vh` mobile):

1. **Cover (`#inicio`, `0 → 1.5`):**
   - `cinematic-hero` elements enter on load via `avfCoverIn` (`0.85s`, `cubic-bezier(.2,.7,.2,1)`, `16px` rise, staggered `0s / 0.12s / 0.2s`).
   - Scroll drives `.intro__veil` (`veilPainter` on `<canvas>`): a Gaussian hill rises from the bottom (`p^1.6` curve) with a dual-pass `#EA4C39` / `#F2422C` magma glow edge that fades out after `p = 0.7`, while `.intro__media` scales `1 → 1.08`.
2. **Approach (`#enfoque`, `1.1 → 2.6`):**
   - `.focus__text` fades in with `y: 36 → 0` and `filter: blur(10px) → 0px` (`0.55s`, `power2.out`).
   - `splitWords` wraps words in `<span class="w">` and illuminates them sequentially (`opacity → 1`, `stagger: 0.95 / words.length`).
3. **Time-Locked Beat 1 — Thumbnail Reveal (`T1 = 2.75`, desktop only):**
   - Not scrubbed! `syncScenes(t)` triggers `thumbTl` (`1.0s`, `expo.out`) and calls `lockAt()` to freeze scroll until the animation + trackpad inertia settle (`now >= lockEnd && now - lastInput > 220`, or a fresh wheel impulse `m > 6 && (m > lastMag * 1.6 || now - lastWheelT > 160)`).
   - Thumbnail expands `width: 0 → 16:9` while `img` unblurs and settles `scale: 1.5 → 1`.
4. **Time-Locked Beat 2 — Thumbnail-to-Fullscreen Morph (`T2 = 2.95`, desktop only):**
   - `growTl` (`1.4s`, `power3.inOut`) morphs `.about__frame` from the exact live `thumbBox()` rect to `100%` viewport using **GPU-only `clip-path: inset(...)` + `translate3d(...) scale(...)`** (no layout reflow, `0.001` pre-painted opacity eliminates micro-stutter).
   - Simultaneously pushes `.focus__inner` rightward (`pushText()`), fades in `.about__pic` (`--pic-fade`), runs `aboutSettle` on the label, and staggers `.about__copy` children (`y: 34 → 0`, `0.6s`, `stagger: 0.08`).
5. **Door Split → Featured Videos (`split = T2 + 0.3 → +1.4`):**
   - Scrubbed split: `.about__half--l` and `.about__half--r` swing open (`xPercent: ±60`, `rotationY: ±6deg`, `z: -60`, `transformPerspective: 2000`, `sine.inOut`).
   - Behind the opening doors, `.best` is held fixed (`holdBest(true)` + `.best-hold` spacer) and `[data-stack]` scales `0.86 → 1` (`sine.out`).
   - `titleTl` (`settleTl` on `.best__title span`) plays once doors open.
   - **Exit Ramp (`RAMP = 320px`, `PULL = 160px`):** Smooth quadratic ease (`y = -PULL * p * p`) accelerates `.best` out of its hold so unpinning never snaps.

### B. Featured Videos Card Stack (`initStack()`)
- **Closed state:** 5 stacked cards with slight offset/rotation (`ROT` × `0.6`). On desktop hover, `fan(true)` fans rotations to `1.0` (`0.6s`, `power3.out`) and reveals `.stack__hint` (`blur(6px) → 0`).
- **Open state (`openStack()`):**
  - Scrolls/centers `.stack` under the floating island (`centerOpen()`), locks page scroll (`blockScroll()`), fans cards into a main player + 5-thumb rail (`power3.out` on open, `expo.inOut` on card swap with `pos * 0.04s` stagger).
  - `.stack__info` crossfades via blur-up/blur-down (`0.25s power2.in` out → `0.7s power2.out` in).

### C. Results: 3D WebGL Brand Ribbon & Counters (`initBrands()`)
- **WebGL Cylinder (`ring__gl`):** Logos are baked into a single horizontal canvas texture and wrapped onto a 240-segment 3D cylinder (`TILT = 7°`, `ROLL = 11°`, `CAM = 1100`), with back-face shading (`0.32 + 0.68 * depth`).
- **Scroll-coupled Inertia:** Target angle maps viewport travel (`TURNS = 1.8` turns); `requestAnimationFrame` lerps `rot += (target - rot) * 0.12` while visible, stopping cleanly when scroll stops.
- **Menu Jump Flourish (`arrive['marcas']`):** `-170° → 0°` settle over `2.4s` (`power2.out`).
- **Counters (`.stat__num`):** Ease-out quartic (`1 - (1 - p)^4`) over `1600ms` when 60% visible; resets to `0` when scrolled off-screen.

### D. Services (`initServices()`)
- Pinned stage (`scrub: 0.65`, `end: += distance * (cards.length + 0.8)`).
- `.services__title` drifts up/fades (`y: -24`, `autoAlpha: 0`), then `.svc-card` elements glide vertically through center (`+distance → 0 → -distance`, `linear`).

### E. Process (`initProcess()`)
- **Desktop (`>= 900px`):** Pinned `2.0 * vh` (`scrub: 0.5`). Includes a `LEAD = 0.15` pause, `ARR = 420` (`power1.out`) arrival deceleration, `EXIT = 480` (`power1.in`) early exit, and progressive `.rail__fill` (`scaleX: 0 → 1`) + `.rail__dot` (`--p`) + `.step` reveals (`stagger` across `n` steps).
- **Mobile (`< 900px`):** Unpinned vertical rail (`scaleY: 0 → 1`).

### F. Behind the Scenes / Fees (`initFeesIntro()`, `initFolder()`, `initFeesExit()`, `bts-section`)
- Note: Currently `#tarifas` in `index.html` uses `.bts-section` (a clean 2-column static/revealed layout) rather than `.fees__intro` / `.folder`, while `js/main.js` retains `initFeesIntro()`, `initFolder()`, and `initFeesExit()` safely guarded if those elements are re-enabled.

### G. Footer Reveal (`initPageEnd()`)
- `.has-reveal` keeps `.footer` fixed at the bottom; `.faq` / final light section passes over it like a curtain, and `.footer.is-near` activates when `.faq` approaches (`start: 'bottom 300%'`).

---

## 3. Micro-Interactions & Navigation Feel

- **Title Settle (`settleTl` / `settleOnView`):**
  - Wraps each line in `.settle` overflow mask + `.settle__in`.
  - Enters from `yPercent: 120, skewY: 4` → `0, 0` (`0.9s`, `power4.out`, `0.09s` stagger).
- **Letter-by-Letter Rollover (`initRoll()`):**
  - Applied to `.island__now`, `.cta-btn`, `.fee__go`, `.form-send`, `.soc`.
  - Splits text into dual-stacked character cells (`.roll__c > .roll__s`).
  - Animates from **center outward** (`0.03s` per step from center) using custom overshoot curve `ROLL_EASE` (peaks at `1.0673`, `0.7s`).
  - Lower copy flashes `#EA4C39` → `#F3A398` → clear over `300ms` (except on buttons whose background turns magma on hover).
- **Arrow Swap (`arrowSwap()`):**
  - Dual arrows `.cta-btn__a1` / `.cta-btn__a2`: outgoing exits `xPercent: 170 * dir` (`0.45s`, `power3.inOut`), incoming enters `-170 * dir → 0` (`0.45s`, `power3.out`, `0.08s` delay).
- **Floating Island Header & Menu (`updateHeader()`, `setIsland()`, `hoverPop()`):**
  - Auto-switches `.hdr.is-light` based on `[data-theme]` under `y = 38px`, and updates current section (`introPhase` for `#inicio` sub-phases).
  - Hovering `.island` or `.cta-btn` scales it to `HOVER_UP = 1.07` (`0.55s`, `back.out(3)`) while `nudge()` shifts the sibling button by the exact half-growth delta so the gap stays constant.
  - Opening `.island` morphs width/height with `back.out(1.6)` (`0.75s` desktop) and staggers menu items (`0.025s`).
- **Menu Jump Curtain (`cover()`):**
  - Expands a rounded `clip-path` pill from `.island__bar` to fullscreen in the target section's background color, jumps scroll with `introInstant = true` (bypassing scrub/lock animations), runs `afterJump` + `arrive[id]` callbacks, then reveals cleanly.

---

## 4. Invariants to Protect When Editing

1. **Never remove `.intro__stage`, `.intro__hero`, `.intro__veil canvas`, `.focus`, `.focus__text`, `.focus__thumb`, `.about`, `.about__frame`, `.about__half--l/r`, `.about__copy`** — `initIntro()` depends on all of them for the pinned hero → approach → door-split sequence.
2. **Keep `.best` immediately after `.intro` with `data-stack`, `.stack__card`, `.stack__info`, `.stack__close`, `.stack__hint`** — `holdBest()` and `initStack()` couple `.intro` unpinning with `.best`.
3. **Keep `data-theme="dark|light"` and `data-name` on `main > section`** — header contrast and floating island active state depend on them.
4. **Keep `.cinematic-hero` media/decor z-index layers** (`media: -2`, `decor: 0`, `row: 1`, `veil: 5`) so the magma scroll veil always rises *over* the hero image and text.
5. **Preserve `.label`, `.cta-btn`, `.soc` markup** so `initTitles()`, `initRoll()`, and `arrowSwap()` attach without breaking selectors.
