# allvibes — rules for anyone (or any AI) adding to this world

This is a shared 3D world. One person works at a time. Read this whole file
before you change anything.

---

## Before you start

**Always pull the latest `main` first.**

```bash
git checkout main
git pull
```

If you skip this you will build on an old copy of the world and your change
will conflict with someone else's.

---

## What this place is

A creative park, built a piece at a time by whoever turns up — closer to
Burning Man than to a tidy garden. Everyone gets their own patch of floating
land and makes something on it.

**Entry Island** is the one in the middle, with the pond and the tree. It is
the front door, and it is also the fixed point every other plot is measured
from.

---

## STYLE GUIDE

**Follow this.** It is the difference between a park and six people's
unrelated projects parked next to each other.

### Mood

**Dusk in a slightly enchanted place.** Calm, warm, a bit dreamlike. Not
spooky, not cartoonish, not photo-real.

It is **evening here, always**. The sun has just gone down on one side and the
stars are already out on the other. Everything should look like it belongs in
that half-light.

### Palette

**This is a starting point, not a fence.** Bring your own colours if your
piece needs them. These are just what is already in the park, and reaching for
one is the quickest way to look like you belong.

What actually holds the place together is the **mood**, not a fixed list. So
the test for a new colour is: *would it look right at dusk?* Hold it against
the gold horizon and the blue shadow. Colours here are a little muted and a
little warm or a little cool — nothing is at full blast. A deep ember red, a
dusty teal, a bruised plum: all fine, none of them below.

Neon, fully saturated primaries and anything that looks lit by a different sun
are the things that won't sit right — see **Never, visually** below.

**Greens** — foliage, moss, stems

`#1f4a1a` `#2c6420` `#2f6122` `#2f6b24` `#3e7d2e` `#3f8a2c` `#4f9134` `#56993a` `#56a13c` `#6fbf4a` `#79bb4c` `#88cf5c`

**Earth, stone and wood**

`#2c2018` bark · `#4b3729` bark lit · `#4e4a44` rock dark · `#6b5f4c` earth deep · `#8d7f66` earth · `#8f8b83` rock · `#c2bbae` rock lit · `#c3b08c` sand
Grey stones: `#74746d` `#86867e` `#9a9a92` `#b2b0a6`

**Water**

`#21c6d4` water · `#a6f0f2` shallows · `#eafcfc` foam · `#39e9de` the glow in the tree

**Flowers and accents** — use these *sparingly*, as dots of colour against the green

`#e23b2e` `#f4622d` `#f28c28` `#f6c445` `#f7d94a` warm
`#e8609b` `#f2a6c4` pinks · `#8a5bd6` `#7b3fa8` `#5d2c82` purples · `#49b6e8` `#5bd0e0` cool blues

**The sky** — don't repaint it, but match against it

`#05101f` overhead · `#113a6b` · `#2f7cb8` · `#43688a` horizon · `#ffac55` the sunset gold · `#cfe0ff` starlight

### Light

**Don't add your own lights.** The sky lights the whole park, and one more
lamp on one plot makes that plot look pasted in.

If something of yours genuinely glows — a lantern, a fire, a glowing mushroom —
use an **emissive material** rather than a light. It costs nothing and it
won't spill onto anyone else's work.

The warm light comes from one side and the cool from the other. You don't need
to do anything about that except not fight it.

### Level of detail

**Low-poly and faceted, but generous.** Visible flat faces are good — smooth,
perfectly round things look wrong here. What makes something sit well is
*quantity*: many small leaves rather than one big smooth blob.

Give surfaces a pattern (see the texture helpers below). A single flat colour
across a large surface is what makes 3D look like moulded plastic.

### Scale

One unit is roughly **knee height**. For a sense of it:

| Thing | Size |
|---|---|
| Entry Island | radius `4` |
| The tree, ground to top | about `3` tall |
| A hero plant | `0.8`–`1.4` tall |
| A mushroom | about `0.7` tall |
| A flower | about `0.85` tall |
| A pebble | `0.05`–`0.15` |

A new plot of `2.4` radius with something `1`–`2` tall on it reads well from
the entry view. Something `8` tall will loom over Entry Island and change the
whole park — ask Amber first.

### Never, visually

- **No pure black `#000000` or pure white `#ffffff`** as a surface colour.
  Nothing in nature is either, and both punch holes in a dusk scene.
  (`color="#ffffff"` next to a `map` is fine and normal — that just means
  "show the texture as it was drawn", it is not a white surface.)
- **No text floating in the world.** No logos, no signatures, no labels.
- **No neon or fully saturated primaries.** Everything here is slightly muted.
- **No daylight.** Don't add a sun, a blue sky, or a bright white lamp.
- **No photographs or scanned images** as textures. Patterns are drawn in code.
- **Nothing that flashes, strobes or moves fast.** People open this on phones,
  sometimes in bed.

> **Amber — this is yours to change.** It was written from what is already in
> the park, so it describes the current look rather than ruling on anything you
> haven't decided.
>
> The one genuinely strict rule is **"don't add your own lights"** — that is
> the one that stops a plot looking pasted in. The palette is deliberately
> open: bring new colours, just keep them at dusk.

---

## How the world is put together

Entry Island sets the reference for everything else:

| Thing | Value |
|---|---|
| Centre of Entry Island | `0, 0` — the datum for the whole park |
| Bottom of the pond | `y = 0` |
| Water surface | `y = 0.4` |
| Ground level — stand things on this | `y = 0.64` |
| Outer edge of Entry Island | radius `4` |
| Bottom of its rock underside | `y = -3.8` |

These live in `src/world/constants.ts`. Import them — don't retype the numbers.

**Don't edit Entry Island.** Not the pond, not the tree, not its land. It is
the spatial reference that makes everything else make sense, and it is the
first thing anyone sees. If you want ground of your own, claim a plot — see
below.

---

## Claiming a plot

Every new piece of land is a **plot**: an angle around the park and a distance
out from the centre. Claiming one first is what stops two people building in
the same spot.

**1. Pick an angle and distance nobody has taken** from the table below, and
add your row to it in the same change.

**2. Start your element with a `<LandPlatform>`** and build inside it:

```tsx
import LandPlatform from "../land";

export default function MyThing() {
  return (
    <LandPlatform angle={200} distance={11} radius={2.4}>
      {/* y = 0 is the grass. The middle of YOUR plot is 0, 0. */}
      <mesh position={[0, 0.5, 0]}>...</mesh>
    </LandPlatform>
  );
}
```

Everything inside is positioned from the middle of your own plot, with `y = 0`
sitting on the grass. You never have to work out where the pond is or how high
the ground is.

| What you can set | What it does |
|---|---|
| `angle` | degrees around the park, 0–360 |
| `distance` | how far out from the centre — keep clear of radius 4 |
| `radius` | how big your plot is. `1.5` small, `4` matches Entry Island |
| `lift` | raises or lowers the whole plot, for building up or down |
| `depth` | how deep the rock underneath goes. `1` matches Entry Island |
| `seed` | changes the rock and grass pattern |

Your plot is built from Entry Island's own shape, scaled — that is what keeps
the park looking like one place instead of a pile of unrelated lumps.

### Plots claimed so far

Leave at least **2 units of clear space** between the edge of your plot and
anyone else's, unless you have agreed something with them.

| Angle | Distance | Radius | Plot | Who |
|---|---|---|---|---|
| — | centre | 4 | Entry Island | Amber |

---

## Adding an element

1. **One element, one file**, in `src/world/elements/`. Name it after the
   *thing*, not after yourself: `mountains.tsx`, `archway-book.tsx` — not
   `jens-thing.tsx`.
2. Default-export a React component that returns a `<group>`.
3. Register it in `src/world/elements/index.ts` — one line added to the list.
4. **Don't edit anyone else's element file**, and don't edit shared files
   (`constants.ts`, `land.tsx`, `textures.ts`, `geometry.ts`, `sky.tsx`,
   `Scene.tsx`, `Hud.tsx`) unless Amber asks you to. Adding your row to the
   plot table in this file is the one exception — everyone does that.

### Build it in code

Elements are made from shapes, materials and particles written in code.
**Don't download or import 3D model files** (`.glb`, `.gltf`, `.fbx`, `.obj`).

`src/world/geometry.ts` already has the awkward shapes worked out — reuse them
rather than starting from a cube:

| Helper | What it gives you |
|---|---|
| `bladeGeometry()` | a leaf or petal, pointed and curling over |
| `fallenLeafGeometry()` | a small lobed leaf to lie flat on the ground |
| `spiralGeometry()` | a spiral tube, for veins or climbing vines |
| `arcGeometry()` | a tube arching between two points — roots, branches |
| `profile()` | turns `[x, y]` pairs into a `<latheGeometry>` profile |

Build a shape **once** and share it between meshes. Making a new one every
frame is the usual reason a scene turns slow.

### Give your surfaces a pattern

A flat colour is the same at every pixel, which is what makes 3D look like
moulded plastic. `src/world/textures.ts` draws patterns in code — nothing is
downloaded:

| Helper | What it gives you |
|---|---|
| `rockTexture()` | stratified stone, for cliffs and boulders |
| `soilTexture()` | mottled earth with small stones in it |
| `grassTexture()` | clumpy, uneven green seen from above |
| `cloudTexture()` | soft cloud, transparent where there is no cloud |

```tsx
const rock = useMemo(() => rockTexture(), []);
<meshStandardMaterial map={rock} color="#ffffff" />
```

Each takes `base`, `light` and `dark` colours, so you can recolour one rather
than writing a new pattern.

⚠️ Build textures **inside `useMemo`**, never at the top of a file. They draw
on a real canvas, which does not exist while the page is being prepared on the
server, and the page will fail to load.

### Keep it light — people open this on phones

- Aim for **under ~40 meshes** per element. If you want more than that of the
  *same* thing — a hundred pebbles, a field of grass — use `<Instances>` and
  `<Instance>` from drei instead. The whole lot then costs about as much as one
  mesh, and you can still give each instance its own colour, size and angle.
  Entry Island does this for its grass, leaf litter and pebbles.
- Scattering something? Spread it with `ringDist`-style maths (see Entry
  Island's `pond-garden.tsx`), not a plain random distance — otherwise the
  middle looks crowded and the outside looks bald.
- Use `makeRng` from `src/world/rng.ts` instead of `Math.random()` when you
  scatter things, so the layout is the same on every load.
- Wrap anything expensive in `useMemo`.
- Don't add a `useFrame` animation unless the element really needs to move.

### A gotcha that will waste your time

Changing geometry often **won't show up on hot reload**. If your change doesn't
appear, **reload the page properly** before assuming it's broken.

---

## Hard rules

- **No secrets, API keys, passwords or tokens.** Not in code, not in a comment,
  not "temporarily".
- **No photos of people** unless that person has said yes. Compress any image
  before adding it.
- **Never push straight to `main`.**

---

## How to submit your change

If you have never done this before, follow it exactly. Your AI assistant can run
these for you — ask it to.

**1. Make a branch.** Name it after what you're adding.

```bash
git checkout -b add-mountains
```

**2. Commit, in plain English.** Describe what you added, not how.

```bash
git add .
git commit -m "Add mountains along the back edge"
```

**3. Push it.**

```bash
git push -u origin add-mountains
```

**4. Open a pull request.**

```bash
gh pr create --fill
```

No `gh`? Open the repo on GitHub — there will be a banner offering to open a
pull request from the branch you just pushed.

**5. Send Amber the preview link.** Vercel comments a preview URL on your pull
request within a minute or two. That link shows your change in the real world,
live. Send it to Amber — she reviews and merges.

Your change goes live once she merges. **Don't merge your own pull request.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
