type textAreaProps = {
  value: string;
  rows?: number;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  error?: boolean;
};

export function TextArea({ value, rows, onChange, error }: textAreaProps) {
  const borderColor = error
    ? "border-danger focus:border-danger focus:ring-2 focus:ring-danger/20"
    : "border-line focus:border-accent focus:ring-2 focus:ring-accent/20";
  return (
    <label className="flex flex-col">
      <span className="text-sm font-medium text-ink mb-1">Description</span>
      <textarea
        rows={rows}
        value={value}
        onChange={onChange}
        className={`px-3 py-2 rounded-lg border outline-none bg-surface text-sm ${
          borderColor
        }`}
      />
    </label>
  );
}
