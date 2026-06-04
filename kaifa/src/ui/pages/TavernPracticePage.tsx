import { useEffect } from "react";
import { AppShell } from "../layout/AppShell";
import { BoardPanel } from "../components/Board/BoardPanel";
import { CombatLogPanel } from "../components/LogPanel/CombatLogPanel";
import { HandPanel } from "../components/Tavern/HandPanel";
import { MinionEditor } from "../components/Editor/MinionEditor";
import { RecruitLogPanel } from "../components/LogPanel/RecruitLogPanel";
import { ReplayControls } from "../components/Replay/ReplayControls";
import { ReplayTimeline } from "../components/Replay/ReplayTimeline";
import { SearchPlanPanel } from "../components/Tavern/SearchPlanPanel";
import { DeepSeekAdvisorPanel } from "../components/Tavern/DeepSeekAdvisorPanel";
import { DiscoverPanel } from "../components/Tavern/DiscoverPanel";
import { ShopPanel } from "../components/Tavern/ShopPanel";
import { TavernControls } from "../components/Tavern/TavernControls";
import { useEditorStore } from "../../store/useEditorStore";
import { useGameStore } from "../../store/useGameStore";
import { useReplayStore } from "../../store/useReplayStore";
import type { MinionInstance } from "../../domain/types/Minion";
import { toBoardSlots } from "../viewModels/BoardViewModel";

function isMinion(slot: MinionInstance | null): slot is MinionInstance {
  return slot !== null;
}

export function TavernPracticePage() {
  const match = useGameStore((state) => state.match);
  const loading = useGameStore((state) => state.loading);
  const initialize = useGameStore((state) => state.initialize);
  const buyMinion = useGameStore((state) => state.buyMinion);
  const chooseDiscover = useGameStore((state) => state.chooseDiscover);
  const playMinion = useGameStore((state) => state.playMinion);
  const sellMinion = useGameStore((state) => state.sellMinion);
  const rerollShop = useGameStore((state) => state.rerollShop);
  const freezeShop = useGameStore((state) => state.freezeShop);
  const upgradeTavern = useGameStore((state) => state.upgradeTavern);
  const nextTurn = useGameStore((state) => state.nextTurn);
  const debugAddGold = useGameStore((state) => state.debugAddGold);
  const updateMinion = useGameStore((state) => state.updateMinion);
  const selectedMinionId = useEditorStore((state) => state.selectedMinionId);
  const selectMinion = useEditorStore((state) => state.selectMinion);
  const openEditor = useEditorStore((state) => state.openEditor);
  const currentStep = useReplayStore((state) => state.currentStep);
  const playing = useReplayStore((state) => state.playing);
  const setStep = useReplayStore((state) => state.setStep);
  const togglePlaying = useReplayStore((state) => state.togglePlaying);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const allMinions = [
    ...match.player.board,
    ...match.opponent.board,
    ...match.player.tavern.hand,
    ...match.player.tavern.shop.filter(isMinion),
    ...(match.player.tavern.discover?.options ?? [])
  ];
  const selectedMinion = allMinions.find((item) => item.instanceId === selectedMinionId);

  const playerSlots = toBoardSlots(match.player.board, selectedMinionId);
  const opponentSlots = toBoardSlots(match.opponent.board, selectedMinionId);

  return (
    <AppShell
      inspector={
        <>
          <section className="opponent-inspector">
            <BoardPanel
              side="opponent"
              title={match.opponent.name}
              health={match.opponent.health}
              armor={match.opponent.armor}
              slots={opponentSlots}
              onSelect={selectMinion}
              onEdit={openEditor}
            />
          </section>
          <MinionEditor minion={selectedMinion} onUpdate={updateMinion} onSell={sellMinion} />
          <DeepSeekAdvisorPanel match={match} />
          <SearchPlanPanel hints={match.recruitHints} />
          <CombatLogPanel entries={match.combatLog} onSelectEntry={setStep} />
          <RecruitLogPanel entries={match.player.tavern.recruitLog} />
        </>
      }
      bottom={
        <div className="bottom-grid">
          <HandPanel minions={match.player.tavern.hand} selectedId={selectedMinionId} onPlay={playMinion} onSelect={selectMinion} onEdit={openEditor} />
          <div>
            <ReplayControls current={currentStep} total={match.combatLog.length} playing={playing} onStep={setStep} onToggle={togglePlaying} />
            <ReplayTimeline current={currentStep} total={match.combatLog.length} />
          </div>
        </div>
      }
    >
      <div className="boards-stack">
        <section className="shop-stage">
          <TavernControls
            tavern={match.player.tavern}
            loading={loading}
            onReroll={rerollShop}
            onFreeze={freezeShop}
            onUpgrade={upgradeTavern}
            onNextTurn={nextTurn}
            onDebugGold={() => debugAddGold(10, true)}
          />
          <ShopPanel minions={match.player.tavern.shop} selectedId={selectedMinionId} onBuy={buyMinion} onSelect={selectMinion} onEdit={openEditor} />
          <DiscoverPanel
            discover={match.player.tavern.discover}
            selectedId={selectedMinionId}
            onChoose={chooseDiscover}
            onSelect={selectMinion}
            onEdit={openEditor}
          />
        </section>
        <BoardPanel
          side="player"
          title="玩家战场"
          health={match.player.health}
          armor={match.player.armor}
          slots={playerSlots}
          onSelect={selectMinion}
          onEdit={openEditor}
        />
      </div>
    </AppShell>
  );
}
