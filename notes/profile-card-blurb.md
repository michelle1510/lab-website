# Handoff: ProfileCard hover blurb ("speech bubble")

**Task for Claude:** add a hover speech-bubble blurb to `components/ProfileCard.tsx` on its own
branch, matching the spec below exactly. The user already iterated on this design in a previous
session; don't re-propose alternatives they rejected (listed at the bottom).

## Where the earlier version lives

- Branch `feature/profile-blurb` (points at commit `753b1d0c`) has the finished
  `components/ProfileCard.tsx`. If that branch still exists, the fastest path is:
  `git show feature/profile-blurb:components/ProfileCard.tsx` and apply it to the new branch.
- If the branch is gone, rebuild from the reference implementation at the end of this note.
- Before reusing, check `components/ProfileCard.tsx` on the current branch for changes made since
  (the base card markup may have moved on) and merge rather than overwrite.

## What it does

- Hovering a profile card shows a small white **text-only** bubble containing
  `profile.description` (from `data/profiles.json`). No photo/name/role inside, no close button,
  no backdrop.
- The bubble pops out of the card's **top-right corner** like a text bubble: its bottom-left
  corner overlaps the card, it grows **upward**, and a small tail points down at the card.
- The tail sits in the gap **between the photo and the card's right border** (bubble overlaps the
  card's side by 34px / `2.125rem`; vertical overlap 24px / `1.5rem`).
- Bubble height is **dynamic** — anchored by its bottom edge, so short blurbs make shorter bubbles.
  The user explicitly prefers this over equal-height bubbles.
- It **may cover the section heading** ("People") above the cards — that's intended. The hovered
  card's wrapper gets `z-20` so the bubble renders above the heading and neighbouring cards.
- Edge handling, decided on pointer-enter/focus from the card's `getBoundingClientRect()`:
  1. top-right (default),
  2. mirrored to top-left if it would overflow the viewport on the right (last card in a row),
  3. centred above the card if neither side fits (phones).
- Also opens on keyboard focus (card is `tabIndex={0}`) and on tap on touch screens (tap focuses).
- Hidden with `display: none` (not just `invisible`) so an off-screen bubble never causes
  horizontal page scroll; Tailwind v4 `starting:` + `transition-discrete` keep a fade/scale-in.
- Accessibility: `role="tooltip"`, card has `aria-describedby` pointing at the bubble.

## Project context

- Next.js (non-standard version — read `node_modules/next/dist/docs/` before using Next APIs, per
  `AGENTS.md`), Tailwind **v4** (`starting:` and `transition-discrete` need v4; project had 4.3.5).
- Theme tokens in `app/globals.css`: `--primary`, `--secondary`, `--accent`, `--background`.
- `ProfileCard` is used in `app/page.tsx` (People section) and `app/component-test/page.tsx`.
- Type-check tip: plain `npx tsc --noEmit` can fail on missing `.next/dev/types/*` stubs; check
  with a temp tsconfig that extends `tsconfig.json` and includes only `app/`, `components/`, `lib/`.
  `npx eslint` was broken in this repo (ESLint 8 vs flat config) at the time.
- Placeholder descriptions in `data/profiles.json` are unfinished sentences; that's expected.

## Rejected along the way (don't suggest again)

- Click-to-open modal (`<dialog>` with backdrop + ×) — user wanted hover, not click-and-close.
- Rich popup (photo + name + role + blurb) on hover — user went back to text-only.
- Tooltip centred *below* the card — replaced by the top-right speech bubble.
- Bubble hanging *downward* beside the card to avoid the heading — user wants it above, covering
  the heading is fine.
- Fixed top / equal-height bubbles — user prefers dynamic height.

## Reference implementation (`components/ProfileCard.tsx`)

```tsx
'use client';

import { useRef, useState } from 'react';
import {Profile} from '@/app/types/profile';
import Image from 'next/image';
import { imagePath } from '@/lib/paths';

interface ProfileCardProps {
    profile: Profile;
}

// Speech-bubble blurb that pops out of the card's top-right corner (it may overlap the
// section heading above — that's intended). If there isn't room on the right (last card
// in a row, phones), it mirrors to the top-left corner, and if neither side fits it sits
// centred above the card.
const BUBBLE_WIDTH = 256; // px, matches w-64
// px the bubble overlaps the card's side edge, matches 2.125rem. Chosen so the tail
// (left-4 + half its 12px width = 22px in) lands in the ~24px gap between the photo and the border.
const OVERLAP = 34;
const GUTTER = 16; // px to keep clear of the viewport edge

type Placement = 'right' | 'left' | 'top';

const PLACEMENT = {
  right: {
    bubble: 'left-[calc(100%-2.125rem)] origin-bottom-left rounded-bl-sm',
    tail: '-bottom-1.5 left-4',
  },
  left: {
    bubble: 'right-[calc(100%-2.125rem)] origin-bottom-right rounded-br-sm',
    tail: '-bottom-1.5 right-4',
  },
  top: {
    bubble: 'left-1/2 -translate-x-1/2 origin-bottom',
    tail: '-bottom-1.5 left-1/2 -translate-x-1/2',
  },
} as const;

export default function ProfileCard({profile}: ProfileCardProps) {
  const blurbId = `profile-${profile.id}-blurb`;
  const cardRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<Placement>('right');

  // Decide where the bubble goes just before it shows.
  const place = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const reach = BUBBLE_WIDTH - OVERLAP;
    if (rect.right + reach <= window.innerWidth - GUTTER) setPlacement('right');
    else if (rect.left - reach >= GUTTER) setPlacement('left');
    else setPlacement('top');
  };

  return (
    // The blurb shows on hover, or on focus for keyboard users (and on tap on touch screens,
    // since tapping focuses the card). The hovered card is raised so its blurb sits above neighbours.
    <div
      ref={cardRef}
      onPointerEnter={place}
      onFocus={place}
      className="group relative hover:z-20 focus-within:z-20"
    >
      <div
        tabIndex={0}
        aria-describedby={blurbId}
        className="h-62 w-45 rounded-2xl border border-primary/10 bg-white px-4 pt-4 shadow-sm transition duration-300 outline-none group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        <div className="flex flex-col items-center p-2">
          <Image
            src={imagePath(profile.img)}
            alt={profile.name}
            width={150}
            height={150}
            className="object-contain"
          />
          <div className="text-center pt-4">{profile.name}</div>
          <div className="text-center text-[12px] p-1 italic">{profile.role}</div>
        </div>
      </div>

      {/* display:none while hidden so an off-screen bubble never adds horizontal scroll;
          `starting:` + transition-discrete still lets it fade/pop in. */}
      <div
        id={blurbId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-[calc(100%-1.5rem)] hidden w-64 rounded-2xl border border-primary/10 bg-white p-4 text-left text-sm leading-6 text-foreground shadow-xl shadow-primary/10 transition-all transition-discrete duration-200 group-hover:block group-focus-within:block starting:scale-90 starting:opacity-0 ${PLACEMENT[placement].bubble}`}
      >
        {profile.description}
        {/* Tail: a rotated square whose bottom corner points down at the card. */}
        <span
          aria-hidden="true"
          className={`absolute h-3 w-3 rotate-45 border-b border-r border-primary/10 bg-white ${PLACEMENT[placement].tail}`}
        />
      </div>
    </div>
  );
}
```

## Done when

- Type check passes (see tip above).
- In the browser at desktop width: hovering each People card shows its bubble at the top-right,
  tail between photo and border, covering the heading; the right-most card in a full row mirrors
  left; at phone width the bubble sits centred above the card with no horizontal scroll.
