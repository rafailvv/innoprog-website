"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Filter from "./Filter";
import s from "./olympiads.module.css";
import sirius from "./sirius.json";

const locations = sirius.groups.flat().sort((a, b) => a.localeCompare(b, "ru"));
const choices = { "": "Все группы регионов", ...Object.fromEntries(locations.map((name) => [name, name])) };

export default function SiriusSchedule({ slug }: { slug: string }) {
  const [region, setRegion] = useState("");
  const profile = sirius.profiles[slug as keyof typeof sirius.profiles];
  if (!profile) return null;
  return (
    <div className={s.sirius}>
      <p>Выберите регион, чтобы найти свой вариант. Здесь собраны разборы школьного этапа 2026 года на платформе «Сириус.Курсы». Если вашего региона в списке нет, уточните площадку в школе</p>
      <Filter name="Регион школьного этапа" value={region} choices={choices} onChange={setRegion} />
      <div aria-live="polite">
        {profile.dates.map((date, group) =>
          !region || sirius.groups[group].includes(region) ? (
            <div className={s.round} key={group}>
              <h3>Группа {group + 1} — {date}</h3>
              {profile.records.map(({ grade, minutes, points, pdf }) => (
                <a key={grade} href={pdf[group]} aria-label={"Разбор в PDF, " + grade + " кл., группа " + (group + 1)}>
                  <b>{grade} кл.</b>
                  <span>{minutes} мин, до {points} баллов</span>
                  <span>PDF <ArrowUpRight size={16} /></span>
                </a>
              ))}
            </div>
          ) : null,
        )}
      </div>
      <div className={s.links}>
        <a href={sirius.source}>График «Сириуса» <ArrowUpRight size={17} /></a>
        <a href={profile.source}>Условия и видеоразборы <ArrowUpRight size={17} /></a>
      </div>
    </div>
  );
}
