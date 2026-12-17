import PcCompactLoadout from "/src/components/shared/actors/pc/variants/compact/panels/PcCompactLoadout";
import PcCompactHome from "/src/components/shared/actors/pc/variants/compact/panels/PcCompactHome";

export default function MainTab({
  player,
  setPlayer,
  isEditMode = false,
  searchQuery = "",
  onNavigate,
}) {
  return (
    <>
      <PcCompactLoadout
        pc={player}
        onUpdate={setPlayer}
        isInteractive={isEditMode}
        searchQuery={searchQuery}
      />
      <PcCompactHome
        player={player}
        searchQuery={searchQuery}
        onNavigate={onNavigate}
      />
    </>
  );
}
