import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, ChevronLeft, ChevronRight, Heart, Moon, Sparkles, Sun, Volume2 } from 'lucide-react';
import storiesData from './data/stories.json';
import { speak, playSfx } from '../../../shared/audio-tts';

interface StoryPage {
  pageLabel: string;
  symbol: string;
  lines: string[];
  spokenText: string;
}

interface Story {
  id: string;
  title: string;
  subtitle: string;
  dedication: string;
  pages: StoryPage[];
}

const STORIES: Story[] = storiesData as Story[];

export default function App() {
  const [activeStory] = useState<Story>(STORIES[0]);
  const [pageIndex, setPageIndex] = useState<number>(-1); // -1 = cover
  const [bedtimeDim, setBedtimeDim] = useState<boolean>(false);

  const totalPages = activeStory.pages.length;
  const currentPage = pageIndex >= 0 ? activeStory.pages[pageIndex] : null;

  const readCurrent = (idx: number) => {
    if (idx < 0) {
      speak(`${activeStory.title}. ${activeStory.subtitle}. ${activeStory.dedication}.`);
      return;
    }
    const page = activeStory.pages[idx];
    if (page) speak(page.spokenText);
  };

  const goToPage = (nextIdx: number) => {
    if (nextIdx < -1 || nextIdx >= totalPages) return;
    playSfx('boop');
    setPageIndex(nextIdx);
    readCurrent(nextIdx);
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between p-6 md:p-10 max-w-4xl mx-auto transition-opacity duration-500 ${
        bedtimeDim ? 'opacity-75' : 'opacity-100'
      }`}
    >
      {/* Top Cozy Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => goToPage(-1)}
          className="glass-dark px-5 py-3 rounded-full flex items-center gap-3 hover:bg-white/10 transition-colors"
        >
          <Heart className="w-6 h-6 text-ember-400 fill-ember-400/40" />
          <span className="font-serif font-bold text-lg text-ember-100">Secret Heart Pocket</span>
        </button>

        <button
          onClick={() => {
            playSfx('boop');
            setBedtimeDim(!bedtimeDim);
          }}
          className="glass-dark px-5 py-3 rounded-full flex items-center gap-2 text-ember-200 hover:bg-white/10 transition-colors"
        >
          {bedtimeDim ? <Sun className="w-6 h-6 text-ember-300" /> : <Moon className="w-6 h-6 text-night-300" />}
          <span className="font-semibold text-sm">{bedtimeDim ? 'Brighter' : 'Bedtime Dim'}</span>
        </button>
      </header>

      {/* Main Storybook Stage */}
      <main className="my-8 flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {pageIndex === -1 ? (
            <motion.section
              key="cover"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="w-full glass-warm rounded-[2.5rem] p-8 md:p-14 text-center space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-dark text-ember-300 text-xs font-bold uppercase tracking-widest animate-float-gentle">
                <Sparkles className="w-4 h-4" />
                <span>{activeStory.dedication}</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-white leading-tight">
                  {activeStory.title}
                </h1>
                <p className="text-lg md:text-2xl text-ember-200 font-medium tracking-wide uppercase">
                  {activeStory.subtitle}
                </p>
              </div>

              <div className="text-4xl tracking-widest py-2" aria-hidden="true">
                ✦ ♥ 🌙 ♥ ✦
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  onClick={() => goToPage(0)}
                  className="btn-ember text-xl flex items-center gap-3 px-10 py-5"
                >
                  <BookOpen className="w-7 h-7" />
                  <span>Open Story</span>
                </button>
              </div>
            </motion.section>
          ) : currentPage ? (
            <motion.article
              key={currentPage.pageLabel}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="w-full glass-warm rounded-[2.5rem] p-8 md:p-14 text-center space-y-8"
            >
              <div className="flex items-center justify-between text-ember-300/90 text-sm font-bold uppercase tracking-widest">
                <span>{currentPage.pageLabel}</span>
                <span>
                  {pageIndex + 1} / {totalPages}
                </span>
              </div>

              <div className="text-3xl tracking-widest" aria-hidden="true">
                {currentPage.symbol}
              </div>

              <div className="space-y-3 py-4">
                {currentPage.lines.map((line, i) => (
                  <p key={i} className="text-2xl md:text-4xl font-serif font-bold text-white leading-snug">
                    {line}
                  </p>
                ))}
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={() => {
                    playSfx('boop');
                    readCurrent(pageIndex);
                  }}
                  className="glass-dark px-8 py-4 rounded-full flex items-center gap-3 text-ember-200 hover:bg-white/10 font-bold text-lg"
                >
                  <Volume2 className="w-6 h-6 text-ember-400" />
                  <span>Read This Page</span>
                </button>
              </div>
            </motion.article>
          ) : null}
        </AnimatePresence>
      </main>

      {/* Bottom 64px+ Page Controls */}
      <footer className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => goToPage(pageIndex - 1)}
          disabled={pageIndex <= -1}
          className="glass-dark px-6 py-4 rounded-full flex items-center gap-2 font-bold text-lg disabled:opacity-30 hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className="w-7 h-7" />
          <span>Back</span>
        </button>

        <div className="text-center text-night-300 text-sm font-medium">
          100% Offline Bedtime Reader • Leif &amp; Louie
        </div>

        {pageIndex < totalPages - 1 ? (
          <button
            onClick={() => goToPage(pageIndex + 1)}
            className="btn-ember px-8 py-4 flex items-center gap-2 text-lg"
          >
            <span>{pageIndex === -1 ? 'Start' : 'Next Page'}</span>
            <ChevronRight className="w-7 h-7" />
          </button>
        ) : (
          <button
            onClick={() => {
              playSfx('ding');
              goToPage(-1);
            }}
            className="btn-ember px-8 py-4 flex items-center gap-2 text-lg"
          >
            <Heart className="w-6 h-6" />
            <span>Goodnight</span>
          </button>
        )}
      </footer>
    </div>
  );
}
