import { useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, Stethoscope } from 'lucide-react';

interface FlashcardsScreenProps {
  onBack: () => void;
}

const FLASHCARDS_URL = '/Flashcards%20de%20Infectolog%C3%ADa.html';

export function FlashcardsScreen({ onBack }: FlashcardsScreenProps) {
  const [selectedDeck, setSelectedDeck] = useState(false);

  if (selectedDeck) {
    return (
      <main className="flex h-screen min-h-[420px] flex-col overflow-hidden bg-slate-950">
        <header className="flex shrink-0 items-center gap-4 border-b border-white/10 bg-slate-900 px-4 py-3 text-white">
          <button
            type="button"
            onClick={() => setSelectedDeck(false)}
            aria-label="Volver a Flashcards"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white transition hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Flashcards</p>
            <h1 className="text-lg font-bold">Infectología</h1>
          </div>
        </header>
        <iframe
          title="Flashcards de Infectología"
          src={FLASHCARDS_URL}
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
          <BookOpen className="h-6 w-6 text-emerald-200" />
          <h1 className="text-2xl font-bold">Flashcards</h1>
        </div>
      </header>

      <section className="mx-auto w-full max-w-3xl pt-8">
        <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-emerald-100">Materias</p>
        <button
          type="button"
          onClick={() => setSelectedDeck(true)}
          className="flex w-full items-center gap-4 rounded-xl border border-emerald-100/20 bg-white px-5 py-5 text-left text-slate-900 shadow-lg transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
            <Stethoscope className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">Infectología</span>
            <span className="mt-1 block text-sm text-slate-600">Tarjetas de repaso</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-emerald-800" />
        </button>
      </section>
    </main>
  );
}
