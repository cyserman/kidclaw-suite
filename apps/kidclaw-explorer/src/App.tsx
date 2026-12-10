/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Volume2, Sparkles, BookOpen, Calculator, Globe, Star, RotateCcw, ChevronLeft, Library, Gamepad2, Info, Hammer, Wand2, Users, Award } from 'lucide-react';
import { Stage, Layer, Circle, Rect, Text as KonvaText } from 'react-konva';
import MarbleRunBuilder from './components/MarbleRunBuilder';
import GameStudio from './components/GameStudio';
import { speak, playSfx } from '../../../shared/audio-tts';
import { TurnFairness, Turn, KID_NAMES, BOTH_KIDS } from '../../../shared/engine/turnFairness';
import { proxyRequest } from '../../../shared/engine/proxyClient';
import {
  Subject,
  CURRICULUM_CARDS,
  PHONICS_DICTIONARY,
  PhonicsEntry,
  getOfflineQuiz,
  getOfflineChatReply,
  loadProgress,
  recordStar,
  ProgressState,
  TRIP_SIGNOFF,
} from '../../../shared/engine/curriculumEngine';

// --- Types ---
type Mode = 'home' | 'quiz' | 'chat' | 'games' | 'library' | 'phonics' | 'marble-run' | 'game-studio';

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

const SUBJECTS: { name: Subject; icon: React.ReactNode; color: string }[] = [
  { name: 'Geography', icon: <Globe className="w-6 h-6" />, color: 'bg-blue-500' },
  { name: 'Stars', icon: <Star className="w-6 h-6" />, color: 'bg-purple-500' },
  { name: 'Math', icon: <Calculator className="w-6 h-6" />, color: 'bg-emerald-500' },
  { name: 'Phonics', icon: <BookOpen className="w-6 h-6" />, color: 'bg-orange-500' },
  { name: 'Physics', icon: <Sparkles className="w-6 h-6" />, color: 'bg-pink-500' },
];

const SAFE_QUICK_QUESTIONS = [
  "How do you sound out CAT?",
  "What is Gravity?",
  "Tell me about Mars!",
  "What is 3 cars plus 3 cars?",
  "How many continents are on Earth?",
  "How do we clap the big word Friction?",
];

const turnFairness = new TurnFairness(['KID1', 'KID2', 'TEAM']);

const TURN_LABELS: Record<Turn, string> = {
  KID1: `${KID_NAMES.KID1}'s Turn`,
  KID2: `${KID_NAMES.KID2}'s Turn`,
  TEAM: 'Twin Team Turn',
};

// --- Components ---

const DrivingQuizGame = ({
  question,
  onAnswer,
  onNewQuestion,
}: {
  question: QuizQuestion;
  onAnswer: (index: number) => void;
  onNewQuestion: () => void;
}) => {
  const [carX, setCarX] = useState(0);
  const [blocks, setBlocks] = useState<{ id: number; text: string; x: number; y: number; index: number }[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [isNanoMode, setIsNanoMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 600 });
  const requestRef = useRef<number>(null);

  useEffect(() => {
    if (containerRef.current) {
      const w = containerRef.current.offsetWidth;
      const h = containerRef.current.offsetHeight;
      setDimensions({ width: w, height: h });
      setCarX(w / 2 - 30);

      const newBlocks = question.options.map((opt, i) => ({
        id: i,
        text: opt,
        x: (w / 4) * i + (w / 8) - 40,
        y: -100,
        index: i,
      }));
      setBlocks(newBlocks);
    }
  }, [question]);

  const animate = () => {
    setBlocks((prev) => {
      const speed = isNanoMode ? 7 : 3;
      const next = prev.map((b) => ({ ...b, y: b.y + speed }));

      const carY = dimensions.height - 120;
      const hitBlock = next.find(
        (b) => b.y + 60 > carY && b.y < carY + 100 && Math.abs(b.x + 40 - (carX + 30)) < 50
      );

      if (hitBlock && !gameOver) {
        setGameOver(true);
        onAnswer(hitBlock.index);
        return next;
      }

      if (next.every((b) => b.y > dimensions.height) && !gameOver) {
        return next.map((b) => ({ ...b, y: -100 }));
      }

      return next;
    });
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [dimensions, gameOver, isNanoMode, carX]);

  const handleMove = (e: any) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    if (pos) setCarX(pos.x - 30);
  };

  const toggleNano = () => {
    const next = !isNanoMode;
    setIsNanoMode(next);
    if (next) {
      playSfx('vroom');
      speak("NanoClaw Turbo Mode Activated! Zoom zoom!");
    } else {
      playSfx('boop');
    }
  };

  return (
    <div ref={containerRef} className="w-full h-[600px] glass-dark rounded-3xl overflow-hidden relative cursor-none">
      <Stage width={dimensions.width} height={dimensions.height} onMouseMove={handleMove} onTouchMove={handleMove}>
        <Layer>
          {[1, 2, 3].map((i) => (
            <Rect
              key={i}
              x={(dimensions.width / 4) * i}
              y={0}
              width={4}
              height={dimensions.height}
              fill={isNanoMode ? "rgba(0,255,255,0.4)" : "rgba(255,255,255,0.2)"}
              dash={[20, 20]}
            />
          ))}

          <Rect x={0} y={0} width={dimensions.width} height={100} fill="rgba(0,0,0,0.5)" />
          <KonvaText
            text={question.question}
            x={20}
            y={24}
            width={dimensions.width - 40}
            align="center"
            fill="white"
            fontSize={22}
            fontStyle="bold"
          />

          {blocks.map((b) => (
            <React.Fragment key={b.id}>
              <Rect
                x={b.x}
                y={b.y}
                width={80}
                height={60}
                fill={
                  gameOver
                    ? b.index === question.correctAnswer
                      ? '#10b981'
                      : '#ef4444'
                    : isNanoMode
                      ? '#06b6d4'
                      : '#3b82f6'
                }
                cornerRadius={10}
                shadowBlur={10}
                stroke="white"
                strokeWidth={2}
              />
              <KonvaText
                text={b.text}
                x={b.x + 4}
                y={b.y + 18}
                width={72}
                align="center"
                fill="white"
                fontSize={13}
                fontStyle="bold"
              />
            </React.Fragment>
          ))}

          <Rect
            x={carX}
            y={dimensions.height - 120}
            width={60}
            height={100}
            fill={isNanoMode ? "#06b6d4" : "#f43f5e"}
            cornerRadius={12}
            shadowBlur={20}
            shadowColor={isNanoMode ? "#06b6d4" : "#f43f5e"}
          />
          <Rect x={carX + 10} y={dimensions.height - 110} width={40} height={25} fill="#94a3b8" cornerRadius={4} />
          <Rect x={carX + 10} y={dimensions.height - 60} width={40} height={15} fill="#94a3b8" cornerRadius={4} />
          <Circle
            x={carX + 15}
            y={dimensions.height - 115}
            radius={5}
            fill={isNanoMode ? "#00ffff" : "#fef08a"}
            shadowBlur={10}
            shadowColor={isNanoMode ? "cyan" : "yellow"}
          />
          <Circle
            x={carX + 45}
            y={dimensions.height - 115}
            radius={5}
            fill={isNanoMode ? "#00ffff" : "#fef08a"}
            shadowBlur={10}
            shadowColor={isNanoMode ? "cyan" : "yellow"}
          />

          {gameOver && (
            <KonvaText
              text={isNanoMode ? "NANO SMASHED!" : "SMASHED!"}
              x={0}
              y={dimensions.height / 2}
              width={dimensions.width}
              align="center"
              fill="white"
              fontSize={52}
              fontStyle="bold"
              shadowBlur={20}
            />
          )}
        </Layer>
      </Stage>

      <div className="absolute top-28 right-4">
        <button
          onClick={toggleNano}
          className={`p-4 rounded-full glass transition-all ${isNanoMode ? 'bg-cyan-500 border-cyan-400' : 'hover:bg-white/20'}`}
        >
          <Sparkles className={`w-8 h-8 mx-auto ${isNanoMode ? 'text-white animate-spin' : 'text-cyan-400'}`} />
          <span className="text-[10px] block font-bold uppercase mt-1">Nano Power</span>
        </button>
      </div>

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <button
            onClick={() => {
              playSfx('boop');
              setGameOver(false);
              onNewQuestion();
            }}
            className="glass px-12 py-6 rounded-full text-3xl font-bold hover:bg-white/30 transition-all"
          >
            Next Race! 🏎️
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState<Mode>('home');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
  const [gameQuestion, setGameQuestion] = useState<QuizQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [micUnsupported, setMicUnsupported] = useState(false);
  const [activeTurn, setActiveTurn] = useState<Turn>(() => turnFairness.next());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [activePhonicsCategory, setActivePhonicsCategory] = useState<string>('All');

  useEffect(() => {
    speak(`Hey ${BOTH_KIDS}! What do you want to learn today?`);
  }, []);

  const cycleTurn = (): Turn => {
    const next = turnFairness.next();
    setActiveTurn(next);
    return next;
  };

  const applyQuizQuestion = (data: QuizQuestion, isGame: boolean) => {
    if (isGame) {
      setGameQuestion(data);
    } else {
      setQuizQuestion(data);
      setMode('quiz');
    }
    const optionsText = data.options.map((opt: string, i: number) => `${i + 1}. ${opt}`).join(". ");
    speak(`${data.question}. Your choices are: ${optionsText}`);
  };

  const generateQuiz = async (subject: Subject, isGame: boolean = false) => {
    playSfx('boop');
    setIsLoading(true);
    setFeedback(null);
    const turn = cycleTurn();

    try {
      const data = await proxyRequest<QuizQuestion>({
        path: '/api/quiz',
        body: { subject, turn },
      });
      if (data && typeof data.question === 'string' && Array.isArray(data.options)) {
        applyQuizQuestion(data, isGame);
      } else {
        throw new Error('Invalid quiz format');
      }
    } catch {
      // 100% Offline-first fallback using bundled curriculum quizzes
      const offline = getOfflineQuiz(subject);
      applyQuizQuestion(offline, isGame);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChat = async (input: string) => {
    playSfx('boop');
    setMode('chat');
    setIsLoading(true);
    const turn = cycleTurn();
    const newHistory = [...chatHistory, { role: 'user' as const, text: input }];
    setChatHistory(newHistory);

    try {
      const { reply } = await proxyRequest<{ reply: string }>({
        path: '/api/chat',
        body: { message: input, turn },
      });
      const text = reply || getOfflineChatReply(input, turn);
      setChatHistory([...newHistory, { role: 'model', text }]);
      speak(text);
    } catch {
      const offlineReply = getOfflineChatReply(input, turn);
      setChatHistory([...newHistory, { role: 'model', text: offlineReply }]);
      speak(offlineReply);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    playSfx('boop');
    setMode('chat');

    if (!('webkitSpeechRecognition' in window)) {
      setMicUnsupported(true);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      handleChat(transcript);
    };

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleAnswer = (index: number) => {
    const currentQuestion = mode === 'games' ? gameQuestion : quizQuestion;
    if (!currentQuestion) return;

    const subject = selectedSubject || 'Physics';

    if (index === currentQuestion.correctAnswer) {
      playSfx('ding');
      const updated = recordStar(subject, activeTurn);
      setProgress(updated);
      const who = activeTurn === 'TEAM' ? 'Team' : KID_NAMES[activeTurn];
      const msg = `Great job, ${who}! That's right! You earned a star!`;
      setFeedback(msg);
      speak(msg);
      if (mode !== 'games') {
        setTimeout(() => generateQuiz(subject), 2200);
      }
    } else {
      playSfx('tryAgain');
      setFeedback("Not quite! Let's try again.");
      speak("Not quite! Let's try again.");
    }
  };

  const soundOutWord = (entry: PhonicsEntry) => {
    playSfx('boop');
    const updated = recordStar('Phonics', activeTurn);
    setProgress(updated);
    const rhymePart = entry.rhymes.length ? ` Rhymes with ${entry.rhymes.join(', ')}.` : '';
    speak(`${entry.word}. ${entry.phonetic}. ${entry.soundRule}${rhymePart}`);
  };

  const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-3xl p-8 ${className}`}
    >
      {children}
    </motion.div>
  );

  const phonicsCategories = ['All', 'Letter Sounds', 'CVC Blending', 'Digraphs', 'Blends', 'Nano-Dictionary'];
  const filteredPhonics =
    activePhonicsCategory === 'All'
      ? PHONICS_DICTIONARY
      : PHONICS_DICTIONARY.filter((p) => p.category === activePhonicsCategory);

  return (
    <div className="relative z-10 p-6 md:p-12 max-w-5xl mx-auto font-sans">
      <div className="bg-blob bg-blue-600 top-[-10%] left-[-10%]" />
      <div className="bg-blob bg-purple-600 bottom-[-10%] right-[-10%]" />

      <header className="flex flex-col items-center gap-6 mb-10">
        {/* Twin Turn-Fairness & Star Progress Bar */}
        <div className="w-full flex flex-wrap items-center justify-between gap-4 glass-dark px-6 py-3 rounded-3xl">
          <button
            onClick={() => {
              playSfx('boop');
              const next = cycleTurn();
              speak(`${TURN_LABELS[next]}!`);
            }}
            className="glass px-5 py-3 rounded-2xl flex items-center gap-3 hover:bg-white/20 transition-colors"
          >
            <Users className="w-6 h-6 text-cyan-400" />
            <div className="text-left">
              <span className="text-xs uppercase tracking-wider text-white/60 block">Tap to Switch Turn</span>
              <span className="text-lg font-display font-bold text-cyan-300">{TURN_LABELS[activeTurn]}</span>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
              <span className="text-sm font-bold text-blue-300">{KID_NAMES.KID1}: ⭐ {progress.byTurn.KID1}</span>
            </div>
            <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
              <span className="text-sm font-bold text-emerald-300">{KID_NAMES.KID2}: ⭐ {progress.byTurn.KID2}</span>
            </div>
            <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-bold text-amber-300">Total: {progress.totalStars}</span>
            </div>
          </div>
        </div>

        {/* Navigation Pill Bar */}
        <div className="flex flex-wrap justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            className={`glass rounded-full p-5 flex items-center gap-3 transition-all duration-300 ${isListening ? 'bg-red-500/40 border-red-400' : 'hover:bg-white/30'}`}
          >
            <div className={`p-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}>
              {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">
              {isListening ? "Listening..." : "Ask KidClaw"}
            </span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSfx('boop');
              setMode('phonics');
            }}
            className="glass rounded-full p-5 flex items-center gap-3 hover:bg-white/30"
          >
            <div className="p-3 rounded-full bg-amber-500">
              <BookOpen className="w-7 h-7" />
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">Sound It Out</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setMode('games');
              setSelectedSubject('Physics');
              generateQuiz('Physics', true);
            }}
            className="glass rounded-full p-5 flex items-center gap-3 hover:bg-white/30"
          >
            <div className="p-3 rounded-full bg-pink-500">
              <Gamepad2 className="w-7 h-7" />
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">Smash Race</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSfx('boop');
              setMode('library');
            }}
            className="glass rounded-full p-5 flex items-center gap-3 hover:bg-white/30"
          >
            <div className="p-3 rounded-full bg-orange-500">
              <Library className="w-7 h-7" />
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">Library</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSfx('boop');
              setMode('marble-run');
            }}
            className="glass rounded-full p-5 flex items-center gap-3 hover:bg-white/30"
          >
            <div className="p-3 rounded-full bg-indigo-500">
              <Hammer className="w-7 h-7" />
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">Builder</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playSfx('boop');
              setMode('game-studio');
            }}
            className="glass rounded-full p-5 flex items-center gap-3 hover:bg-white/30"
          >
            <div className="p-3 rounded-full bg-cyan-500">
              <Wand2 className="w-7 h-7" />
            </div>
            <span className="text-lg font-display font-bold tracking-wide pr-3 hidden md:inline">Arcade</span>
          </motion.button>
        </div>

        <h1 className="text-3xl md:text-5xl font-display font-bold text-center text-glow">
          {mode === 'home'
            ? "What do you want to learn today?"
            : mode === 'phonics'
              ? 'KidClaw & NanoClaw Sound-It-Out Dictionary'
              : mode.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
        </h1>
      </header>

      <main>
        <AnimatePresence mode="wait">
          {mode === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {SUBJECTS.map((sub) => (
                <motion.button
                  key={sub.name}
                  whileHover={{ scale: 1.02, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedSubject(sub.name);
                    generateQuiz(sub.name);
                  }}
                  className="glass rounded-3xl p-8 flex items-center justify-between gap-6 text-left hover:bg-white/30 transition-colors group"
                >
                  <div className="flex items-center gap-6">
                    <div className={`p-5 rounded-2xl ${sub.color} shadow-lg group-hover:scale-110 transition-transform`}>
                      {sub.icon}
                    </div>
                    <div>
                      <h3 className="text-2xl font-display font-bold mb-1">{sub.name}</h3>
                      <p className="text-white/70 text-sm">Let&apos;s explore {sub.name.toLowerCase()}!</p>
                    </div>
                  </div>
                  <div className="glass-dark px-4 py-2 rounded-2xl text-center">
                    <span className="text-lg font-display font-bold text-amber-300">
                      ⭐ {progress.bySubject[sub.name] || 0}
                    </span>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}

          {mode === 'phonics' && (
            <motion.div key="phonics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      playSfx('boop');
                      setMode('home');
                    }}
                    className="glass p-4 rounded-full hover:bg-white/30"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <h2 className="text-2xl font-display font-bold">Tap Any Word to Sound It Out! 🔊</h2>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {phonicsCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      playSfx('boop');
                      setActivePhonicsCategory(cat);
                    }}
                    className={`px-5 py-3 rounded-2xl font-display font-bold transition-all ${
                      activePhonicsCategory === cat ? 'bg-amber-500 text-white' : 'glass hover:bg-white/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredPhonics.map((entry) => (
                  <motion.button
                    key={entry.word}
                    whileHover={{ y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => soundOutWord(entry)}
                    className="glass-dark rounded-3xl p-6 text-left hover:bg-white/10 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="px-4 py-2 rounded-xl bg-amber-500/30 border border-amber-400/40 text-amber-300 font-display font-bold text-lg">
                        Letter {entry.letter}
                      </span>
                      <span className="text-xs font-display uppercase tracking-widest text-cyan-300">
                        {entry.category}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-3xl font-display font-bold mb-1 flex items-center gap-3">
                        {entry.word}
                        <Volume2 className="w-6 h-6 text-amber-400" />
                      </h3>
                      <p className="text-xl font-bold text-cyan-300 mb-2">{entry.phonetic}</p>
                      <p className="text-white/80 text-base">{entry.soundRule}</p>
                    </div>
                    {entry.rhymes.length > 0 && (
                      <div className="text-sm text-emerald-300 font-medium">
                        🎵 Rhymes with: {entry.rhymes.join(', ')}
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {mode === 'games' && (
            <motion.div key="games" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      playSfx('boop');
                      setMode('home');
                    }}
                    className="glass p-4 rounded-full hover:bg-white/30"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <h2 className="text-2xl font-display font-bold">Smash the Answer! 🏎️</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUBJECTS.map((s) => (
                    <button
                      key={s.name}
                      onClick={() => {
                        setSelectedSubject(s.name);
                        generateQuiz(s.name, true);
                      }}
                      className={`px-4 py-2 rounded-2xl font-bold text-sm ${
                        selectedSubject === s.name ? s.color : 'glass hover:bg-white/20'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
              {isLoading && !gameQuestion ? (
                <div className="h-[600px] glass-dark rounded-3xl flex items-center justify-center">
                  <div className="text-2xl animate-pulse">Preparing the track...</div>
                </div>
              ) : gameQuestion ? (
                <DrivingQuizGame
                  question={gameQuestion}
                  onAnswer={handleAnswer}
                  onNewQuestion={() => generateQuiz(selectedSubject || 'Physics', true)}
                />
              ) : null}
              <p className="text-center text-white/70">Move your finger to steer the car into the right block!</p>
            </motion.div>
          )}

          {mode === 'marble-run' && (
            <motion.div key="marble-run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSfx('boop');
                    setMode('home');
                  }}
                  className="glass p-4 rounded-full hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">Marble Run Builder! 🏗️</h2>
              </div>
              <MarbleRunBuilder />
            </motion.div>
          )}

          {mode === 'game-studio' && (
            <motion.div key="game-studio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSfx('boop');
                    setMode('home');
                  }}
                  className="glass p-4 rounded-full hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">KidClaw Mini-Game Arcade! ✨</h2>
              </div>
              <GameStudio />
            </motion.div>
          )}

          {mode === 'library' && (
            <motion.div key="library" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSfx('boop');
                    setMode('home');
                  }}
                  className="glass p-4 rounded-full hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-display font-bold">KidClaw&apos;s Knowledge Base (25 Discovery Cards)</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CURRICULUM_CARDS.map((fact, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      playSfx('boop');
                      speak(`${fact.title}. ${fact.content}`);
                    }}
                    className="glass-dark rounded-3xl p-6 text-left cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-white/10">
                          <Info className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-display uppercase tracking-widest text-white/50">{fact.subject}</span>
                      </div>
                      <Volume2 className="w-5 h-5 text-cyan-400" />
                    </div>
                    <h3 className="text-xl font-display font-bold mb-2">{fact.title}</h3>
                    <p className="text-white/80">{fact.content}</p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {mode === 'quiz' && quizQuestion && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      playSfx('boop');
                      setMode('home');
                    }}
                    className="glass p-4 rounded-full hover:bg-white/30"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <span className="text-white/80 font-display uppercase tracking-widest text-sm">
                    Quiz Mode: {selectedSubject} ({TURN_LABELS[activeTurn]})
                  </span>
                </div>
              </div>

              <GlassCard className="text-center">
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-12 leading-tight">
                  {quizQuestion.question}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quizQuestion.options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleAnswer(index)}
                      className="glass-dark rounded-2xl p-6 text-xl font-medium flex items-center gap-6 hover:bg-white/10 transition-colors text-left"
                    >
                      <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-display font-bold">
                        {index + 1}
                      </span>
                      {option}
                    </motion.button>
                  ))}
                </div>

                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-8 text-2xl font-bold ${feedback.includes('Great') ? 'text-emerald-400' : 'text-orange-400'}`}
                  >
                    {feedback}
                  </motion.div>
                )}
              </GlassCard>

              <div className="flex justify-center gap-4">
                <button
                  onClick={() => generateQuiz(selectedSubject || 'Geography')}
                  className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30 font-bold"
                >
                  <RotateCcw className="w-5 h-5" /> New Question
                </button>
                <button
                  onClick={() => {
                    playSfx('boop');
                    speak(`${quizQuestion.question}. Your choices are: ${quizQuestion.options.join(", ")}`);
                  }}
                  className="glass px-8 py-4 rounded-full flex items-center gap-2 hover:bg-white/30 font-bold"
                >
                  <Volume2 className="w-5 h-5" /> Repeat
                </button>
              </div>
            </motion.div>
          )}

          {mode === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSfx('boop');
                    setMode('home');
                  }}
                  className="glass p-4 rounded-full hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="text-white/80 font-display uppercase tracking-widest text-sm">
                  Talking with KidClaw ({TURN_LABELS[activeTurn]})
                </span>
              </div>

              {micUnsupported && (
                <div className="glass-dark rounded-2xl p-4 text-amber-300 text-base font-medium">
                  Voice microphone isn&apos;t active on this device — tap any big question card below to talk with KidClaw!
                </div>
              )}

              {/* Child-safe Tap-to-Ask Question Buttons (No unmoderated text input) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SAFE_QUICK_QUESTIONS.map((q) => (
                  <motion.button
                    key={q}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleChat(q)}
                    className="glass rounded-2xl p-5 text-left font-display font-bold text-lg hover:bg-white/30 transition-colors flex items-center justify-between gap-3"
                  >
                    <span>{q}</span>
                    <Volume2 className="w-6 h-6 text-cyan-300 shrink-0" />
                  </motion.button>
                ))}
              </div>

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-4 custom-scrollbar">
                {chatHistory.length === 0 && !isLoading && (
                  <div className="glass-dark rounded-3xl p-6 text-white/70 text-center">
                    Tap the microphone button or tap one of the question cards above!
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      onClick={() => {
                        playSfx('boop');
                        speak(msg.text);
                      }}
                      className={`max-w-[85%] p-6 rounded-3xl cursor-pointer ${
                        msg.role === 'user' ? 'glass bg-blue-500/20' : 'glass-dark'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="glass-dark p-6 rounded-3xl animate-pulse">KidClaw is thinking...</div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 flex flex-col items-center gap-4 text-center text-white/60 text-sm">
        <button
          onClick={() => {
            playSfx('ding');
            speak(TRIP_SIGNOFF);
          }}
          className="glass px-6 py-3 rounded-full font-display font-bold text-white/90 hover:bg-white/20"
        >
          👋 Sign Off: &ldquo;{TRIP_SIGNOFF}&rdquo;
        </button>
        <p>Made for {KID_NAMES.KID1} &amp; {KID_NAMES.KID2} (age 6) to explore the universe! 🚀</p>
      </footer>
    </div>
  );
}
