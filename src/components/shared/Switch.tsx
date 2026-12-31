type Props = {
  label: string;
  detail?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function Switch({ label, detail, checked, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="flex min-h-14 w-full items-center gap-4 py-2 text-left"
      onClick={() => onChange(!checked)}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        {detail ? <span className="block text-sm text-quiet">{detail}</span> : null}
      </span>
      <span className={`h-8 w-[52px] shrink-0 rounded-full p-[3px] transition-colors ${checked ? "bg-tomato" : "bg-line"}`}>
        <span
          className={`block h-[26px] w-[26px] rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}
