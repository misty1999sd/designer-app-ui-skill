# Tactile Physics & Multi-Screen Linked State Bus

A great-looking static mockup is a poster, not an App UI. Real designer-grade prototypes deliver **physical feel** and **cross-screen continuity**.

---

## 1. Interaction & Motion Baseline

### Mandatory 3-State Matrix
Every primary control and screen must implement:
1. **Default** — calm, balanced resting state.
2. **Active (Press / Drag)** — immediate tactile response with physical damping, tilt, detent, or momentum (never just a flat `opacity: 0.7` or timid `scale(0.95)`).
3. **Selected / Empty / Completed** — crisp state feedback (e.g., settled badge, paused platter status, active EQ curve).

### Easing & Timing
- **Standard UI transitions**: `cubic-bezier(0.22, 1, 0.36, 1)` (fast crisp exit, smooth restrained deceleration; no robotic linear snaps and no cartoony rubber bounce).
- **Duration discipline**: Micro-interactions `160–240ms`; sheet/state transitions `280–420ms`; physical momentum governed by `requestAnimationFrame` spring/friction loops rather than fixed CSS durations.

---

## 2. Tactile Physics Patterns

### A. Physical Hero Momentum (Example: Fintech 3D Coin)
- **Pointer tilt & specular sheen**: Track pointer/touch delta across the hero container to apply subtle 3D perspective tilt (`rotateX` / `rotateY`) and shift an overlaid masked specular light streak.
- **Drag-to-flick angular momentum**: While pressed, track angular velocity `omega`; on release, integrate `angle += omega` with exponential friction (`omega *= 0.965`) until resting.
- **Generous multi-tap gesture cycling**: Clicking/tapping cycles through distinct physical tricks rather than repeating one tiny pulse:
  1. `720°` vertical toss flip (with detached ground shadow shrinking and softening in sync)
  2. Gyroscopic coin wobble settling on a table
  3. Crisp `360°` 3D horizontal roll
- **Cross-widget physical coupling**: Scrubbing a net-worth curve beneath the coin dynamically tilts the coin proportionally to the curve slope/scrub velocity.

### B. Precision Hardware Feel (Example: Vinyl Deck & Analog EQ)
- **Circular platter scrubbing**: Convert pointer `(x, y)` relative to the disc center into `Math.atan2(dy, dx)`; delta angle scrubs playback progress forward/backward continuously while rotating the disc 1:1 with the finger.
- **Mechanical tonearm toggle**: Clicking the aluminum tonearm smoothly pivots the arm angle between parked (`0deg`) and groove-engaged (`22deg`), toggling playback state and lighting a single Braun-orange `#FF5500` LED dot.
- **Continuous faders & rotary knobs**: Support pointer capture (`setPointerCapture`) so vertical/rotary drags stay smooth even if the finger drifts slightly outside the track or knurled dial.

---

## 3. Shared Multi-Screen State Bus Architecture

When designing a **4-screen linked App UI system** (e.g., 4 iPhone frames placed side-by-side on an infinite canvas or in separate iframes/tabs), connect all screens to one authoritative state bus.

### Example Linked Scenarios

**Vinyl Deck Kit (4 Screens)**
- `Screen 01 (Platter)`: User lifts aluminum tonearm to pause playback.
- `Screen 02 (Analog EQ)`: Dual-channel VU meters immediately decay to zero.
- `Screen 03 (Vinyl Crate)`: Active album card switches status to `Resume on Platter`.
- `Screen 04 (Lyrics)`: Mini spinning vinyl badge decelerates and stops in sync.

**Bullion Banking Kit (4 Screens)**
- `Screen 02 (Swipe Pay)`: User swipes a pending `$120` bill to settle it.
- `Screen 01 (Vault Home)`: Total balance animates down by `$120` (`tabular-nums`) and the net-worth curve recalculates live.
- `Screen 04 (Monthly Statement)`: Settled bill counter increments `+1` and updates the completion state.

### Minimal Zero-Dependency State Bus Pattern

```javascript
(() => {
  // Singleton bus shared across screens on the same page OR across iframes/tabs
  const CHANNEL_NAME = 'designer-app-ui-bus-v1';

  if (!window.__APP_BUS__) {
    const listeners = new Set();
    const channel = typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(CHANNEL_NAME)
      : null;

    let state = {
      isPlaying: true,
      trackId: 'glass-pavilion',
      progress: 0.34,
      eq: [0, 2, 1, -1, 2],
      volume: 0.72,
    };

    const notify = (nextState, source) => {
      state = { ...state, ...nextState };
      listeners.forEach((fn) => fn(state, source));
    };

    if (channel) {
      channel.onmessage = (event) => {
        if (event.data && event.data.type === 'PATCH') {
          notify(event.data.patch, 'broadcast');
        }
      };
    }

    window.__APP_BUS__ = {
      getState: () => state,
      subscribe(fn) {
        listeners.add(fn);
        fn(state, 'init');
        return () => listeners.delete(fn);
      },
      patch(patch, source = 'local') {
        notify(patch, source);
        if (channel) {
          channel.postMessage({ type: 'PATCH', patch });
        }
      },
    };
  }
})();
```

---

## 4. Critical Engineering Rule: IIFE Scope Isolation

**Real-World Failure Mode**: When baking or screenshotting multiple screens inside a shared showcase canvas or sequential harness page, bare top-level `const` / `let` / `function` names (`const state = ...`, `const canvas = ...`) trigger a `SyntaxError: Identifier 'state' has already been declared`. Because the error fires silently during script parsing, Screen 01 renders perfectly while Screens 02, 03, and 04 render **completely blank**!

**Mandatory Prevention**:
1. Wrap **every single screen's `<script>` block** in its own IIFE:
   ```html
   <script>
   (() => {
     const root = document.querySelector('[data-screen="02"]');
     if (!root) return;
     // Query strictly inside `root`, never globally with duplicate IDs
     const bus = window.__APP_BUS__;
     // ...
   })();
   </script>
   ```
2. Scope CSS per screen when mounting multiple screens in one document (e.g., `[data-screen="02"] .fader { ... }` or Shadow DOM / isolated iframes).
3. Never rely on duplicate global `id="..."` attributes across screens; use `data-role="..."` queried via `root.querySelector(...)`.
