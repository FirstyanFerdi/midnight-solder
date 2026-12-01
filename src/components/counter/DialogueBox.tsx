interface DialogueBoxProps {
  speaker: string;
  role?: string;
  text: string;
}

export function DialogueBox({ speaker, role, text }: DialogueBoxProps) {
  return (
    <div className="rounded-lg border-2 border-[#F5A623] bg-[#0F1423]/95 px-4 py-3 shadow-lg animate-pop-in">
      <div className="flex items-baseline gap-2 mb-1">
        <span className="font-mono font-bold text-sm text-[#F5A623]">{speaker}</span>
        {role && <span className="text-xs text-[#4EF0D0]/80">· {role}</span>}
      </div>
      <p className="text-sm leading-relaxed text-[#EAE4D3] line-clamp-3">{text}</p>
    </div>
  );
}
