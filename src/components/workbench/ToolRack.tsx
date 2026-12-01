import {
  Activity,
  Flame,
  Paintbrush,
  Power,
  Syringe,
  Wrench,
} from 'lucide-react';
import { ReactNode } from 'react';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { WorkbenchTool } from '../../types/game';

interface ToolDefinition {
  id: WorkbenchTool;
  hotkey: string;
  icon: ReactNode;
}

const TOOL_LIST: ToolDefinition[] = [
  { id: 'SCREWDRIVER', hotkey: '1', icon: <Wrench className="w-5 h-5" /> },
  { id: 'BRUSH', hotkey: '2', icon: <Paintbrush className="w-5 h-5" /> },
  { id: 'MULTIMETER', hotkey: '3', icon: <Activity className="w-5 h-5" /> },
  { id: 'SOLDER', hotkey: '4', icon: <Flame className="w-5 h-5" /> },
  { id: 'DESOLDER_PUMP', hotkey: '5', icon: <Syringe className="w-5 h-5" /> },
  { id: 'POWER_PROBE', hotkey: '6', icon: <Power className="w-5 h-5" /> },
];

export function ToolRack() {
  const selectedTool = useGameStore((s) => s.selectedTool);
  const setSelectedTool = useGameStore((s) => s.setSelectedTool);

  return (
    <aside className="w-60 shrink-0 border-r border-[#EAE4D3]/15 bg-[#0F1423]/90 p-4 flex flex-col gap-3">
      <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
        {ID_STRINGS.workbench.toolsTitle} (1–6)
      </div>

      <div className="flex flex-col gap-2">
        {TOOL_LIST.map((tool) => {
          const meta = ID_STRINGS.workbench.tools[tool.id];
          const active = selectedTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setSelectedTool(tool.id)}
              className={`text-left px-3 py-2.5 rounded-lg border transition-all flex items-start gap-2.5 ${
                active
                  ? 'bg-[#1E5631]/70 border-[#F5A623] text-[#EAE4D3] shadow-[0_0_12px_rgba(245,166,35,0.25)]'
                  : 'bg-[#1A3B3A]/45 border-[#EAE4D3]/15 text-[#EAE4D3]/80 hover:border-[#4EF0D0]/50'
              }`}
            >
              <div
                className={`mt-0.5 p-1.5 rounded ${
                  active ? 'bg-[#F5A623] text-[#0F1423]' : 'bg-[#0F1423] text-[#4EF0D0]'
                }`}
              >
                {tool.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-sm truncate">{meta.name}</span>
                  <span className="font-mono text-[11px] px-1.5 py-0.2 rounded bg-[#0F1423] text-[#F5A623]">
                    {tool.hotkey}
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-[#EAE4D3]/65 mt-0.5">
                  {meta.hint}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
