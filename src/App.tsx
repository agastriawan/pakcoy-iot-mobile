import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, BarChart3, Droplets } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SettingsModal } from './components/SettingsModal';
import { useDevice } from './hooks/useDevice';
import { DashboardScreen } from './screens/DashboardScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { ImpactControlScreen } from './screens/ImpactControlScreen';
import { LoginScreen } from './screens/LoginScreen';
import { logoutFirebase, subscribeAuth } from './services/firebase';

type NavTab = 'history' | 'dashboard' | 'impact';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [tab, setTab] = useState<NavTab>('dashboard');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAuth((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const userEmail = isDemo ? 'demo@pakcoy.dev' : user?.email || 'member@pakcoy.dev';
  const {
    snapshot,
    isOffline,
    waterSavedPct,
    busy,
    setMode,
    triggerWaterNow,
    logManualWatering,
    saveSettings,
  } = useDevice(isDemo, userEmail, Boolean(isDemo || user));

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  async function handleLogout() {
    if (isDemo) {
      setIsDemo(false);
      return;
    }
    await logoutFirebase();
  }

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#ECF2EA] text-sm font-semibold text-[#6F7B6F]">
        Loading...
      </div>
    );
  }

  if (!user && !isDemo) {
    return <LoginScreen onEnterDemo={() => setIsDemo(true)} />;
  }

  return (
    <div className="mx-auto min-h-dvh max-w-[430px] bg-[#ECF2EA] px-4 pt-4">
      {/* Toast feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-[#151B15] px-4 py-2 text-xs font-semibold text-white shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Screen */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          {tab === 'dashboard' && (
            <DashboardScreen
              snapshot={snapshot}
              isOffline={isOffline}
              isDemo={isDemo}
              userEmail={userEmail}
              onOpenSettings={() => setSettingsOpen(true)}
              onLogout={handleLogout}
            />
          )}
          {tab === 'history' && <HistoryScreen snapshot={snapshot} />}
          {tab === 'impact' && (
            <ImpactControlScreen
              snapshot={snapshot}
              waterSavedPct={waterSavedPct}
              busy={busy}
              onChangeMode={setMode}
              onWaterNow={triggerWaterNow}
              onLogManual={logManualWatering}
              onNotify={notify}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed bottom-3 left-1/2 z-40 flex w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2 items-center justify-around rounded-[22px] border border-[#E6ECE4] bg-white/95 p-1.5 shadow-card backdrop-blur-md">
        {(
          [
            { id: 'history', label: 'History', Icon: BarChart3 },
            { id: 'dashboard', label: 'Dashboard', Icon: Activity },
            { id: 'impact', label: 'Impact', Icon: Droplets },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold transition ${
                active ? 'bg-[#8CE652] text-[#151B15] shadow-pill' : 'text-[#6F7B6F]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <SettingsModal
        open={settingsOpen}
        config={snapshot.config}
        onClose={() => setSettingsOpen(false)}
        onSave={async (patch) => {
          await saveSettings(patch);
          notify('Settings updated');
        }}
      />
    </div>
  );
}
