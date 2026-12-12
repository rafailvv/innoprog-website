import { useState } from "react";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import s from "./olympiads.module.css";

export default function Filter({
  name,
  value,
  choices,
  onChange,
}: {
  name: string;
  value: string;
  choices: Record<string, string>;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Select.Root
      open={open}
      onOpenChange={setOpen}
      value={value || "any"}
      onValueChange={(v) => onChange(v === "any" ? "" : v)}
    >
      <Select.Trigger
        {...(!open && { "aria-controls": undefined })}
        className={s.filter}
        aria-label={name}
        data-active={!!value}
      >
        <Select.Value>{choices[value] || choices[""]}</Select.Value>
        <Select.Icon asChild>
          <ChevronDown size={18} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className={s.menu}
          position="popper"
          sideOffset={6}
          align="start"
          collisionPadding={10}
        >
          <Select.Viewport>
            {["", ...Object.keys(choices).filter(Boolean)].map((k) => (
              <Select.Item className={s.option} key={k} value={k || "any"}>
                <Select.ItemText>{choices[k]}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
