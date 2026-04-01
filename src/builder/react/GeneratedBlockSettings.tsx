import { useEditor } from "@craftjs/core";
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
    <div className="space-y-3">
      {controls.map((control) => {
        const value = getControlValue(values, control.key);

        return (
          <label key={control.key} className="flex flex-col gap-2 text-sm text-foreground">
            <span className="font-medium">{control.label}</span>

            {control.type === "text" ? (
              <input
                className="rounded-md border bg-background px-3 py-2"
                onChange={handleTextChange(control.key)}
                placeholder={control.placeholder}
                type="text"
                value={typeof value === "string" ? value : ""}
              />
            ) : null}

            {control.type === "select" ? (
              <select
                className="rounded-md border bg-background px-3 py-2"
                onChange={handleSelectChange(control.key)}
                value={typeof value === "string" ? value : ""}
              >
                {control.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : null}

            {control.type === "boolean" ? (
              <span className="flex items-center gap-2">
                <input
                  checked={typeof value === "boolean" ? value : false}
                  onChange={handleBooleanChange(control.key)}
                  type="checkbox"
                />
                <span className="text-muted-foreground">Enabled</span>
              </span>
            ) : null}
          </label>
        );
      })}
    </div>
  );
}
