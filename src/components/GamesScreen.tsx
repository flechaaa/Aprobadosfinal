import { useState, type SyntheticEvent } from 'react';
import { ArrowLeft, ChevronRight, Dices, Swords } from 'lucide-react';

interface GamesScreenProps {
  onBack: () => void;
}

type InfectGameWindow = Window & {
  htsStart?: () => void;
};

export function GamesScreen({ onBack }: GamesScreenProps) {
  const [infectSelected, setInfectSelected] = useState(false);

  const startInfect = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const gameWindow = event.currentTarget.contentWindow as InfectGameWindow | null;
    if (gameWindow) {
      const style = gameWindow.document.createElement('style');
      style.textContent = 'main > h1, main > .sub, #strip, .bar { display: none !important; }';
      gameWindow.document.head.append(style);
    }
    gameWindow?.htsStart?.();
  };

  if (infectSelected) {
    return (
      <main className="flex h-screen min-h-[420px] flex-col overflow-hidden bg-slate-950">
        <header className="flex shrink-0 items-center gap-4 border-b border-white/10 bg-slate-900 px-4 py-3 text-white">
          <button
            type="button"
            onClick={() => setInfectSelected(false)}
            aria-label="Volver a Juegos"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-300">Juegos</p>
            <h1 className="text-lg font-bold">Infect</h1>
          </div>
        </header>
        <iframe
          title="Juego Infect"
          src="/infect-game.html"
          onLoad={startInfect}
          className="min-h-0 w-full flex-1 border-0"
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-teal-700 via-emerald-700 to-green-800 p-4 text-white">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 py-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver al inicio"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 text-white transition hover:bg-white/10"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <Dices className="h-6 w-6 text-rose-200" />
          <h1 className="text-2xl font-bold">Juegos</h1>
        </div>
      </header>

      <section className="mx-auto w-full max-w-3xl pt-8">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-emerald-100">Disponibles</p>
        <button
          type="button"
          onClick={() => setInfectSelected(true)}
          className="flex w-full items-center gap-4 rounded-xl border border-rose-100/20 bg-white px-5 py-5 text-left text-slate-900 shadow-lg transition hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-800">
            <Swords className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">Infect</span>
            <span className="mt-1 block text-sm text-slate-600">Juego de cartas y dados contra patógenos</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-rose-800" />
        </button>
      </section>
    </main>
  );
}