import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { MapPin, Check, ChevronDown, X } from "lucide-react";
import { cityNames, locations, findPlaces } from "./geography";
import s from "./olympiads.module.css";

export default function PlacePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, show] = useState(false);
  const [query, search] = useState("");
  const options = findPlaces(query);
  function choose(key: string) {
    onChange(key);
    show(false);
    search("");
  }
  return (
    <div className={s.place}>
      <Popover.Root
        open={open}
        onOpenChange={(v) => {
          show(v);
          search("");
        }}
      >
        <Popover.Trigger
          {...(!open && { "aria-controls": undefined })}
          aria-label={"Город или регион" + (value ? " — " + locations[value] : "")}
          className={s.filter}
          data-active={!!value}
        >
          <MapPin size={17} />
          <span>{locations[value] || "Город или регион"}</span>
          <ChevronDown size={17} />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content className={s.pop} sideOffset={6} align="start" collisionPadding={10}>
            <Command label="Выбор региона" shouldFilter={false} loop>
              <Command.Input
                aria-label="Поиск города или региона"
                placeholder="Например, Казань"
                value={query}
                onValueChange={search}
              />
              <Command.List>
                <Command.Empty>Ничего не найдено. Введите название региона</Command.Empty>
                {!query && (
                  <Command.Item value="all" onSelect={() => choose("")}>
                    Все регионы{!value && <Check size={17} />}
                  </Command.Item>
                )}
                {options.map((p) => (
                  <Command.Item key={p.key} value={p.key} onSelect={() => choose(p.key)}>
                    <span>
                      {p.name}
                      {p.cities && <small>{cityNames(p.cities)}</small>}
                    </span>
                    {value === p.key && <Check size={17} />}
                  </Command.Item>
                ))}
              </Command.List>
            </Command>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {value && (
        <button aria-label="Сбросить регион" onClick={() => choose("")}>
          <X size={18} />
        </button>
      )}
    </div>
  );
}
