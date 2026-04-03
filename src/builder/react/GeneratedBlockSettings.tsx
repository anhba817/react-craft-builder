import { useEditor } from "@craftjs/core";
import { Check, ChevronDown } from "lucide-react";
import type { ChangeEvent } from "react";
import type { BlockInspectorControl, BlockProps } from "@/blocks/types";

export type GeneratedBlockSettingsProps = {
  controls: BlockInspectorControl[];
  nodeId: string;
  values: BlockProps;
};

function getControlValue(values: BlockProps, key: string) {
  return values[key];
}

export function GeneratedBlockSettings({
  controls,
  nodeId,
  values,
}: GeneratedBlockSettingsProps) {
  const { actions } = useEditor();

  const updateProp = (key: string, value: string | boolean) => {
    actions.setProp(nodeId, (props: BlockProps) => {
      props[key] = value;
    });
  };

  const handleTextChange = (key: string) => (event: ChangeEvent<HTMLInputElement>) => {
    updateProp(key, event.target.value);
  };

  const handleSelectChange = (key: string) => (event: ChangeEvent<HTMLSelectElement>) => {
    updateProp(key, event.target.value);
  };

  const handleBooleanChange =
    (key: string) => (event: ChangeEvent<HTMLInputElement>) => {
      updateProp(key, event.target.checked);
    };

  return (
    <div className="space-y-2.5">
      {controls.map((control) => {
        const value = getControlValue(values, control.key);

        return (
          <label
            key={control.key}
            className="flex flex-col gap-2 rounded-[22px] border border-slate-800 bg-slate-950/60 p-2.5 text-sm text-slate-100"
          >
            <span className="font-medium text-slate-100">{control.label}</span>

            {control.type === "text" ? (
              <input
                className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-50 placeholder:text-slate-500 focus:border-blue-400/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                onChange={handleTextChange(control.key)}
                placeholder={control.placeholder}
                type="text"
                value={typeof value === "string" ? value : ""}
              />
            ) : null}

            {control.type === "select" ? (
              <span className="relative">
                <select
                  className="w-full appearance-none rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 pr-10 text-slate-50 focus:border-blue-400/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  onChange={handleSelectChange(control.key)}
                  value={typeof value === "string" ? value : ""}
                >
                  {control.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500" />
              </span>
            ) : null}

            {control.type === "boolean" ? (
              <span className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2">
                <span className="text-sm text-slate-300">Enabled</span>
                <input
                  className="peer sr-only"
                  checked={typeof value === "boolean" ? value : false}
                  onChange={handleBooleanChange(control.key)}
                  type="checkbox"
                />
                <span className="flex h-6 w-11 items-center rounded-full bg-slate-700 p-0.5 transition peer-checked:bg-blue-500">
                  <span className="flex size-5 items-center justify-center rounded-full bg-white text-blue-500 transition peer-checked:translate-x-5">
                    <Check className="size-3 opacity-0 transition peer-checked:opacity-100" />
                  </span>
                </span>
              </span>
            ) : null}
          </label>
        );
      })}
    </div>
  );
}
