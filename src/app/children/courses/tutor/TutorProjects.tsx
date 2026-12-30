"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Flag, Lightbulb, Minus, Plus, RotateCcw, Undo2 } from "lucide-react";
import type { CourseExample } from "../course-data";
import course from "../course.module.css";
import styles from "./projects.module.css";

const weights = [8, 4, 2, 1];

function Lighthouse() {
  const [number, setNumber] = useState(13);
  const sum = weights.filter(weight => number & weight).join(" + ") || "0";
  return (
    <div className={styles.lighthouse}>
      <span>Нажимайте на огни, чтобы собрать число 14</span>
      <div className={styles.bits}>
        {weights.map(weight => {
          const lit = Boolean(number & weight);
          return (
            <button type="button" key={weight} aria-label={`Огонь со значением ${weight}`} aria-pressed={lit}
              onClick={() => setNumber(value => value ^ weight)}>
              <small>{weight}</small>
              <Lightbulb aria-hidden="true" />
              <b>{Number(lit)}</b>
            </button>
          );
        })}
      </div>
      <output>{number === 14 && <Check aria-label="Верно" />}{sum} = {number}</output>
    </div>
  );
}

const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function Weather() {
  const [values, setValues] = useState([14, 17, 15, 21, 24, 19, 16]);
  const [selected, setSelected] = useState(4);
  const average = values.reduce((sum, v) => sum + v, 0) / values.length;
  const change = (delta: number) => setValues(prev => prev.map((v, i) => i === selected ? v + delta : v));
  return (
    <div className={styles.weather}>
      <span>Выберите день и измените температуру</span>
      <div className={styles.chart}>
        {values.map((value, i) => (
          <button type="button" key={days[i]} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            {value}°<i style={{ height: `${value * 2}%` }} />{days[i]}
          </button>
        ))}
      </div>
      <div className={styles.reading}>
        <button type="button" aria-label="Уменьшить температуру" disabled={values[selected] <= 1} onClick={() => change(-1)}><Minus /></button>
        {days[selected]} {values[selected]}°
        <button type="button" aria-label="Увеличить температуру" disabled={values[selected] >= 30} onClick={() => change(1)}><Plus /></button>
        <output>Среднее за неделю — {average.toLocaleString("ru-RU", { maximumFractionDigits: 1 })}°</output>
      </div>
    </div>
  );
}

const moves = [
  { icon: ArrowLeft, name: "Влево", step: -1 },
  { icon: ArrowUp, name: "Вверх", step: -6 },
  { icon: ArrowDown, name: "Вниз", step: 6 },
  { icon: ArrowRight, name: "Вправо", step: 1 },
];
const walls = [2, 7, 10, 15];

function Courier({ src }: { src: string }) {
  const [path, setPath] = useState([12]);
  const position = path[path.length - 1];
  const done = position === 5;
  const canGo = (step: number) => {
    const next = position + step;
    return !done && next >= 0 && next < 18 && !walls.includes(next) &&
      Math.abs(next % 6 - position % 6) <= 1;
  };
  return (
    <div className={styles.courier}>
      <output>{done ? "Посылка доставлена!" : "Дойдите до флажка"} <span>Шагов — {path.length - 1}</span></output>
      <div className={styles.map} role="img" aria-label={`Робот в строке ${Math.floor(position / 6) + 1}, столбце ${position % 6 + 1}, финиш в правом верхнем углу`}>
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i} data-wall={walls.includes(i)} data-visited={path.includes(i)}>
            {position === i ? <img src={src} alt="" /> : i === 5 ? <Flag /> : null}
          </span>
        ))}
      </div>
      <div className={styles.commands}>
        {moves.map(({ icon: Icon, name, step }) => (
          <button type="button" key={name} aria-label={name} disabled={!canGo(step)}
            onClick={() => setPath([...path, position + step])}><Icon /></button>
        ))}
        <button type="button" aria-label="Отменить шаг" disabled={path.length === 1} onClick={() => setPath(path.slice(0, -1))}><Undo2 /></button>
        <button type="button" aria-label="В начало маршрута" onClick={() => setPath([12])}><RotateCcw /></button>
      </div>
    </div>
  );
}

const subjects = ["Системы счисления", "Электронные таблицы", "Алгоритмы"];

export default function TutorProjects({ examples }: { examples: CourseExample[] }) {
  const [active, setActive] = useState(0);
  const { title, image, studentPhoto } = examples[active];
  return (
    <div className={`${course.practiceGrid} ${styles.grid}`}>
      <div className={styles.board} data-project={active} role="group" aria-label={title} id="tutor-project">
        <div className={styles.top}>
          <img className={styles.icon} {...image} width={480} height={480} loading="lazy" />
          <div aria-live="polite">
            <span>{subjects[active]}</span>
            <h3>{title}</h3>
          </div>
          <img className={styles.call} {...studentPhoto} width={480} height={270} loading="lazy" />
        </div>
        <div className={styles.demo}>
          {/* Keep each attempt and reserve the tallest panel when changing projects. */}
          <div aria-hidden={active !== 0}><Lighthouse /></div>
          <div aria-hidden={active !== 1}><Weather /></div>
          <div aria-hidden={active !== 2}><Courier src={examples[2].image.src} /></div>
        </div>
        <div className={styles.pager}>
          <button type="button" aria-label="Предыдущий проект" onClick={() => setActive((active + examples.length - 1) % examples.length)}><ArrowLeft /></button>
          <span>{active + 1} из {examples.length}</span>
          <button type="button" aria-label="Следующий проект" onClick={() => setActive((active + 1) % examples.length)}><ArrowRight /></button>
        </div>
      </div>
      <div role="group" aria-label="Выберите проект" className={styles.options}>
        {examples.map((example, i) => (
          <button type="button" key={example.title} aria-pressed={i === active} aria-controls="tutor-project"
            onClick={() => {
              setActive(i);
              const board = document.getElementById("tutor-project");
              if (board && board.getBoundingClientRect().top < 0) board.scrollIntoView({ block: "center" });
            }}>
            <b>{example.title}<ArrowRight aria-hidden="true" /></b>
            <span>{example.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
