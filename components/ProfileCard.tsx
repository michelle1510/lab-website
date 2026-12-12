'use client';

import { useRef } from 'react';
import {Profile} from '@/app/types/profile';
import Image from 'next/image';
import { imagePath } from '@/lib/paths';

interface ProfileCardProps {
    profile: Profile;
}

export default function ProfileCard({profile}: ProfileCardProps) {
  // Native <dialog> gives us Esc-to-close, focus trapping and a backdrop for free.
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={`About ${profile.name}`}
        className="h-62 w-45 cursor-pointer rounded-2xl border border-primary/10 bg-white px-4 pt-4 text-foreground shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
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
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`profile-${profile.id}-name`}
        // Clicks on the backdrop land on the <dialog> itself; clicks on the content land on its children.
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-primary/10 bg-white text-foreground shadow-xl shadow-primary/10 backdrop:bg-primary/20 backdrop:backdrop-blur-[2px]"
      >
        <div className="relative flex flex-col gap-3 p-6 text-left">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xl leading-none text-foreground/50 hover:bg-primary/5 hover:text-primary"
          >
            ×
          </button>
          <div className="flex items-center gap-4 pr-8">
            <Image
              src={imagePath(profile.img)}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
            <div>
              <h3 id={`profile-${profile.id}-name`} className="font-semibold text-primary">{profile.name}</h3>
              <p className="text-[12px] italic">{profile.role}</p>
            </div>
          </div>
          <p className="text-sm leading-6">{profile.description}</p>
        </div>
      </dialog>
    </>
  );
}
