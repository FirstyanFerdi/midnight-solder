import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { SpriteDefinition } from '../../art/SpriteFactory';
import { TOOL_SOLDER_SPRITE } from '../../art/sprites/foundationSprites';
import {
  TOOL_BRUSH_SPRITE,
  TOOL_CABLE_SPOOL_SPRITE,
  TOOL_DESOLDER_PUMP_SPRITE,
  TOOL_MULTIMETER_SPRITE,
  TOOL_SCREWDRIVER_SPRITE,
} from '../../art/sprites/workbenchSprites';
import { getEffectiveStats } from '../../engine/UpgradeEngine';
import { TOOL_SKIN_CATALOG } from '../../engine/MasteryEngine';
import { getToolPatinaMeta } from '../../data/workshopStyles';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { WorkbenchTool } from '../../types/game';
import { SpriteIcon } from '../common/SpriteIcon';

interface ToolDefinition {
  id: WorkbenchTool;
  sprite: SpriteDefinition;
  defaultHotkey: string;
}

const TOOL_LIST: ToolDefinition[] = [
  { id: 'SCREWDRIVER', sprite: TOOL_SCREWDRIVER_SPRITE, defaultHotkey: '1' },
  { id: 'BRUSH', sprite: TOOL_BRUSH_SPRITE, defaultHotkey: '2' },
  { id: 'MULTIMETER', sprite: TOOL_MULTIMETER_SPRITE, defaultHotkey: '3' },
  { id: 'SOLDER', sprite: TOOL_SOLDER_SPRITE, defaultHotkey: '4' },
  { id: 'DESOLDER_PUMP', sprite: TOOL_DESOLDER_PUMP_SPRITE, defaultHotkey: '5' },
  { id: 'CABLE', sprite: TOOL_CABLE_SPOOL_SPRITE, defaultHotkey: '6' },
];

export function ToolRack() {
  const selectedTool = useGameStore((s) => s.selectedTool);
  const setSelectedTool = useGameStore((s) => s.setSelectedTool);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const keyBindings = useGameStore((s) => s.keyBindings);
  const toolSkins = useGameStore((s) => s.toolSkins);
  const toolLayout = useGameStore((s) => s.toolLayout);
  const toolLoadouts = useGameStore((s) => s.toolLoadouts);
  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const level = useGameStore((s) => s.level);
  const moveToolLayoutItem = useGameStore((s) => s.moveToolLayoutItem);
  const [arrangeMode, setArrangeMode] = useState(false);

  const orderedTools = toolLayout
    .map((id) => TOOL_LIST.find((t) => t.id === id))
    .filter((t): t is ToolDefinition => Boolean(t));
  const renderedTools = orderedTools.length === TOOL_LIST.length ? orderedTools : TOOL_LIST;

  const effectiveStats = getEffectiveStats(ownedUpgrades, 0, {
    workshopStyle,
    level,
    toolLoadouts,
  });
  const hasBlower = effectiveStats.brushCleanMultiplier > 1;
  const order = activeOrders.find((o) => o.orderId === selectedOrderId) ?? null;

  const diagnosedPendingCount = order
    ? order.modules.filter((m) => m.isDiagnosed && !m.isCompleted).length
    : 0;
  const multimeterReadout = !order
    ? '---'
    : diagnosedPendingCount > 0
      ? `ERR ${diagnosedPendingCount}`
      : order.modules.every((m) => m.isCompleted)
        ? '5.0V'
        : 'STBY';

  return (
    <aside
      aria-label="Tray alat teknisi"
      className="w-56 xl:w-64 shrink-0 min-h-0 overflow-y-auto border-r-2 border-[#080B14] bg-[#0F1423]/95 p-3 xl:p-4 flex flex-col gap-2.5 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
          {ID_STRINGS.workbench.toolsTitle}
        </span>
        <button
          type="button"
          onClick={() => setArrangeMode((v) => !v)}
          className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
            arrangeMode
              ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
              : 'bg-[#1A3B3A] border-[#4EF0D0]/30 text-[#4EF0D0]'
          }`}
          title="Ubah urutan rak alat sesuai kenyamanan"
        >
          {arrangeMode ? 'Selesai' : keyBindings.tools.join('·')}
        </button>
      </div>

      {/* Layar Mini Multimeter */}
      <div className="rounded-lg border-2 border-[#080B14] bg-[#102A22] px-3 py-1.5 flex items-center justify-between shadow-inner">
        <span className="text-[10px] font-mono uppercase text-[#7CD689]">LCD METER</span>
        <span
          className={`font-mono text-xs font-bold tracking-widest ${
            diagnosedPendingCount > 0 ? 'text-[#E05A47]' : 'text-[#4EF0D0]'
          }`}
        >
          {multimeterReadout}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {renderedTools.map((tool, idx) => {
          const meta = ID_STRINGS.workbench.tools[tool.id];
          const active = selectedTool === tool.id;
          const hotkey = keyBindings.tools[idx] ?? tool.defaultHotkey;
          const baseDisplayName =
            tool.id === 'BRUSH' && hasBlower ? 'Blower Kompresor' : meta.name;
          const loadout = toolLoadouts?.[tool.id];
          const displayName = loadout?.customName ? loadout.customName : baseDisplayName;
          const patina = getToolPatinaMeta(loadout?.usesCount ?? 0);
          const modCount = loadout?.mods?.length ?? 0;
          const skinId = toolSkins[tool.id];
          const skinMeta = skinId
            ? TOOL_SKIN_CATALOG.find((sk) => sk.id === skinId)
            : undefined;

          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setSelectedTool(tool.id)}
              aria-pressed={active}
              title={
                `${displayName} · ${patina.label}` +
                (modCount > 0 ? ` · ${modCount} Mod` : '') +
                (skinMeta ? ` · Skin: ${skinMeta.name}` : '')
              }
              style={
                skinMeta && !active
                  ? { borderColor: skinMeta.accentHex }
                  : undefined
              }
              className={`text-left px-2.5 py-2 rounded-lg border-2 transition-all flex items-center gap-2.5 shadow-[2px_2px_0_#080B14] active:translate-y-0.5 ${
                active
                  ? 'bg-[#1E5631]/80 border-[#F5A623] text-[#EAE4D3]'
                  : 'bg-[#1A3B3A]/55 border-[#28365C] text-[#EAE4D3]/85 hover:border-[#4EF0D0]/60'
              }`}
            >
              <div
                className={`w-12 h-9 rounded border flex items-center justify-center shrink-0 overflow-hidden ${
                  active
                    ? 'bg-[#291918] border-[#F5A623]/70'
                    : 'bg-[#080B14]/80 border-[#28365C]'
                }`}
              >
                <SpriteIcon
                  sprite={tool.sprite}
                  scale={tool.sprite.width > 20 ? 1 : 1}
                  frame={tool.id === 'BRUSH' && hasBlower ? 1 : 0}
                  variant={
                    tool.id === 'BRUSH' && hasBlower
                      ? 'blower'
                      : tool.id === 'SOLDER' && active
                        ? 'hot'
                        : 'default'
                  }
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-xs truncate">{displayName}</span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#080B14] border border-[#F5A623]/40 text-[#F5A623]">
                    {hotkey}
                  </span>
                </div>
                <p className="text-[10px] leading-snug text-[#EAE4D3]/70 mt-0.5 line-clamp-2">
                  {meta.hint}
                </p>
                {(modCount > 0 || (loadout?.usesCount ?? 0) >= 15) && (
                  <div className="flex items-center gap-1.5 mt-1 text-[9px] font-mono">
                    {modCount > 0 && (
                      <span className="px-1 rounded bg-[#080B14] border border-[#4EF0D0]/35 text-[#4EF0D0]">
                        {modCount}/2 Mod
                      </span>
                    )}
                    {(loadout?.usesCount ?? 0) >= 15 && (
                      <span style={{ color: patina.badgeHex }}>{patina.label}</span>
                    )}
                  </div>
                )}
              </div>
              {arrangeMode && (
                <div
                  className="flex flex-col gap-0.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={idx === 0}
                    aria-label={`Naikkan ${displayName}`}
                    onClick={() => moveToolLayoutItem(idx, 'LEFT')}
                    className="p-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 disabled:opacity-30 hover:border-[#4EF0D0]"
                  >
                    <ArrowUp className="w-3 h-3 text-[#4EF0D0]" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === renderedTools.length - 1}
                    aria-label={`Turunkan ${displayName}`}
                    onClick={() => moveToolLayoutItem(idx, 'RIGHT')}
                    className="p-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 disabled:opacity-30 hover:border-[#4EF0D0]"
                  >
                    <ArrowDown className="w-3 h-3 text-[#F5A623]" />
                  </button>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
