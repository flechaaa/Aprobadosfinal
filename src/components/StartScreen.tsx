import { useEffect, useState } from 'react';
import { GraduationCap, Clock, Users, Trophy, Play, Swords, Upload, Zap, History, Star, ClipboardCheck, BookOpen } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { loadUserStats, type UserStats } from '@/utils/gameHistory';
import { CollaborateModal } from '@/components/CollaborateModal';
import { RankingModal } from '@/components/RankingModal';
import { GameHistoryModal } from '@/components/GameHistoryModal';
import { PlaySelectionModal } from '@/components/PlaySelectionModal';
import type { TaxonomySelection } from '@/components/TaxonomyPicker';
import type { Chair, ChallengeData, Subject, University } from '@/types';

interface StartScreenProps {
  onStart: (name: string, selection: TaxonomySelection) => void;
  onQuickGame: (name: string) => void;
  challengeData: ChallengeData | null;
  universities: University[];
  subjects: Subject[];
  chairs: Chair[];
  taxonomyError: string;
  totalQuestions: number;
  onOpenAdmin: () => void;
  onOpenFlashcards: () => void;
  onOpenGames: () => void;
  questionsLoadError?: string;
}

const SIMULACROS_ACCESS_KEY = 'aprobados_simulacros_access';
const SIMULACROS_PASSWORD = 'Profesorx2026';

export function StartScreen({ onStart, onQuickGame, challengeData, universities, subjects, chairs, taxonomyError, totalQuestions, onOpenAdmin, onOpenFlashcards, onOpenGames, questionsLoadError }: StartScreenProps) {
  const [name, setName] = useState('');
  const [playOpen, setPlayOpen] = useState(false);
  const [collaborateOpen, setCollaborateOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [simulacrosPasswordOpen, setSimulacrosPasswordOpen] = useState(false);
  const [simulacrosPassword, setSimulacrosPassword] = useState('');
  const [simulacrosPasswordError, setSimulacrosPasswordError] = useState('');

  const [freshUser, setFreshUser] = useState<Session['user'] | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  useEffect(() => {
    const syncUser = async () => {
      const { data } = await supabase.auth.getUser();
      setFreshUser(data.user ?? null);
    };
    void syncUser();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      supabase.auth.getUser().then(({ data }) => setFreshUser(data.user ?? null));
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const authDisplayName = (freshUser?.user_metadata?.display_name as string | undefined)?.trim() || '';

  useEffect(() => {
    if (!authDisplayName) {
      setUserStats(null);
      return;
    }
    void loadUserStats().then(setUserStats);
  }, [authDisplayName]);

  const handleOpenPlay = () => {
    setPlayOpen(true);
  };

  const handleStartWithSelection = (playerName: string, selection: TaxonomySelection) => {
    setPlayOpen(false);
    onStart(playerName, selection);
  };

  const handleOpenSimulacros = () => {
    if (sessionStorage.getItem(SIMULACROS_ACCESS_KEY) === 'true') {
      window.location.href = '/Herramienta%20Nueva.html';
      return;
    }
    setSimulacrosPassword('');
    setSimulacrosPasswordError('');
    setSimulacrosPasswordOpen(true);
  };

  const handleSimulacrosPasswordSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (simulacrosPassword !== SIMULACROS_PASSWORD) {
      setSimulacrosPasswordError('Contraseña incorrecta.');
      return;
    }
    sessionStorage.setItem(SIMULACROS_ACCESS_KEY, 'true');
    window.location.href = '/Herramienta%20Nueva.html';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-600 via-emerald-600 to-teal-700 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 -left-20 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl" />

      <div className="w-full max-w-md relative z-10">
        {authDisplayName && userStats && (
          <div className="mb-4 flex justify-end">
            <div className="flex items-center gap-3 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5">
              <div className="text-right">
                <p className="text-sm font-bold text-white leading-tight">{authDisplayName}</p>
                <div className="mt-0.5 flex items-center justify-end gap-2 text-[11px] text-teal-50/90">
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                    {userStats.averageStars.toFixed(1)}
                  </span>
                  <span>·</span>
                  <span className="font-bold">{userStats.totalScore} pts</span>
                  <span>·</span>
                  <span>{userStats.totalCorrect}/{userStats.totalQuestions} bien</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-3xl mb-4 border border-white/20 animate-float shadow-xl">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Aprobados</h1>
          <p className="mt-3 text-base font-medium text-teal-50/90 tracking-wide">
            Desafía a tus amigos a ver quién sabe más.
          </p>
        </div>

        {challengeData && (
          <div className="bg-amber-400/20 backdrop-blur-sm border border-amber-300/40 rounded-2xl p-4 mb-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-amber-400 rounded-xl flex items-center justify-center flex-shrink-0">
                <Swords className="w-5 h-5 text-amber-900" />
              </div>
              <div>
                <p className="text-white font-semibold">{challengeData.n} te desafía</p>
                <p className="text-amber-100 text-sm">
                  Puntaje a superar: <span className="font-bold text-white">{challengeData.s}</span> puntos
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-2xl p-6 animate-slide-up">
          <div className="mb-5">
            <button
              type="button"
              onClick={handleOpenPlay}
              className="w-full rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 px-4 py-4 text-base font-black uppercase tracking-wide text-white shadow-lg hover:scale-[1.01] hover:shadow-xl transition-all"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <Play className="h-5 w-5" fill="currentColor" />
                Jugar
              </span>
            </button>
            {taxonomyError && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">{taxonomyError}</p>}
            {questionsLoadError && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700 border border-rose-200">{questionsLoadError}</p>}
          </div>

          <div className="space-y-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={() => onQuickGame(name.trim() || 'Anónimo')}
              className="w-full rounded-xl border-2 border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 to-rose-50 py-3 text-sm font-bold text-fuchsia-700 transition hover:bg-fuchsia-100 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Zap className="h-4 w-4" />
              Partida rápida
            </button>

            <button
              type="button"
              onClick={handleOpenSimulacros}
              className="w-full rounded-xl border-2 border-amber-200 bg-amber-50 py-3 text-sm font-bold text-amber-700 transition hover:bg-amber-100 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <ClipboardCheck className="h-4 w-4" />
              Simulacros
            </button>

            <button
              type="button"
              onClick={() => setRankingOpen(true)}
              className="w-full rounded-xl border-2 border-teal-200 bg-teal-50 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-100 active:scale-[0.98]"
            >
              Ver ranking
            </button>

            <button
              type="button"
              onClick={() => setCollaborateOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-teal-200 bg-teal-50 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-100 active:scale-[0.98]"
            >
              <Upload className="h-4 w-4" />
              Enviar material
            </button>

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-teal-200 bg-teal-50 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-100 active:scale-[0.98]"
            >
              <History className="h-4 w-4" />
              Mi historial
            </button>

            <button
              type="button"
              onClick={() => onOpenGames()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-rose-200 bg-rose-50 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98]"
            >
              <Swords className="h-4 w-4" />
              Juegos
            </button>

            <button
              type="button"
              onClick={() => onOpenFlashcards()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 active:scale-[0.98]"
            >
              <BookOpen className="h-4 w-4" />
              Flashcards
            </button>
          </div>

          <button type="button" onClick={onOpenAdmin} className="mt-4 w-full text-xs font-bold text-gray-400 transition hover:text-teal-700">
            Panel de administración
          </button>

          <div className="flex items-center justify-center gap-3 mt-6 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-teal-600" />
              <span>5 preguntas</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>120s c/u</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teal-600" />
              <span>Desafía</span>
            </div>
          </div>
        </div>

        <p className="text-center text-teal-200/70 text-xs mt-6">
          {totalQuestions} preguntas disponibles
        </p>
      </div>

      <PlaySelectionModal
        open={playOpen}
        initialName={name}
        universities={universities}
        subjects={subjects}
        chairs={chairs}
        onClose={() => setPlayOpen(false)}
        onStart={handleStartWithSelection}
      />

      <RankingModal open={rankingOpen} chairId={null} chairs={chairs} universities={universities} subjects={subjects} onClose={() => setRankingOpen(false)} />
      <GameHistoryModal open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <CollaborateModal
        open={collaborateOpen}
        onClose={() => setCollaborateOpen(false)}
      />

      {simulacrosPasswordOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4">
          <form onSubmit={handleSimulacrosPasswordSubmit} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-extrabold text-gray-900">Acceso a simulacros</h2>
            <p className="mt-1 text-sm text-gray-500">Ingresá la contraseña para continuar.</p>
            <input
              type="password"
              required
              autoFocus
              value={simulacrosPassword}
              onChange={(event) => {
                setSimulacrosPassword(event.target.value);
                setSimulacrosPasswordError('');
              }}
              placeholder="Contraseña"
              autoComplete="current-password"
              className="mt-4 w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition-colors focus:border-amber-500"
            />
            {simulacrosPasswordError && <p className="mt-2 text-xs font-semibold text-red-600">{simulacrosPasswordError}</p>}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setSimulacrosPasswordOpen(false)}
                className="flex-1 rounded-xl border-2 border-gray-200 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button type="submit" className="flex-1 rounded-xl bg-amber-500 py-3 text-sm font-bold text-white hover:bg-amber-600">
                Entrar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
