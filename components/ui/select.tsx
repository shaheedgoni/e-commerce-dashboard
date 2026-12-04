type selectProps = {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
};

export default function Select({
  label,
  value,
  onChange,
  children,
}: selectProps) {
  return (
    <label className="flex flex-col gap-1.5 w-full">
      <span className="text-xs text-ink-secondary">{label}</span>

      <select
        value={value}
        onChange={onChange}
        className="h-10 px-3 rounded-lg outline-none border border-line bg-surface text-sm focus:border-accent focus:ring-2 focus:ring-accent/20"
      >
        {children}
      </select>
    </label>
  );
}
