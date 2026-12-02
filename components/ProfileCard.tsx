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
