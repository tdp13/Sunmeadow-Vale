import { useState } from 'react';

const LOGO_URL = '/src/assets/images/sunmeadow_vale_logo_1798034453581.jpg';

interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: () => void;
  onContinue: () => void;
}

export function TitleScreen({ hasSave, onStartNew, onContinue }: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center p-4">
      <div className="wood-panel pointer-events-auto flex w-full max-w-md flex-col items-center px-8 py-7 text-center">
        <div className="mb-3 h-28 w-28 overflow-hidden rounded-full border-[3px] border-[#3c2415] bg-[#f4e6c9] shadow-[inset_0_2px_4px_rgba(0,0,0,0.25),0_4px_0_rgba(43,24,14,0.35)] sm:h-32 sm:w-32">
          {!imgFailed ? (
            <img
              src={LOGO_URL}
              alt="Sunmeadow Vale logo crest"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full scale-[1.32] object-cover object-[50%_46%]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#7ec15c] text-3xl font-bold text-[#fff8e8]">
              SV
            </div>
          )}
        </div>

        <p
          className="text-xs tracking-widest text-[#7c5333] uppercase"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          Cozy Pixel Farming
        </p>
        <h1 className="mt-1.5 text-5xl leading-none font-bold tracking-tight text-[#3a2213] sm:text-6xl">
          Sunmeadow Vale
        </h1>
        <p className="mt-3 max-w-xs text-base leading-snug text-[#5d3d26]">
          Tend seasonal crops, care for barnyard friends, trade goods in the village square, and celebrate every festival.
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          {hasSave ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                className="pixel-btn cursor-pointer bg-[#4d8c42] px-6 py-3 text-lg font-bold text-[#fff8e8] whitespace-nowrap"
              >
                Continue Farm
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className="pixel-btn cursor-pointer bg-[#d19a47] px-5 py-3 text-base font-bold text-[#2b180e] whitespace-nowrap"
              >
                New Farm
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartNew}
              className="pixel-btn cursor-pointer bg-[#4d8c42] px-8 py-3 text-xl font-bold text-[#fff8e8] whitespace-nowrap"
            >
              Start Playing
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#6f4b2e]">
          <span>WASD / Click to walk</span>
          <span aria-hidden="true">·</span>
          <span>Click tiles &amp; stalls</span>
          <span aria-hidden="true">·</span>
          <span>Q Quests</span>
          <span aria-hidden="true">·</span>
          <span>M Music</span>
        </div>
      </div>
    </div>
  );
}
