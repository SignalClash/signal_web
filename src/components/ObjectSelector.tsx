import { useCurrentAccount, useSuiClientQuery } from "@mysten/dapp-kit";
import { useMemo } from "react";
import { Input, Label } from "./ui";
import { shortId } from "@/lib/bytes";
import { ChevronDown } from "lucide-react";

interface ObjectSelectorProps {
  value: string;
  onChange: (val: string) => void;
  // If provided, fetches owned objects of this type
  moveType?: string;
  // Static options
  options?: { label: string; value: string }[];
  label?: string;
  placeholder?: string;
  helpText?: React.ReactNode;
}

export function ObjectSelector({
  value,
  onChange,
  moveType,
  options = [],
  label,
  placeholder,
  helpText,
}: ObjectSelectorProps) {
  const account = useCurrentAccount();
  const { data: ownedObjects } = useSuiClientQuery(
    "getOwnedObjects",
    {
      owner: account?.address || "",
      filter: moveType ? { StructType: moveType } : undefined,
      options: { showContent: true },
    },
    {
      enabled: !!account?.address && !!moveType,
      refetchInterval: 5000,
    },
  );

  const allOptions = useMemo(() => {
    const list = [...options];
    if (ownedObjects?.data) {
      ownedObjects.data.forEach((obj) => {
        const id = obj.data?.objectId;
        if (id) {
          // We can try to extract more info here if needed
          // For now, just show ID
          list.push({
            label: `Owned: ${shortId(id)}`,
            value: id,
          });
        }
      });
    }
    // Deduplicate by value just in case
    return Array.from(new Map(list.map((item) => [item.value, item])).values());
  }, [options, ownedObjects]);

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}

      <div className="flex flex-col gap-2">
        {/* Manual Input */}
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "0x..."}
        />

        {/* Quick Select Dropdown (only if options exist) */}
        {allOptions.length > 0 && (
          <div className="relative">
            <select
              className="h-9 w-full appearance-none rounded-xl border border-white/5 bg-white/5 px-3 pr-8 text-xs text-white/70 outline-none transition hover:bg-white/10 focus:bg-white/10"
              onChange={(e) => {
                if (e.target.value) {
                  onChange(e.target.value);
                  // We deliberately leave the value as selected or reset?
                  // Usually reset so they can re-select if they cleared input manually.
                  e.target.value = "";
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>
                ⬇️ Select from list / wallet...
              </option>
              {allOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({shortId(opt.value)})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/50">
              <ChevronDown size={14} />
            </div>
          </div>
        )}
      </div>

      {helpText && <p className="text-xs text-white/50">{helpText}</p>}
    </div>
  );
}
