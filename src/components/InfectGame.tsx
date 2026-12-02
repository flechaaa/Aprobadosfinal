import { useState } from 'react';
import { Dices, HeartPulse, Pill, RotateCcw, Stethoscope } from 'lucide-react';

type MedicalClass = 'A' | 'V' | 'M' | 'H' | 'O';
type HeroEffect = 'draw' | 'boost3' | 'boost1';
type MicrobeKind = 'bacteria' | 'virus' | 'yeast' | 'mold';

interface Hero {
  name: string;
  medicalClass: MedicalClass;
  target: number;
  effect: HeroEffect;
  effectText: string;
}

interface Pathogen {
  name: string;
  medicalClass: MedicalClass;
  microbe: MicrobeKind;
  target: number;
  infectionAt: number;
  requirement: string;
  effect: string;
}

interface Modifier {
  name: string;
  value: number;
  description: string;
}

type HandCard =
  | { id: string; type: 'hero'; hero: Hero }
  | { id: string; type: 'modifier'; modifier: Modifier };

interface HeroInPlay {
  id: string;
  hero: Hero;
  used: boolean;
  equipment?: string;
}

interface GameState {
  deck: HandCard[];
  pathogenDeck: Pathogen[];
  hand: HandCard[];
  party: HeroInPlay[];
  pathogens: Pathogen[];
  actionPoints: number;
  turn: number;
  kills: number;
  boost: number;
  log: string[];
  finished: boolean;
}

interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

type PendingAction =
  | { type: 'attack'; pathogenIndex: number }
  | { type: 'ability'; heroId: string };

interface QuizState {
  action: PendingAction;
  question: QuizQuestion;
  selected: number | null;
}

interface RollModifier {
  label: string;
  value: number;
}

interface DiceRoll {
  title: string;
  dice: [number, number];
  modifiers: RollModifier[];
  target: number;
  infectionAt?: number;
  successText: string;
  missText: string;
  infectionText?: string;
  resolve: (total: number) => void;
}

const MEDICAL_CLASSES: Record<MedicalClass, string> = {
  A: 'Antibióticos', V: 'Vacunas', M: 'Neurología', H: 'HIV', O: 'Epidemiología',
};

const HEROES: Hero[] = [
  { name: 'Dra. Penicilina', medicalClass: 'A', target: 7, effect: 'boost3', effectText: '+3 al próximo ataque' },
  { name: 'Dr. Ribosoma', medicalClass: 'A', target: 8, effect: 'draw', effectText: 'Roba 1 carta' },
  { name: 'Vacunadora Conjugada', medicalClass: 'V', target: 6, effect: 'draw', effectText: 'Roba 1 carta' },
  { name: 'Enfermero Atenuado', medicalClass: 'V', target: 8, effect: 'boost1', effectText: '+1 al próximo ataque' },
  { name: 'Neuróloga Meninges', medicalClass: 'M', target: 7, effect: 'boost3', effectText: '+3 al próximo ataque' },
  { name: 'Dr. LCR', medicalClass: 'M', target: 9, effect: 'boost1', effectText: '+1 al próximo ataque' },
  { name: 'Infectólogo TARV', medicalClass: 'H', target: 8, effect: 'boost1', effectText: '+1 al próximo ataque' },
  { name: 'Dra. CD4', medicalClass: 'H', target: 7, effect: 'draw', effectText: 'Roba 1 carta' },
  { name: 'Epidemióloga Pampa', medicalClass: 'O', target: 6, effect: 'boost3', effectText: '+3 al próximo ataque' },
  { name: 'Dr. Bromatología', medicalClass: 'O', target: 8, effect: 'draw', effectText: 'Roba 1 carta' },
];

const PATHOGENS: Pathogen[] = [
  { name: 'Neumococo resistente', medicalClass: 'A', microbe: 'bacteria', target: 10, infectionAt: 8, requirement: 'Equipo antibiótico', effect: 'Diplococo Gram positivo; ceftriaxona + vancomicina en meningitis.' },
  { name: 'C. difficile', medicalClass: 'A', microbe: 'bacteria', target: 9, infectionAt: 7, requirement: 'Antibiograma', effect: 'Toxinas A/B; vancomicina oral o fidaxomicina.' },
  { name: 'Sarampión', medicalClass: 'V', microbe: 'virus', target: 10, infectionAt: 8, requirement: 'Inmunidad específica', effect: 'Manchas de Koplik y exantema cefalocaudal.' },
  { name: 'Varicela', medicalClass: 'V', microbe: 'virus', target: 8, infectionAt: 6, requirement: 'Vacunación', effect: 'Lesiones en distintos estadios evolutivos.' },
  { name: 'Meningococo', medicalClass: 'M', microbe: 'bacteria', target: 11, infectionAt: 9, requirement: 'Control de meningitis', effect: 'Diplococo Gram negativo; profilaxis a contactos estrechos.' },
  { name: 'Criptococo', medicalClass: 'H', microbe: 'yeast', target: 12, infectionAt: 10, requirement: 'Inmunidad celular', effect: 'En HIV avanzado: antígeno criptocócico y presión de apertura alta.' },
  { name: 'CMV en HIV', medicalClass: 'H', microbe: 'virus', target: 11, infectionAt: 9, requirement: 'Control de CD4', effect: 'Con CD4 <50 puede causar retinitis; fondo de ojo urgente.' },
  { name: 'Fiebre hemorrágica Junín', medicalClass: 'O', microbe: 'virus', target: 12, infectionAt: 10, requirement: 'Vigilancia epidemiológica', effect: 'El plasma inmune es más útil durante los primeros 8 días.' },
  { name: 'Botulismo', medicalClass: 'O', microbe: 'bacteria', target: 10, infectionAt: 8, requirement: 'Toxina y exposición', effect: 'Parálisis flácida descendente; evitar aminoglucósidos.' },
  { name: 'Mucormicosis', medicalClass: 'O', microbe: 'mold', target: 11, infectionAt: 9, requirement: 'Control metabólico', effect: 'Cetoacidosis y escara negra: desbridamiento + anfotericina liposomal.' },
];

const MODIFIERS: Modifier[] = [
  { name: 'Sinergia Antibiótica', value: 2, description: 'Combinación sinérgica' },
  { name: 'Antibiograma Rápido', value: 3, description: 'Elección dirigida' },
  { name: 'Muestra Contaminada', value: -2, description: 'Resultado poco fiable' },
  { name: 'Falla Renal Aguda', value: -2, description: 'Ajuste farmacológico' },
  { name: 'Biofilm Bacteriano', value: -3, description: 'Menor penetración' },
];

const QUIZ_BY_PATHOGEN: Record<string, QuizQuestion> = {
  'Neumococo resistente': { question: '¿Qué aspecto tiene Streptococcus pneumoniae en la tinción de Gram?', options: ['Diplococos Gram positivos lanceolados', 'Diplococos Gram negativos', 'Bacilos ácido-alcohol resistentes'], answer: 0, explanation: 'S. pneumoniae es un diplococo Gram positivo; en meningitis se cubre inicialmente con ceftriaxona y vancomicina.' },
  'C. difficile': { question: '¿Cuál es un tratamiento recomendado para infección por C. difficile?', options: ['Vancomicina oral o fidaxomicina', 'Clindamicina', 'Ceftriaxona intramuscular'], answer: 0, explanation: 'La vancomicina oral o fidaxomicina son opciones; la clindamicina es un factor de riesgo.' },
  Sarampión: { question: '¿Qué hallazgo clásico puede preceder al exantema del sarampión?', options: ['Manchas de Koplik', 'Escara negra palatina', 'Vesículas en distintos estadios'], answer: 0, explanation: 'Las manchas de Koplik en la mucosa yugal son características del sarampión.' },
  Varicela: { question: '¿Qué patrón de lesiones es típico de la varicela?', options: ['Lesiones en distintos estadios al mismo tiempo', 'Exantema uniforme que inicia en palmas', 'Úlceras exclusivamente orales'], answer: 0, explanation: 'La varicela presenta máculas, vesículas y costras simultáneamente.' },
  Meningococo: { question: '¿Cuál es la morfología de Neisseria meningitidis?', options: ['Diplococo Gram negativo', 'Diplococo Gram positivo', 'Cocobacilo Gram positivo'], answer: 0, explanation: 'N. meningitidis es un diplococo Gram negativo; los contactos estrechos requieren profilaxis.' },
  Criptococo: { question: 'En una persona con HIV avanzado y cefalea subaguda, ¿qué estudio orienta a criptococosis?', options: ['Antígeno criptocócico en LCR o suero', 'Test de Coombs directo', 'Serología para toxina de C. difficile'], answer: 0, explanation: 'El antígeno criptocócico en LCR o suero es una prueba clave; también se mide la presión de apertura.' },
  'CMV en HIV': { question: '¿Qué manifestación debe buscarse ante CD4 <50 y sospecha de CMV?', options: ['Retinitis mediante fondo de ojo', 'Manchas de Koplik', 'Pseudomembrana faríngea'], answer: 0, explanation: 'La retinitis por CMV puede amenazar la visión y requiere evaluación oftalmológica urgente.' },
  'Fiebre hemorrágica Junín': { question: '¿Cuándo tiene mayor beneficio el plasma inmune en fiebre hemorrágica argentina?', options: ['Durante los primeros 8 días de enfermedad', 'Solo después de la tercera semana', 'No tiene utilidad clínica'], answer: 0, explanation: 'El plasma inmune debe administrarse precozmente, dentro de los primeros 8 días.' },
  Botulismo: { question: '¿Qué conducta farmacológica se evita en el botulismo del lactante?', options: ['Aminoglucósidos', 'Inmunoglobulina antibotulínica', 'Soporte ventilatorio'], answer: 0, explanation: 'Los aminoglucósidos pueden agravar el bloqueo neuromuscular; se priorizan antitoxina y soporte.' },
  Mucormicosis: { question: '¿Cuál es el tratamiento inicial característico de mucormicosis rinocerebral?', options: ['Desbridamiento y anfotericina B liposomal', 'Voriconazol como monoterapia', 'Corticoides sistémicos'], answer: 0, explanation: 'Se requiere desbridamiento urgente, anfotericina B liposomal y control de la causa predisponente.' },
};

const CLASS_COLORS: Record<MedicalClass, string> = {
  A: 'border-teal-300 text-teal-100', V: 'border-lime-300 text-lime-100', M: 'border-sky-300 text-sky-100', H: 'border-rose-300 text-rose-100', O: 'border-amber-300 text-amber-100',
};

function shuffle<T,>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createDeck(): HandCard[] {
  const heroes = HEROES.map((hero, index): HandCard => ({ id: `hero-${index}`, type: 'hero', hero }));
  const modifiers = MODIFIERS.flatMap((modifier, index) => [0, 1].map((copy): HandCard => ({ id: `modifier-${index}-${copy}`, type: 'modifier', modifier })));
  return shuffle([...heroes, ...modifiers]);
}

function createInitialGame(): GameState {
  const deck = createDeck();
  const pathogenDeck = shuffle(PATHOGENS);
  return {
    deck: deck.slice(5), pathogenDeck: pathogenDeck.slice(3), hand: deck.slice(0, 5), party: [], pathogens: pathogenDeck.slice(0, 3),
    actionPoints: 3, turn: 1, kills: 0, boost: 0,
    log: ['La guardia comienza: reuní equipo, resolvé el quiz clínico y vencé 3 patógenos.'], finished: false,
  };
}

function rollDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

function MicrobeIllustration({ kind, label }: { kind: MicrobeKind; label: string }) {
  return (
    <svg role="img" aria-label={`Ilustración de ${label}`} viewBox="0 0 160 110" className="h-24 w-full text-current" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'virus' && <g>
        <circle cx="80" cy="55" r="26" fill="currentColor" fillOpacity=".12" />
        <circle cx="80" cy="55" r="19" strokeDasharray="2 5" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = index * Math.PI / 6;
          const x1 = 80 + Math.cos(angle) * 26;
          const y1 = 55 + Math.sin(angle) * 26;
          const x2 = 80 + Math.cos(angle) * 36;
          const y2 = 55 + Math.sin(angle) * 36;
          return <g key={index}><path d={`M${x1} ${y1}L${x2} ${y2}`} /><circle cx={x2} cy={y2} r="3" fill="currentColor" /></g>;
        })}
        <circle cx="74" cy="50" r="3" fill="currentColor" /><circle cx="87" cy="60" r="4" fill="currentColor" />
      </g>}
      {kind === 'bacteria' && <g>
        <g transform="translate(80 55) rotate(-18)"><rect x="-43" y="-21" width="86" height="42" rx="21" fill="currentColor" fillOpacity=".12" /><path d="M-20 -17v34M10 -17v34" /><circle cx="-31" cy="-7" r="2" fill="currentColor" /><circle cx="28" cy="8" r="2" fill="currentColor" /></g>
        {[-1, 0, 1].map((offset) => <path key={offset} d={`M${42 + offset * 3} ${51 + offset * 10}q-13 -8 -18 2`} />)}
        {[-1, 0, 1].map((offset) => <path key={offset} d={`M${118 + offset * 3} ${51 + offset * 10}q13 -8 18 2`} />)}
      </g>}
      {kind === 'yeast' && <g>
        <circle cx="72" cy="59" r="24" fill="currentColor" fillOpacity=".12" /><circle cx="72" cy="59" r="30" strokeDasharray="2 4" />
        <path d="M91 46c5-10 17-11 21-4s-1 16-10 19" fill="currentColor" fillOpacity=".12" /><circle cx="105" cy="50" r="9" />
        <circle cx="63" cy="52" r="3" fill="currentColor" /><circle cx="79" cy="66" r="4" fill="currentColor" />
      </g>}
      {kind === 'mold' && <g>
        <path d="M80 91V53M80 71L57 49M80 64L103 40M80 82L106 65M80 58L66 34" />
        <path d="M66 34c-8-10 3-17 10-10 4-11 17-6 14 4 11-2 14 11 4 15M103 40c-8-10 3-17 10-10 4-11 17-6 14 4 11-2 14 11 4 15M57 49c-8-10 3-17 10-10 4-11 17-6 14 4 11-2 14 11 4 15" fill="currentColor" fillOpacity=".15" />
        <path d="M61 91h38" /><circle cx="55" cy="86" r="3" fill="currentColor" /><circle cx="104" cy="88" r="3" fill="currentColor" />
      </g>}
    </svg>
  );
}

function DiceModal({ roll, hand, applied, onApply, onResolve }: {
  roll: DiceRoll;
  hand: HandCard[];
  applied: RollModifier[];
  onApply: (card: Extract<HandCard, { type: 'modifier' }>) => void;
  onResolve: () => void;
}) {
  const total = roll.dice[0] + roll.dice[1] + roll.modifiers.reduce((sum, item) => sum + item.value, 0) + applied.reduce((sum, item) => sum + item.value, 0);
  const infected = roll.infectionAt !== undefined && total <= roll.infectionAt;
  const result = total >= roll.target ? roll.successText : infected ? roll.infectionText ?? 'Fallo crítico' : roll.missText;
  const resultStyle = total >= roll.target ? 'text-emerald-300' : infected ? 'text-rose-300' : 'text-amber-200';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <section aria-label="Resolución de dados" aria-modal="true" role="dialog" className="w-full max-w-xl border border-white/15 bg-slate-900 p-5 text-white shadow-2xl sm:p-7">
        <div className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-200"><Dices className="h-5 w-5" />{roll.title}</div>
        <div className="mt-5 flex justify-center gap-5" aria-label={`Dados: ${roll.dice[0]} y ${roll.dice[1]}`}>
          {roll.dice.map((die, index) => <div key={index} className="grid h-16 w-16 place-items-center border-2 border-slate-300 bg-white text-4xl font-black text-slate-900 shadow-lg">{die}</div>)}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-lg font-bold" aria-live="polite">
          <span>{roll.dice[0]}</span><span>+</span><span>{roll.dice[1]}</span>
          {[...roll.modifiers, ...applied].map((item, index) => <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1"><span>{item.value < 0 ? '−' : '+'} {Math.abs(item.value)}</span><small className="text-xs font-medium text-slate-300">{item.label}</small></span>)}
          <span>= <b className="text-2xl text-white">{total}</b></span><span className="text-sm font-medium text-slate-300">vs {roll.target}+</span>
        </div>
        <div className="mt-4 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-300">¿Aplicar modificador de tu mano?</p>
          {hand.some((card) => card.type === 'modifier') ? (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {hand.filter((card): card is Extract<HandCard, { type: 'modifier' }> => card.type === 'modifier').map((card) => (
                <button key={card.id} type="button" onClick={() => onApply(card)} className="border border-lime-300/50 bg-lime-300/10 px-3 py-2 text-left text-sm font-semibold text-lime-100 transition hover:bg-lime-300/20">
                  {card.modifier.name} ({card.modifier.value > 0 ? '+' : ''}{card.modifier.value})<span className="block text-xs font-normal text-lime-100/70">{card.modifier.description}</span>
                </button>
              ))}
            </div>
          ) : <p className="mt-2 text-sm text-slate-400">No tenés modificadores en la mano.</p>}
        </div>
        <p className={`mt-5 text-center text-2xl font-black ${resultStyle}`} aria-live="polite">{result}</p>
        <button type="button" onClick={onResolve} className="mt-5 w-full bg-white px-4 py-3 font-bold text-slate-950 transition hover:bg-emerald-100">Resolver tirada</button>
      </section>
    </div>
  );
}

export function InfectGame() {
  const [game, setGame] = useState<GameState>(createInitialGame);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [roll, setRoll] = useState<DiceRoll | null>(null);
  const [appliedModifiers, setAppliedModifiers] = useState<RollModifier[]>([]);

  const drawCard = (state: GameState): GameState => {
    const [card, ...remaining] = state.deck;
    return card ? { ...state, deck: remaining, hand: [...state.hand, card] } : state;
  };

  const startQuiz = (action: PendingAction, pathogen: Pathogen) => setQuiz({ action, question: QUIZ_BY_PATHOGEN[pathogen.name], selected: null });

  const startRoll = () => {
    if (!quiz || quiz.selected === null) return;
    const action = quiz.action;
    const isCorrect = quiz.selected === quiz.question.answer;
    const dice: [number, number] = [rollDie(), rollDie()];
    const diagnosisModifier = { label: isCorrect ? 'Bono diagnóstico' : 'Error diagnóstico', value: isCorrect ? 2 : -1 };
    const explanationLog = isCorrect ? `Diagnóstico correcto: ${quiz.question.explanation}` : `Error diagnóstico: ${quiz.question.explanation}`;
    setQuiz(null);
    setAppliedModifiers([]);

    if (action.type === 'attack') {
      const pathogen = game.pathogens[action.pathogenIndex];
      if (!pathogen || game.actionPoints < 2) return;
      const teamBonus = game.party.filter((member) => member.hero.medicalClass === pathogen.medicalClass).length * 2;
      const modifiers = [
        ...(teamBonus ? [{ label: 'Equipo médico', value: teamBonus }] : []),
        ...(game.boost ? [{ label: 'Habilidad', value: game.boost }] : []),
        diagnosisModifier,
      ];
      setGame((current) => ({ ...current, actionPoints: current.actionPoints - 2, log: [explanationLog, ...current.log].slice(0, 4) }));
      setRoll({
        title: `Ataque: ${pathogen.name}`, dice, modifiers, target: pathogen.target, infectionAt: pathogen.infectionAt,
        successText: '¡ERRADICADO!', missText: 'NO ALCANZÓ', infectionText: '¡INFECCIÓN!',
        resolve: (total) => {
          const won = total >= pathogen.target;
          const infected = total <= pathogen.infectionAt;
          setGame((current) => {
            if (!won) return { ...current, boost: 0, log: [`${pathogen.name}: ${infected ? 'el equipo se infecta' : 'el ataque no alcanzó'}.`, ...current.log].slice(0, 4) };
            const pathogens = [...current.pathogens];
            const replacement = current.pathogenDeck[0];
            if (replacement) pathogens[action.pathogenIndex] = replacement;
            else pathogens.splice(action.pathogenIndex, 1);
            return {
              ...current, boost: 0, kills: current.kills + 1, pathogens,
              pathogenDeck: replacement ? current.pathogenDeck.slice(1) : current.pathogenDeck,
              finished: current.kills + 1 >= 3, log: [`¡Venciste a ${pathogen.name}!`, ...current.log].slice(0, 4),
            };
          });
        },
      });
    } else {
      const member = game.party.find((item) => item.id === action.heroId);
      if (!member || member.used) return;
      setGame((current) => ({ ...current, log: [explanationLog, ...current.log].slice(0, 4) }));
      setRoll({
        title: `Habilidad: ${member.hero.name}`, dice, modifiers: [diagnosisModifier], target: member.hero.target,
        successText: '¡ÉXITO!', missText: '¡FALLO!',
        resolve: (total) => {
          const success = total >= member.hero.target;
          setGame((current) => {
            const party = current.party.map((item) => item.id === member.id ? { ...item, used: true } : item);
            let next: GameState = { ...current, party, log: [`${member.hero.name}: ${success ? 'la habilidad tuvo éxito' : 'la habilidad falló'}.`, ...current.log].slice(0, 4) };
            if (success && member.hero.effect === 'draw') next = drawCard(next);
            if (success && member.hero.effect === 'boost3') next = { ...next, boost: next.boost + 3 };
            if (success && member.hero.effect === 'boost1') next = { ...next, boost: next.boost + 1 };
            return next;
          });
        },
      });
    }
  };

  const applyModifier = (card: Extract<HandCard, { type: 'modifier' }>) => {
    setGame((current) => ({ ...current, hand: current.hand.filter((item) => item.id !== card.id) }));
    setAppliedModifiers((current) => [...current, { label: card.modifier.name, value: card.modifier.value }]);
  };

  const resolveRoll = () => {
    if (!roll) return;
    const total = roll.dice[0] + roll.dice[1] + roll.modifiers.reduce((sum, item) => sum + item.value, 0) + appliedModifiers.reduce((sum, item) => sum + item.value, 0);
    roll.resolve(total);
    setRoll(null);
    setAppliedModifiers([]);
  };

  const playHero = (card: Extract<HandCard, { type: 'hero' }>) => {
    if (game.actionPoints < 1) return;
    setGame((current) => ({ ...current, hand: current.hand.filter((item) => item.id !== card.id), party: [...current.party, { id: card.id, hero: card.hero, used: false }], actionPoints: current.actionPoints - 1, log: [`${card.hero.name} se suma al equipo.`, ...current.log].slice(0, 4) }));
  };

  const draw = () => {
    if (game.actionPoints < 1 || game.hand.length >= 7 || game.deck.length === 0) return;
    setGame((current) => ({ ...drawCard(current), actionPoints: current.actionPoints - 1, log: ['Robaste una carta.', ...current.log].slice(0, 4) }));
  };

  const endTurn = () => setGame((current) => ({
    ...current, turn: current.turn + 1, actionPoints: 3, party: current.party.map((member) => ({ ...member, used: false })),
    log: [`Comienza el turno ${current.turn + 1}.`, ...current.log].slice(0, 4),
  }));

  const beginAttack = (pathogenIndex: number) => {
    const pathogen = game.pathogens[pathogenIndex];
    if (pathogen && game.actionPoints >= 2 && !game.finished) startQuiz({ type: 'attack', pathogenIndex }, pathogen);
  };

  const beginAbility = (member: HeroInPlay) => {
    if (member.used || game.finished) return;
    const pathogen = game.pathogens.find((item) => item.medicalClass === member.hero.medicalClass) ?? game.pathogens[0];
    if (pathogen) startQuiz({ type: 'ability', heroId: member.id }, pathogen);
  };

  const canAct = !game.finished && !quiz && !roll;

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[#04100a] text-slate-100">
      <svg aria-hidden="true" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 z-0 h-full w-full text-lime-300 opacity-25 [filter:drop-shadow(0_0_4px_currentColor)]">
        <g fill="rgba(166,226,46,.13)" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <g transform="translate(60 50) scale(.8)"><circle r="22" /><circle r="13" strokeDasharray="1 5" strokeWidth="3" />{Array.from({ length: 14 }, (_, index) => { const angle = index * .4488; const x = Math.cos(angle); const y = Math.sin(angle); return <g key={index}><path d={`M${(x * 22).toFixed(1)} ${(y * 22).toFixed(1)}L${(x * 30).toFixed(1)} ${(y * 30).toFixed(1)}`} /><circle cx={(x * 34).toFixed(1)} cy={(y * 34).toFixed(1)} r="3" /></g>; })}</g>
          <g transform="translate(290 40) rotate(8) scale(.9)">{Array.from({ length: 7 }, (_, index) => <circle key={index} cx={index * 12} cy={(Math.sin(index) * 5).toFixed(1)} r="5" />)}</g>
          <g transform="translate(350 120) rotate(-30) scale(.7)"><rect x="-40" y="-16" width="80" height="32" rx="16" /></g>
          <g transform="translate(40 170) scale(.9)">{[-14, -3, 10, 4, -10].map((x, index) => <circle key={index} cx={x} cy={[6, 15, 9, -6, 0][index]} r="7" />)}</g>
          <g transform="translate(110 190) rotate(40) scale(.8)">{[-14, -3, 10, 4, -10].map((x, index) => <circle key={index} cx={x} cy={[6, 15, 9, -6, 0][index]} r="7" />)}</g>
          <g transform="translate(330 260)"><path d="M-30 0c0-18 18-26 30-20s32 4 30 22-14 26-30 24-30-8-30-26z" />{[[-8, -4], [8, 6], [10, -8], [-14, 10]].map(([x, y], index) => <circle key={index} cx={x} cy={y} r="3" />)}</g>
          <g transform="translate(150 320) rotate(-25) scale(.8)"><rect x="-40" y="-16" width="80" height="32" rx="16" /><rect x="-26" y="-6" width="52" height="12" rx="6" strokeDasharray="1 5" strokeWidth="3" />{Array.from({ length: 9 }, (_, index) => <path key={index} d={`M${-32 + index * 8} -16v-7M${-32 + index * 8} 16v7`} />)}</g>
          <g transform="translate(260 330) rotate(25) scale(.7)"><rect x="-40" y="-16" width="80" height="32" rx="16" /></g>
          <g transform="translate(60 300) rotate(70) scale(.7)">{Array.from({ length: 6 }, (_, index) => <circle key={index} cx={index * 12} cy={(Math.sin(index) * 5).toFixed(1)} r="5" />)}</g>
          <g transform="translate(220 230) rotate(-60) scale(.6)"><rect x="-40" y="-16" width="80" height="32" rx="16" /></g>
          <g transform="translate(310 480) scale(1.1)"><circle r="44" /><circle r="34" strokeDasharray="1 7" strokeWidth="4" /><circle r="23" strokeDasharray="1 7" strokeWidth="4" /><circle r="11" strokeDasharray="1 6" strokeWidth="4" /></g>
          <g transform="translate(50 520) rotate(-32) scale(1.15)"><rect x="-40" y="-16" width="80" height="32" rx="16" /><rect x="-26" y="-6" width="52" height="12" rx="6" strokeDasharray="1 5" strokeWidth="3" />{Array.from({ length: 9 }, (_, index) => <path key={index} d={`M${-32 + index * 8} -16v-7M${-32 + index * 8} 16v7`} />)}</g>
          <g transform="translate(160 660) rotate(20)"><rect x="-40" y="-16" width="80" height="32" rx="16" /><rect x="-26" y="-6" width="52" height="12" rx="6" strokeDasharray="1 5" strokeWidth="3" />{Array.from({ length: 9 }, (_, index) => <path key={index} d={`M${-32 + index * 8} -16v-7M${-32 + index * 8} 16v7`} />)}</g>
          <g transform="translate(340 680) scale(.9)"><circle r="22" /><circle r="13" strokeDasharray="1 5" strokeWidth="3" />{Array.from({ length: 14 }, (_, index) => { const angle = index * .4488; const x = Math.cos(angle); const y = Math.sin(angle); return <g key={index}><path d={`M${(x * 22).toFixed(1)} ${(y * 22).toFixed(1)}L${(x * 30).toFixed(1)} ${(y * 30).toFixed(1)}`} /><circle cx={(x * 34).toFixed(1)} cy={(y * 34).toFixed(1)} r="3" /></g>; })}</g>
          <g transform="translate(250 610) rotate(-50) scale(.8)"><rect x="-40" y="-16" width="80" height="32" rx="16" /></g>
          <g transform="translate(120 430) rotate(-20) scale(.7)"><rect x="-40" y="-16" width="80" height="32" rx="16" /></g>
          <g transform="translate(360 570) scale(.8)">{[-14, -3, 10, 4, -10].map((x, index) => <circle key={index} cx={x} cy={[6, 15, 9, -6, 0][index]} r="7" />)}</g>
          <g transform="translate(200 760) rotate(-10) scale(.9)">{Array.from({ length: 8 }, (_, index) => <circle key={index} cx={index * 12} cy={(Math.sin(index) * 5).toFixed(1)} r="5" />)}</g>
        </g>
      </svg>
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center border border-emerald-300/30 bg-emerald-300/10 text-emerald-200"><Stethoscope className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Guardia de infectología</p><h1 className="text-lg font-black">INFECT</h1></div></div>
        <button type="button" onClick={() => { setGame(createInitialGame()); setQuiz(null); setRoll(null); setAppliedModifiers([]); }} className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10" aria-label="Reiniciar juego"><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">Reiniciar</span></button>
      </header>

      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
        <div className="mx-auto flex max-w-6xl flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-sm"><span className="font-bold text-white">Turno {game.turn}</span><span className="text-slate-300">Puntos de acción <b className="ml-1 text-emerald-300">{game.actionPoints}/3</b></span><span className="text-slate-300">Erradicados <b className="ml-1 text-rose-300">{game.kills}/3</b></span></div>

          {game.finished && <section className="border border-emerald-300/30 bg-emerald-300/10 p-4 text-center" aria-live="polite"><h2 className="text-xl font-black text-emerald-200">¡Guardia ganada!</h2><p className="mt-1 text-sm text-slate-200">El equipo erradicó tres patógenos.</p></section>}

          {quiz && <section className="border border-amber-300/40 bg-amber-300/10 p-4" aria-labelledby="clinical-quiz-title">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-200">Quiz clínico · {quiz.action.type === 'attack' ? 'Antes del ataque' : 'Antes de la habilidad'}</p>
            <h2 id="clinical-quiz-title" className="mt-2 text-base font-bold text-white">{quiz.question.question}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">{quiz.question.options.map((option, index) => <button key={option} type="button" disabled={quiz.selected !== null} onClick={() => setQuiz((current) => current ? { ...current, selected: index } : current)} className={`border px-3 py-2 text-left text-sm transition disabled:cursor-default ${quiz.selected === index ? index === quiz.question.answer ? 'border-emerald-300 bg-emerald-300/15 text-emerald-100' : 'border-rose-300 bg-rose-300/15 text-rose-100' : 'border-white/15 bg-slate-950/40 text-slate-200 hover:bg-white/10'}`}>{option}</button>)}</div>
            {quiz.selected !== null && <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-200" aria-live="polite">{quiz.selected === quiz.question.answer ? <><b className="text-emerald-300">Bono Diagnóstico +2.</b> {quiz.question.explanation}</> : <><b className="text-rose-300">Error diagnóstico −1.</b> {quiz.question.explanation}</>}</p><button type="button" onClick={startRoll} className="shrink-0 bg-amber-300 px-4 py-2 font-bold text-slate-950 hover:bg-amber-200">Tirar 2d6</button></div>}
          </section>}

          <section aria-labelledby="pathogens-title">
            <div className="mb-2 flex items-center justify-between gap-3"><h2 id="pathogens-title" className="text-sm font-black uppercase tracking-wider text-rose-200">Patógenos activos</h2><span className="text-xs text-slate-400">Ataque: 2 PA</span></div>
            <div className="flex flex-row items-stretch justify-start gap-3 overflow-x-auto pb-2 md:justify-center">
              {game.pathogens.map((pathogen, index) => <article key={`${pathogen.name}-${index}`} className={`flex min-h-[310px] w-[210px] shrink-0 flex-col border bg-slate-900/95 p-3 ${CLASS_COLORS[pathogen.medicalClass]}`}>
                <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-tight">{pathogen.name}</h3><span className="shrink-0 text-[10px] font-bold uppercase">{pathogen.medicalClass}</span></div>
                <div className="mt-3 border border-white/10 bg-black/20 p-2 text-rose-200"><MicrobeIllustration kind={pathogen.microbe} label={pathogen.name} /></div>
                <p className="mt-2 text-xs text-slate-300">Requisito: {pathogen.requirement}</p><p className="mt-1 text-xs text-slate-300">Objetivo: <b className="text-white">{pathogen.target}+</b> · infección con {pathogen.infectionAt} o menos</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{pathogen.effect}</p><button type="button" disabled={!canAct || game.actionPoints < 2} onClick={() => beginAttack(index)} className="mt-auto w-full border border-rose-300/50 px-3 py-2 text-xs font-bold text-rose-100 hover:bg-rose-300/10 disabled:cursor-not-allowed disabled:opacity-40">Atacar · 2 PA</button>
              </article>)}
              {game.pathogens.length === 0 && <p className="py-4 text-sm text-slate-400">No quedan patógenos activos.</p>}
            </div>
          </section>

          <section aria-labelledby="team-title">
            <div className="mb-2 flex items-center justify-between gap-3"><h2 id="team-title" className="text-sm font-black uppercase tracking-wider text-sky-200">Equipo médico</h2><span className="text-xs text-slate-400">Sinergia: +2 por especialista compatible</span></div>
            <div className="flex flex-row justify-start gap-3 overflow-x-auto pb-2 md:justify-center">
              <article className="flex min-h-[250px] w-[190px] shrink-0 flex-col border border-white/15 bg-slate-900 p-3"><div className="flex flex-col items-center gap-3 text-center"><HeartPulse className="h-9 w-9 text-emerald-300" /><h3 className="font-bold">Líder de Servicio</h3></div><p className="mt-4 text-xs text-slate-400">Coordina diagnóstico y ataque. Bono acumulado: +{game.boost}.</p></article>
              {game.party.map((member) => <article key={member.id} className={`flex min-h-[250px] w-[190px] shrink-0 flex-col border bg-slate-900 p-3 ${CLASS_COLORS[member.hero.medicalClass]}`}>
                <div className="flex items-start justify-between gap-2"><div><h3 className="font-bold leading-tight">{member.hero.name}</h3><p className="mt-1 text-[10px] uppercase text-slate-400">{MEDICAL_CLASSES[member.hero.medicalClass]}</p></div><span className="text-xs font-bold text-slate-300">{member.hero.target}+</span></div>
                <p className="mt-2 text-xs text-slate-300">Efecto: {member.hero.effectText}</p>{member.equipment && <span className="mt-2 inline-flex items-center gap-1 border border-emerald-300/30 bg-emerald-300/10 px-2 py-1 text-[10px] font-bold text-emerald-200"><Pill className="h-3 w-3" />{member.equipment}</span>}
                <button type="button" disabled={!canAct || member.used} onClick={() => beginAbility(member)} className="mt-auto w-full border border-sky-300/40 px-3 py-2 text-xs font-bold text-sky-100 hover:bg-sky-300/10 disabled:cursor-not-allowed disabled:opacity-40">{member.used ? 'Habilidad usada' : 'Activar · quiz + 2d6'}</button>
              </article>)}
              {game.party.length === 0 && <p className="self-center py-4 text-sm text-slate-400">Bajá héroes desde tu mano para formar el equipo.</p>}
            </div>
          </section>

          <section aria-labelledby="hand-title" className="border-t border-white/10 pt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 id="hand-title" className="text-sm font-black uppercase tracking-wider text-amber-200">Mano de cartas</h2><span className="text-xs text-slate-400">{game.hand.length}/7 cartas</span></div>
            <div className="flex flex-row items-stretch gap-3 overflow-x-auto pb-2">
              {game.hand.map((card) => <article key={card.id} className="flex h-[290px] w-[190px] shrink-0 flex-col border border-white/10 bg-slate-900/95 p-3">
                <span className="grid h-20 shrink-0 place-items-center border border-white/10 bg-black/20 text-emerald-200">{card.type === 'hero' ? <Stethoscope className="h-10 w-10" /> : <Dices className="h-10 w-10 text-lime-300" />}</span>
                <div className="mt-3 min-h-0 flex-1"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{card.type === 'hero' ? `Héroe · ${MEDICAL_CLASSES[card.hero.medicalClass]}` : 'Modificador clínico'}</span><h3 className="mt-1 break-words text-sm font-bold leading-tight text-white">{card.type === 'hero' ? card.hero.name : card.modifier.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{card.type === 'hero' ? `${card.hero.effectText}. Tirada objetivo ${card.hero.target}+.` : `${card.modifier.description}. Valor ${card.modifier.value > 0 ? '+' : ''}${card.modifier.value}. Se aplica durante una tirada.`}</p>
                </div>
                {card.type === 'hero' && <button type="button" disabled={!canAct || game.actionPoints < 1} onClick={() => playHero(card)} className="mt-2 w-full border border-emerald-300/40 px-2 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-40">Bajar · 1 PA</button>}
                {card.type === 'modifier' && <span className="mt-2 border border-lime-300/30 px-2 py-2 text-center text-xs font-semibold text-lime-200">Reactiva · 0 PA</span>}
              </article>)}
              {game.hand.length === 0 && <p className="py-3 text-sm text-slate-400">La mano está vacía.</p>}
            </div>
          </section>

          <footer className="flex flex-wrap justify-center gap-2 border-t border-white/10 pt-4"><button type="button" disabled={!canAct || game.actionPoints < 1 || game.hand.length >= 7 || game.deck.length === 0} onClick={draw} className="border border-white/20 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40">Robar · 1 PA</button><button type="button" disabled={!canAct} onClick={endTurn} className="bg-emerald-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-200 disabled:opacity-40">Terminar turno</button></footer>
          <aside className="border-t border-white/10 pt-3" aria-label="Registro de la guardia"><p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Registro</p><div className="space-y-1">{game.log.map((entry, index) => <p key={`${entry}-${index}`} className="text-xs text-slate-400">{entry}</p>)}</div></aside>
        </div>
      </div>
      {roll && <DiceModal roll={roll} hand={game.hand} applied={appliedModifiers} onApply={applyModifier} onResolve={resolveRoll} />}
    </div>
  );
}