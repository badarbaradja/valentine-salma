"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Mail, Sparkles } from 'lucide-react'; // Pastikan install lucide-react

// --- KONFIGURASI ---
const SECRET_SENTENCE = "WILLYOUBEMYVALENTINE";
const PHASE1_TARGETS = Array.from(new Set(SECRET_SENTENCE.split("")));
const RED_BOX_WORDS = ["WILL", "YOU", "BE", "MY", "VALENTINE?"];

// Pesan Drama kalau salah ketik (tetap dipertahankan biar lucu)
const REJECTION_MESSAGES = [
  "Tombolnya rusak ya? Coba ketik YES! 😠",
  "Masa nggak sih? Coba pikir lagi deh... 🥺",
  "Jangan gitu dong, aku nangis nih... 😭",
  "Salah ketik ya cantik? Harusnya Y-E-S lho! 😉",
  "Aku tungguin sampe kamu bilang YES! 😤",
  "Ayo lah sayang, please sekali aja... ❤️",
  "Error: Jawaban tidak diterima hati. Coba lagi! 🤖",
];

type GameState = 'playing' | 'gridOut' | 'redBoxesIn' | 'redBoxesOut' | 'asking' | 'success';

export default function ValentineWordle() {
  const [gameState, setGameState] = useState<GameState>('playing');
  
  // State Fase 1
  const [guesses, setGuesses] = useState<string[]>(Array(6).fill(""));
  const [currentGuess, setCurrentGuess] = useState("");
  const [currentRow, setCurrentRow] = useState(0);
  const [foundChars, setFoundChars] = useState<string[]>([]);

  // State Fase 3 & Akhir
  const [finalAnswer, setFinalAnswer] = useState("");
  const [shake, setShake] = useState(false); 
  const [toastMessage, setToastMessage] = useState(""); 

  // Transisi Otomatis Fase Kotak Merah
  useEffect(() => {
    if (gameState === 'redBoxesIn') {
      const timer = setTimeout(() => {
        setGameState('redBoxesOut');
        setTimeout(() => setGameState('asking'), 1000);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  // --- LOGIKA INPUT ---
  const handleInput = (key: string) => {
    if (gameState === 'gridOut' || gameState === 'redBoxesIn' || gameState === 'redBoxesOut' || gameState === 'success') return;

    if (gameState === 'asking') {
      if (key === 'ENTER') {
        if (finalAnswer === "YES") {
          setGameState('success');
          setToastMessage(""); 
          triggerConfetti();
        } else {
          triggerShake();
        }
      } else if (key === 'BACKSPACE' || key === '⌫') {
        setFinalAnswer(prev => prev.slice(0, -1));
        setToastMessage("");
      } else if (key.length === 1 && finalAnswer.length < 3 && key.match(/[A-Z]/)) {
        setFinalAnswer(prev => (prev + key).toUpperCase());
      }
      return;
    }

    if (gameState === 'playing') {
      if (key === 'ENTER') {
        if (currentGuess.length < 2) return;
        
        const newGuesses = [...guesses];
        newGuesses[currentRow] = currentGuess.padEnd(5, " ");
        setGuesses(newGuesses);
        
        const newFound = [...foundChars];
        currentGuess.split("").forEach(char => {
          if (PHASE1_TARGETS.includes(char) && !newFound.includes(char)) {
            newFound.push(char);
          }
        });
        setFoundChars(newFound);

        if (currentRow === 5) {
          setGameState('gridOut');
          setTimeout(() => setGameState('redBoxesIn'), 1000);
        } else {
          setCurrentRow(prev => prev + 1);
          setCurrentGuess("");
        }
      } else if (key === 'BACKSPACE' || key === '⌫') {
        setCurrentGuess(prev => prev.slice(0, -1));
      } else if (key.length === 1 && currentGuess.length < 5 && key.match(/[A-Z]/)) {
        setCurrentGuess(prev => (prev + key).toUpperCase());
      }
    }
  };

  const triggerShake = () => {
    setShake(true);
    setFinalAnswer(""); 
    const randomMsg = REJECTION_MESSAGES[Math.floor(Math.random() * REJECTION_MESSAGES.length)];
    setToastMessage(randomMsg);
    setTimeout(() => setShake(false), 500); 
  };

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 5, spread: 60, origin: { x: 0, y: 0.6 } });
      confetti({ particleCount: 5, spread: 60, origin: { x: 1, y: 0.6 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  // Listener Keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') handleInput('ENTER');
      else if (e.key === 'Backspace') handleInput('BACKSPACE');
      else if (e.key.match(/^[a-zA-Z]$/)) handleInput(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentGuess, gameState, finalAnswer]);

  const getBackgroundColor = () => {
    if (gameState === 'playing' || gameState === 'gridOut') return '#0a192f';
    return '#4a0404'; // Merah Maroon
  };

  const isKeyboardEnabled = gameState === 'playing' || gameState === 'asking';

  return (
    <motion.main 
      animate={{ backgroundColor: getBackgroundColor() }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="min-h-screen text-white flex flex-col items-center justify-between py-8 px-4 select-none font-sans overflow-hidden"
    >
      <motion.div animate={{ opacity: gameState === 'playing' ? 1 : 0 }} className="text-center h-8 shrink-0">
        <p className="text-gray-500 text-[10px] tracking-[0.4em]">WORDLE CLASH</p>
        <p className="text-gray-400 italic text-xs">"Might be a little confusing..."</p>
      </motion.div>

      <div className="flex-1 flex flex-col items-center justify-center w-full relative my-4">
        <AnimatePresence mode="wait">
          
          {/* FASE 1: GRID WORDLE */}
          {(gameState === 'playing' || gameState === 'gridOut') && (
            <motion.div
              key="grid"
              exit={{ y: -100, opacity: 0, filter: "blur(20px)" }}
              transition={{ duration: 1 }}
              className="flex flex-col gap-2 scale-90 sm:scale-100 origin-top"
            >
              {guesses.map((guess, rIdx) => (
                <div key={rIdx} className="flex gap-2">
                  {Array(5).fill(0).map((_, cIdx) => {
                    const char = rIdx === currentRow ? currentGuess[cIdx] : guess[cIdx];
                    const isGold = char && PHASE1_TARGETS.includes(char);
                    return (
                      <motion.div
                        key={cIdx}
                        animate={char ? { scale: [1.05, 1] } : {}}
                        className={`w-11 h-11 sm:w-14 sm:h-14 border-2 flex items-center justify-center text-xl sm:text-2xl font-bold rounded transition-colors duration-500 ${
                          isGold ? 'bg-[#b59f3b] border-[#b59f3b]' : 'border-[#3a3a3c] bg-transparent'
                        }`}
                      >
                        {char}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          )}

          {/* FASE 2: KOTAK MERAH */}
          {(gameState === 'redBoxesIn' || gameState === 'redBoxesOut') && (
            <motion.div
              key="redBoxes"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 1, ease: "easeInOut" }}
              className="flex flex-col items-center gap-4 scale-90 sm:scale-100"
            >
               {RED_BOX_WORDS.map((word, i) => (
                  <div key={i} className="flex justify-center gap-1">
                    {word.split("").map((c, j) => (
                      <motion.div
                        key={j}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.2 + j * 0.05 }}
                        className="w-9 h-11 sm:w-10 sm:h-12 bg-[#8b0000] border-2 border-[#ff4d4d] flex items-center justify-center rounded-md font-bold text-base sm:text-lg shadow-[0_0_10px_rgba(255,77,77,0.3)]"
                      >
                        {c}
                      </motion.div>
                    ))}
                  </div>
                ))}
            </motion.div>
          )}

          {/* FASE 3 & 4: PERTANYAAN -> HASIL AKHIR */}
          {(gameState === 'asking' || gameState === 'success') && (
            <motion.div
              key="question"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1 }}
              className="flex flex-col items-center text-center w-full max-w-lg"
            >
              <h2 className="text-2xl sm:text-4xl font-bold text-white mb-2 drop-shadow-lg">
                Will you be my Valentine?
              </h2>

              {/* TAMPILAN JIKA BELUM SUKSES MENJAWAB YES */}
              {gameState === 'asking' && (
                <>
                  <div className="h-8 mb-4 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      {toastMessage ? (
                        <motion.p 
                          key={toastMessage}
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                          className="text-pink-400 font-bold italic text-sm sm:text-base px-4 py-1 bg-pink-900/30 rounded-full"
                        >
                          {toastMessage}
                        </motion.p>
                      ) : (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gray-300 text-sm italic">
                          Type your answer...
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.div 
                    animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                    className="flex gap-3 mb-4"
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={finalAnswer[i] ? { scale: [1, 1.1, 1] } : {}}
                        className={`w-14 h-16 sm:w-16 sm:h-20 rounded-lg flex items-center justify-center text-3xl font-bold border-2 transition-all shadow-xl ${
                          finalAnswer[i] ? 'bg-blue-600 border-blue-500 text-white shadow-blue-500/50' : shake ? 'bg-red-900/50 border-red-500' : 'bg-[#2a3b55] border-gray-600'
                        }`}
                      >
                        {finalAnswer[i]}
                      </motion.div>
                    ))}
                  </motion.div>
                </>
              )}
              
              {/* TAMPILAN AKHIR: HASIL SETELAH JAWAB YES (Check Email) */}
              {gameState === 'success' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ delay: 0.5 }}
                  className="mt-6 flex flex-col items-center gap-4 bg-white/10 p-6 rounded-2xl backdrop-blur-sm border border-white/20"
                >
                  <div className="flex gap-3 mb-2">
                    {["Y", "E", "S"].map((l, i) => (
                      <div key={i} className="w-10 h-12 bg-orange-500 rounded flex items-center justify-center font-bold text-xl shadow-lg">{l}</div>
                    ))}
                  </div>

                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 text-yellow-400">
                      <Sparkles size={20} />
                      <h3 className="text-lg font-bold">You mean the world to me.</h3>
                      <Sparkles size={20} />
                    </div>
                    <p className="text-gray-200 text-sm">
                      It was my pleasure having you as my Valentine date.
                    </p>
                  </div>

                  {/* TOMBOL EMAIL */}
                  <motion.a
                    href="mailto:" 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-2 flex items-center gap-2 bg-[#d65d5d] hover:bg-[#c04d4d] text-white px-6 py-3 rounded-full font-bold text-sm shadow-lg transition-all cursor-pointer"
                  >
                    <Mail size={18} />
                    Check your email for something special
                  </motion.a>
                </motion.div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* KEYBOARD VISUAL (HILANG SAAT SUKSES) */}
      <div className={`w-full max-w-md mt-2 transition-opacity duration-500 ${gameState === 'success' ? 'opacity-0 pointer-events-none' : isKeyboardEnabled ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
        {[["Q","W","E","R","T","Y","U","I","O","P"], ["A","S","D","F","G","H","J","K","L"], ["ENTER","Z","X","C","V","B","N","M","⌫"]].map((row, i) => (
          <div key={i} className="flex justify-center gap-1.5 mb-2">
            {row.map(key => {
              let bg = "bg-[#818384]";
              let opacity = "opacity-100";
              if (gameState === 'asking') {
                if (["Y", "E", "S"].includes(key)) bg = "bg-[#b59f3b] shadow-[0_0_15px_rgba(181,159,59,0.8)] border border-yellow-200";
                else if (key.length > 1) bg = "bg-[#565758]";
                else { bg = "bg-[#2a2a2c]"; opacity = "opacity-30"; }
              } else if (gameState === 'playing') {
                if (foundChars.includes(key)) bg = "bg-[#b59f3b]";
              }
              return (
                <button
                  key={key}
                  onClick={() => handleInput(key)}
                  disabled={!isKeyboardEnabled}
                  className={`${key.length > 1 ? 'px-2 text-[10px] w-12' : 'w-8 sm:w-9'} h-11 sm:h-12 rounded font-bold text-white transition-all duration-300 ${bg} ${opacity} active:scale-95`}
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </motion.main>
  );
}