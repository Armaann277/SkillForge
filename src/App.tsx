import React, { useState, useEffect } from 'react';
import { SceneId, TransitionType, ForgedItem, SkillNode } from './types';
import { INITIAL_SKILL_NODES, generateForgedItem } from './utils';
import DashboardLayout from './components/DashboardLayout';
import VoidScene from './components/VoidScene';
import AwakeningScene from './components/AwakeningScene';
import ForgeScene from './components/ForgeScene';
import AscensionScene from './components/AscensionScene';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  auth, 
  loginWithGoogle, 
  logoutUser, 
  getUserProgressFirestore, 
  saveUserProgressFirestore, 
  getCraftedItemsFirestore, 
  saveCraftedItemFirestore, 
  deleteCraftedItemFirestore 
} from './lib/firebase';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

// Seed initial stunning forged item so the Ascension room is gorgeous immediately
const initialSeedItem = generateForgedItem(
  { knowledge: 60, repetition: 25, mindset: 40, network: 15 },
  'PRISM OF ORIGINAL VISION'
);

export default function App() {
  const [scene, setScene] = useState<SceneId>('scene01');
  const [direction, setDirection] = useState<TransitionType>('none');
  const [willpower, setWillpower] = useState<number>(45); // fuel level

  // Local synchronized memory state
  const [skillNodes, setSkillNodes] = useState<SkillNode[]>(INITIAL_SKILL_NODES);
  const [craftedItems, setCraftedItems] = useState<ForgedItem[]>([initialSeedItem]);
  const [user, setUser] = useState<User | null>(null);

  // Auth integration listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          // Sync existing progress from Firestore
          const progress = await getUserProgressFirestore(currentUser.uid);
          if (progress) {
            if (progress.skillNodes) {
              setSkillNodes(progress.skillNodes);
            }
            if (progress.xpEarned !== undefined) {
              setWillpower(progress.xpEarned);
            }
          }
          // Sync crafted emblems
          const dbItems = await getCraftedItemsFirestore(currentUser.uid);
          if (dbItems && dbItems.length > 0) {
            setCraftedItems(dbItems as ForgedItem[]);
          }
        } catch (err) {
          console.error("Failed to load user state from Firestore:", err);
        }
      } else {
        // Clear back to offline defaults
        setSkillNodes(INITIAL_SKILL_NODES);
        setWillpower(45);
        setCraftedItems([initialSeedItem]);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      alert("Auth connection declined or failed.");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const navigateTo = (target: SceneId, transitionOverride?: TransitionType) => {
    if (scene === target) {
      setDirection('none');
      return;
    }

    let resolvedTrans: TransitionType = 'none';
    if (transitionOverride) {
      resolvedTrans = transitionOverride;
    } else {
      // Automatic navigation fallback calculation
      if (target === 'scene01') resolvedTrans = 'push_back';
      else if (scene === 'scene01' && target === 'scene02') resolvedTrans = 'push';
      else if (scene === 'scene02') {
        if (target === 'scene03' || target === 'scene04') resolvedTrans = 'push';
        else resolvedTrans = 'push_back';
      } else if (scene === 'scene03') {
        if (target === 'scene04') resolvedTrans = 'push';
        else resolvedTrans = 'push_back';
      } else if (scene === 'scene04') {
        resolvedTrans = 'push_back';
      }
    }

    setDirection(resolvedTrans);
    setScene(target);
  };

  const toggleSkillNode = async (id: string) => {
    const nextNodes = skillNodes.map((node) => (node.id === id ? { ...node, active: !node.active } : node));
    setSkillNodes(nextNodes);
    if (user) {
      await saveUserProgressFirestore(user.uid, nextNodes, willpower);
    }
  };

  const addCraftedItem = async (item: ForgedItem) => {
    setCraftedItems((prev) => [item, ...prev]);
    if (user) {
      await saveCraftedItemFirestore(user.uid, item);
    }
  };

  const updateCraftedItem = async (updatedItem: ForgedItem) => {
    setCraftedItems((prev) => prev.map((item) => item.id === updatedItem.id ? updatedItem : item));
    if (user) {
      await saveCraftedItemFirestore(user.uid, updatedItem);
    }
  };

  const removeCraftedItem = async (id: string) => {
    setCraftedItems((prev) => prev.filter((item) => item.id !== id));
    if (user) {
      await deleteCraftedItemFirestore(user.uid, id);
    }
  };

  const modifyWillpower = async (val: number) => {
    setWillpower(val);
    if (user) {
      await saveUserProgressFirestore(user.uid, skillNodes, val);
    }
  };

  // Framer Motion Sliding Transition Variants
  const variants = {
    enter: (dir: TransitionType) => {
      if (dir === 'none') return { opacity: 0 };
      return {
        x: dir === 'push' ? '100%' : '-100%',
        opacity: 0,
      };
    },
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.35 },
      },
    },
    exit: (dir: TransitionType) => {
      if (dir === 'none') return { opacity: 0 };
      return {
        x: dir === 'push' ? '-100%' : '100%',
        opacity: 0,
        transition: {
          x: { type: 'spring', stiffness: 300, damping: 30 },
          opacity: { duration: 0.35 },
        },
      };
    },
  };

  const renderActiveSceneContent = () => {
    switch (scene) {
      case 'scene01':
        return (
          <VoidScene 
            onNavigate={navigateTo} 
            user={user} 
            onLogin={handleGoogleLogin} 
            onLogout={handleLogout} 
          />
        );
      case 'scene02':
        return (
          <AwakeningScene
            onNavigate={navigateTo}
            skillNodes={skillNodes}
            onToggleSkillNode={toggleSkillNode}
            willpower={willpower}
            onModifyWillpower={modifyWillpower}
            user={user}
          />
        );
      case 'scene03':
        return (
          <ForgeScene
            onNavigate={navigateTo}
            craftedItems={craftedItems}
            onAddCraftedItem={addCraftedItem}
            onUpdateCraftedItem={updateCraftedItem}
            onRemoveCraftedItem={removeCraftedItem}
            willpower={willpower}
            onModifyWillpower={modifyWillpower}
          />
        );
      case 'scene04':
        return (
          <AscensionScene
            onNavigate={navigateTo}
            craftedItems={craftedItems}
          />
        );
      default:
        return (
          <VoidScene 
            onNavigate={navigateTo} 
            user={user} 
            onLogin={handleGoogleLogin} 
            onLogout={handleLogout} 
          />
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#0e0e0e] text-[#e4e2e1] overflow-hidden relative font-sans">
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={scene}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="w-full min-h-screen"
        >
          {scene === 'scene01' ? (
            renderActiveSceneContent()
          ) : (
            <DashboardLayout 
              currentScene={scene} 
              onNavigate={navigateTo}
              user={user}
              onLogin={handleGoogleLogin}
              onLogout={handleLogout}
            >
              {renderActiveSceneContent()}
            </DashboardLayout>
          )}
        </motion.div>
      </AnimatePresence>
      <Analytics />
      <SpeedInsights />
    </div>
  );
}
