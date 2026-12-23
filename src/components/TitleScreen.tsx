interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: () => void;
  onContinue: () => void;
}

export function TitleScreen({ hasSave, onStartNew, onContinue }: TitleScreenProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center p-4">
      <div className="wood-panel pointer-events-auto flex w-full max-w-md flex-col items-center px-8 py-7 text-center">
        <p
          className="text-xs tracking-widest text-[#7c5333] uppercase"
          style={{ fontFamily: 'var(--font-pixel)' }}
        >
          Cozy Pixel Farming
        </p>
        <h1 className="mt-2 text-5xl leading-none font-bold tracking-tight text-[#3a2213] sm:text-6xl">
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
