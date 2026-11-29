/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award } from 'lucide-react';
import { ACHIEVEMENT_BADGES, BIRTHDAY_PERSON } from './data/birthdayData';
import { audioEngine } from './utils/audioEngine';
import { EffectsCanvas, EffectsCanvasHandle } from './components/EffectsCanvas';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { LoadingScreen } from './components/LoadingScreen';
import { TopHud } from './components/TopHud';
import { MeowCompanion } from './components/MeowCompanion';
import { Level1Welcome } from './components/levels/Level1Welcome';
import { Level2Door } from './components/levels/Level2Door';
import { Level3GiftKingdom } from './components/levels/Level3GiftKingdom';
import { Level4ButterflyChallenge } from './components/levels/Level4ButterflyChallenge';
import { Level5BalloonWorld } from './components/levels/Level5BalloonWorld';
import { Level6StarCollection } from './components/levels/Level6StarCollection';
import { Level7TreasureChest } from './components/levels/Level7TreasureChest';
import { Level8BirthdayCake } from './components/levels/Level8BirthdayCake';
import { Level9SecretLetter } from './components/levels/Level9SecretLetter';
import { Level10Celebration } from './components/levels/Level10Celebration';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [highestUnlocked, setHighestUnlocked] = useState(1);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(['welcome']);
  const [badgeToast, setBadgeToast] = useState<{ title: string; icon: string } | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [meowCustomMsg, setMeowCustomMsg] = useState<string | null>(null);

  const canvasRef = useRef<EffectsCanvasHandle | null>(null);
  const meowTimerRef = useRef<number | null>(null);

  const unlockBadge = useCallback((badgeId: string) => {
    setUnlockedBadges((prev) => {
      if (prev.includes(badgeId)) return prev;
      const badge = ACHIEVEMENT_BADGES.find((b) => b.id === badgeId);
      if (badge) {
        setBadgeToast({ title: badge.title, icon: badge.icon });
      }
      return [...prev, badgeId];
    });
  }, []);

  useEffect(() => {
    if (!badgeToast) return;
    const t = window.setTimeout(() => setBadgeToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [badgeToast]);

  const handleMeowSay = useCallback((msg: string) => {
    setMeowCustomMsg(msg);
    if (meowTimerRef.current) {
      window.clearTimeout(meowTimerRef.current);
    }
    meowTimerRef.current = window.setTimeout(() => {
      setMeowCustomMsg(null);
    }, 9000);
  }, []);

  const goToLevel = useCallback((lvl: number) => {
    setCurrentLevel(lvl);
    setHighestUnlocked((prev) => Math.max(prev, lvl));
    setMeowCustomMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusicEnabled(next);
  };

  const handleToggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.setSfxEnabled(next);
  };

  const handleSparkleBurst = useCallback((x: number, y: number) => {
    canvasRef.current?.burstSparkles(x, y, 22);
  }, []);

  const handleCakeCelebration = useCallback(() => {
    canvasRef.current?.launchFireworks(6);
    canvasRef.current?.launchConfetti(110);
    audioEngine.playFirework();
    window.setTimeout(() => audioEngine.playFirework(), 500);
  }, []);

  const handleExtraFireworks = useCallback(() => {
    canvasRef.current?.launchFireworks(5);
    canvasRef.current?.launchConfetti(90);
    audioEngine.playFirework();
  }, []);

  const handleReplay = () => {
    setCurrentLevel(1);
    setMeowCustomMsg(`Meow~ Let’s relive ${BIRTHDAY_PERSON.shortName}’s 17th birthday adventure all over again! 🌟🐾`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-white selection:bg-pink-400/40">
      {/* Loading Screen */}
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {/* Ambient Aurora, Stars, Butterflies, Hearts & Balloons */}
      <AmbientBackdrop level={currentLevel} />

      {/* Interactive Particle, Fireworks & Confetti Canvas */}
      <EffectsCanvas ref={canvasRef} celebrateContinuous={currentLevel === 10} />

      {/* Top HUD */}
      {!isLoading && (
        <TopHud
          currentLevel={currentLevel}
          highestUnlocked={highestUnlocked}
          unlockedBadges={unlockedBadges}
          musicOn={musicOn}
          sfxOn={sfxOn}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onJumpLevel={goToLevel}
        />
      )}

      {/* Achievement Toast */}
      <AnimatePresence>
        {badgeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -16, x: '-50%' }}
            className="fixed top-16 left-1/2 z-50 flex items-center gap-2.5 rounded-2xl border border-amber-300/45 bg-[#24103a]/95 px-4 py-2.5 shadow-[0_10px_30px_rgba(251,191,36,0.28)] backdrop-blur-xl"
          >
            <span className="text-lg">{badgeToast.icon}</span>
            <div className="text-left">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                <Award className="h-3 w-3" />
                Badge Unlocked
              </p>
              <p className="text-xs font-medium text-white">{badgeToast.title}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Adventure Stage */}
      {!isLoading && (
        <main className="relative z-10 pb-40 sm:pb-36 pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLevel}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentLevel === 1 && (
                <Level1Welcome
                  onStart={() => {
                    if (!musicOn) {
                      setMusicOn(true);
                      audioEngine.setMusicEnabled(true);
                    }
                    goToLevel(2);
                  }}
                  onSparkleBurst={handleSparkleBurst}
                />
              )}

              {currentLevel === 2 && (
                <Level2Door
                  onUnlock={() => unlockBadge('door')}
                  onNext={() => goToLevel(3)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 3 && (
                <Level3GiftKingdom
                  onCompleteAll={() => unlockBadge('gifts')}
                  onNext={() => goToLevel(4)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 4 && (
                <Level4ButterflyChallenge
                  onCompleteTarget={() => unlockBadge('butterflies')}
                  onNext={() => goToLevel(5)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 5 && (
                <Level5BalloonWorld
                  onCompleteTarget={() => unlockBadge('balloons')}
                  onNext={() => goToLevel(6)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 6 && (
                <Level6StarCollection
                  onCompleteAll={() => unlockBadge('stars')}
                  onMoonEasterEgg={() => unlockBadge('moon_egg')}
                  onNext={() => goToLevel(7)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 7 && (
                <Level7TreasureChest
                  onUnlockChest={() => unlockBadge('treasure')}
                  onNext={() => goToLevel(8)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 8 && (
                <Level8BirthdayCake
                  onAllCandlesLit={() => unlockBadge('cake')}
                  onLaunchCelebration={handleCakeCelebration}
                  onNext={() => goToLevel(9)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 9 && (
                <Level9SecretLetter
                  onReadComplete={() => unlockBadge('letter')}
                  onNext={() => goToLevel(10)}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}

              {currentLevel === 10 && (
                <Level10Celebration
                  unlockedBadgeCount={unlockedBadges.length}
                  totalBadges={ACHIEVEMENT_BADGES.length}
                  onReplay={handleReplay}
                  onLaunchExtraFireworks={handleExtraFireworks}
                  onSparkleBurst={handleSparkleBurst}
                  onMeowSay={handleMeowSay}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      )}

      {/* Persistent Cute Animated Anime Cat Companion (Meow) in Bottom-Left */}
      {!isLoading && (
        <MeowCompanion
          currentLevel={currentLevel}
          customMessage={meowCustomMsg}
          onPetEasterEgg={() => unlockBadge('meow_pet')}
          onSparkleBurst={handleSparkleBurst}
        />
      )}
    </div>
  );
}
