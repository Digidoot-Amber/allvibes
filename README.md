# allvibes

A collaborative 3D park. Everyone gets their own floating island and builds
whatever they like on it.

**Live:** https://allvibes.vercel.app

---

## What this is

A world in your browser that the group builds together — closer to Burning Man
than to a tidy garden. It's dusk here, always: deep blue overhead, stars out,
a gold sunset along one edge.

In the middle is **Entry Island**, with a pond, a tree and a garden on it.
That's the front door, and it's the fixed point everything else is measured
from.

Everyone else claims a **plot** — their own piece of floating land, at their
own spot in the sky — and builds on it. A lighthouse, a grove, a stone circle,
a bridge reaching toward someone else's island. It fills up over time.

Because everyone has their own plot, **people can build at the same time**
without getting in each other's way.

Everything is made out of code, not downloaded 3D models.

---

## Before you start: ask Amber for access

You can look at the code without asking anyone. But to send your work back you
need permission to push to this repository.

**Send Amber your GitHub username and ask her to add you.** She'll do it in a
few seconds. Without it, everything below works right up until the moment you
try to push, and then it fails.

You'll also need an AI coding tool — Claude Code, Cursor, or similar. That's
what actually builds your thing. Most of them cost money.

---

## One-time setup

You need these installed once. If any step fails, send Amber the error.

**1. Install Node.js.** Go to [nodejs.org](https://nodejs.org) and install the
version it offers you. Restart your terminal afterwards.

**2. Install Git.** [git-scm.com/downloads](https://git-scm.com/downloads).

**3. Get the code.**

```bash
git clone https://github.com/Digidoot-Amber/allvibes.git
cd allvibes
```

**4. Install the project's bits.** This takes a minute.

```bash
npm install
```

**5. Start it up.**

```bash
npm run dev
```

Open <http://localhost:3000> and you should see the island. Press `Ctrl+C` in
the terminal to stop it.

---

## Every time after that

```bash
git checkout main
git pull
npm run dev
```

Pulling first matters — otherwise you're building on an old copy of the park
and your change will clash with someone else's.

---

## Finding your way around

- **Drag** to turn the world
- **Scroll** or pinch to zoom
- **Right-click drag**, or the move tool in the top left, to slide the view
- **The tree button** puts everything back where it started
- **The `?` button** explains all this inside the app

---

## Building your thing

The full rules are in **[AGENTS.md](./AGENTS.md)** — most AI coding tools read
it automatically. In practice you can open this folder in your AI tool and say
something like:

> Read AGENTS.md. I want to claim a plot and build a lighthouse on it.

It will pick a spot nobody has claimed, write your element, and put it on its
own piece of land. You don't have to understand any of the 3D parts.

The short version of what it's doing:

1. Pull the latest `main` first.
2. Claim a plot — an angle and a distance — in the table in AGENTS.md, so
   nobody builds on top of anyone else.
3. One new file in `src/world/elements/`, named after the thing.
4. Add one line to `src/world/elements/index.ts`.
5. Make a branch, commit, push, open a pull request.
6. Vercel puts a preview link on your pull request a minute or two later. That
   link shows your island live. **Send it to Amber** — she reviews and merges.

If your change doesn't appear, **reload the page properly** — 3D geometry often
doesn't hot-reload.

---

## House rules

- **Don't edit anyone else's file.** Yours is yours; theirs is theirs.
- **Don't touch Entry Island.** It's the front door and the reference point.
- **Never push to `main`**, and don't merge your own pull request. Amber merges.
- **Follow the style guide** at the top of AGENTS.md. It's dusk here.
- No secrets, API keys or passwords, ever
- No photos of people without their OK
- Keep elements light — people open this on their phones
