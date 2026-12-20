import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { GameStateProvider, useGameState } from './state/GameStateContext';
import { MissionId } from './types/game';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { TopHud } from './components/TopHud';
import { StoryIntro } from './components/StoryIntro';
import { LandingPage } from './components/LandingPage';
import { PlayerRegistration } from './components/PlayerRegistration';
import { NorthPoleHub } from './components/NorthPoleHub';
import {
  BadgesModal,
  LeaderboardModal,
  ProfileModal,
  ToastOverlay,
} from './components/Modals';
import { QuickGuideModal } from './components/QuickGuideModal';
import { GiftRushGame } from './games/GiftRushGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { SnowyRunGame } from './games/SnowyRunGame';
import { SecretCodeGame } from './games/SecretCodeGame';
import { SantasWorkshopGame } from './games/SantasWorkshopGame';
import { FinalRestorationGame } from './games/FinalRestorationGame';
import { soundEngine } from './audio/soundEngine';

type ScreenView = 'story' | 'landing' | 'register' | 'dashboard';

const QuestAppInner: React.FC = () => {
  const { save, allFiveShardsCollected, markQuickGuideSeen } = useGameState();
  const [screen, setScreen] = useState<ScreenView>(() =>
    save.profile.registered ? 'landing' : 'story'
  );
  const [activeMission, setActiveMission] = useState<MissionId | null>(null);
  const [openModal, setOpenModal] = useState<
    'profile' | 'leaderboard' | 'badges' | 'howto' | 'first-guide' | null
  >(null);

  useEffect(() => {
    if (screen === 'dashboard' && !save.hasSeenQuickGuide) {
      setOpenModal('first-guide');
    }
  }, [screen, save.hasSeenQuickGuide]);

  const handleSelectMission = (id: MissionId) => {
    if (id === 'final-restoration' && !allFiveShardsCollected) return;
    soundEngine.initOnGesture();
    setActiveMission(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoDashboard = () => {
    soundEngine.playClick();
    setActiveMission(null);
    setScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      onPointerDown={() => soundEngine.initOnGesture()}
    >
      <SnowfallCanvas restored={save.christmasRestored} />

      {screen === 'story' && <StoryIntro onComplete={() => setScreen('landing')} />}

      {screen === 'landing' && (
        <LandingPage
          onStartAdventure={() => setScreen('register')}
          onContinueDashboard={() => setScreen('dashboard')}
          onOpenHowToPlay={() => setOpenModal('howto')}
          onReplayStory={() => setScreen('story')}
        />
      )}

      {screen === 'register' && (
        <PlayerRegistration
          onBack={() => setScreen('landing')}
          onComplete={() => setScreen('dashboard')}
        />
      )}

      {screen === 'dashboard' && (
        <>
          <TopHud
            inMission={activeMission !== null}
            onGoHome={handleGoDashboard}
            onGoLanding={() => {
              soundEngine.playClick();
              setActiveMission(null);
              setScreen('landing');
            }}
            onOpenProfile={() => {
              soundEngine.playClick();
              setOpenModal('profile');
            }}
            onOpenLeaderboard={() => {
              soundEngine.playClick();
              setOpenModal('leaderboard');
            }}
            onOpenBadges={() => {
              soundEngine.playClick();
              setOpenModal('badges');
            }}
            onOpenHowToPlay={() => {
              soundEngine.playClick();
              setOpenModal('howto');
            }}
          />

          <main className="relative z-20">
            {activeMission === null && (
              <NorthPoleHub
                onSelectMission={handleSelectMission}
                onEditProfile={() => setOpenModal('profile')}
                onOpenGuide={() => setOpenModal('howto')}
              />
            )}
            {activeMission === 'gift-rush' && <GiftRushGame onExit={handleGoDashboard} />}
            {activeMission === 'memory-match' && <MemoryMatchGame onExit={handleGoDashboard} />}
            {activeMission === 'snowy-run' && <SnowyRunGame onExit={handleGoDashboard} />}
            {activeMission === 'secret-code' && <SecretCodeGame onExit={handleGoDashboard} />}
            {activeMission === 'santas-workshop' && (
              <SantasWorkshopGame onExit={handleGoDashboard} />
            )}
            {activeMission === 'final-restoration' && (
              <FinalRestorationGame onExit={handleGoDashboard} />
            )}
          </main>
        </>
      )}

      <AnimatePresence>
        {openModal === 'profile' && <ProfileModal onClose={() => setOpenModal(null)} />}
        {openModal === 'leaderboard' && <LeaderboardModal onClose={() => setOpenModal(null)} />}
        {openModal === 'badges' && <BadgesModal onClose={() => setOpenModal(null)} />}
        {openModal === 'howto' && <QuickGuideModal onClose={() => setOpenModal(null)} />}
        {openModal === 'first-guide' && (
          <QuickGuideModal
            isFirstVisit
            onClose={() => {
              markQuickGuideSeen();
              setOpenModal(null);
            }}
          />
        )}
      </AnimatePresence>

      <ToastOverlay />
    </div>
  );
};

export function App() {
  return (
    <GameStateProvider>
      <QuestAppInner />
    </GameStateProvider>
  );
}

export default App;
