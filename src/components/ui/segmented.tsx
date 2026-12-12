import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

export interface SegmentedOption<Value extends string> {
  value: Value;
  label: string;
}

/**
 * A segmented control, on Base UI's toggle group: one choice out of two to five equal ones, side by side, with
 * the chosen one lifted out of the track. Arrow keys move between the choices as well as Tab does.
 */
export function Segmented<Value extends string>({
  value,
  options,
  onChange,
  "aria-label": label,
}: {
  value: Value;
  options: readonly SegmentedOption<Value>[];
  onChange: (value: Value) => void;
  "aria-label": string;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      className="segmented"
      value={[value]}
      onValueChange={(next) => {
        // Pressing the chosen option again empties the group. A segmented control always has a choice,
        // so only a real change is passed on.
        const chosen = next[0];
        if (chosen !== undefined) onChange(chosen);
      }}
    >
      {options.map((option) => (
        <Toggle key={option.value} value={option.value} className="segment">
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
