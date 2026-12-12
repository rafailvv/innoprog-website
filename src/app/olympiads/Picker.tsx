"use client";
import { Logo } from "./Logo";
import * as Dialog from "@radix-ui/react-dialog";
import { useState, useRef } from "react";
import { X, Sparkles, ArrowUpRight, LoaderCircle, GraduationCap, Code2, Trophy, Target } from "lucide-react";
import {
  directions,
  classify,
  experience,
  goals,
  records,
  topics,
  pathFor,
  recommend,
  type Profile,
  type Olympiad,
} from "./catalog";
import school from "../children/school/school.module.css";

import s from "./olympiads.module.css";

export const grades = Array.from({ length: 11 }, (_, i) => i + 1);
export default function Picker({
  items,
  grade,
  now,
  useGateway,
}: {
  items: Olympiad[];
  grade: number;
  now: string;
  useGateway: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile>();
  const dialog = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const contact = /@|https?:|(?:\d[ ()+-]*){7}/i.test(text);
  const choices = profile && recommend(profile, now, items);
  const missing =
    profile &&
    [
      !profile.grade && "класс",
      profile.experience === "unknown" && "какие задачи решаете сами",
      profile.record === "unknown" && "участвовали ли раньше и проходили ли отбор",
    ].filter(Boolean);

  async function submit() {
    const input = text.trim();
    const local = classify(input);
    let parsed = local;
    setBusy(true);
    try {
      if (useGateway && !contact) {
        const res = await fetch("/api/olympiads/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: input, grade }),
          signal: AbortSignal.timeout(13500),
        });
        if (res.ok) {
          const ai: Profile = await res.json();
          parsed = { ...ai, grade: local.grade || ai.grade, direction: local.direction, team: local.team };
        }
      }
    } catch {
      /* Continue with local matching on a timeout or network error. */
    }
    setProfile({ ...parsed, grade: parsed.grade || grade });
    if (dialog.current) dialog.current.scrollTop = 0;
    setBusy(false);
  }
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-controls={open ? "olympiad-picker" : undefined} className={s.primary}>
        <Sparkles size={24} />
        <span>
          <b>AI-подбор олимпиад</b>
          <small>По вашему опыту и цели</small>
        </span>
        <ArrowUpRight size={21} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content ref={dialog} id="olympiad-picker" className={s.dialog}>
          <Dialog.Close aria-label="Закрыть" className={s.close}>
            <X />
          </Dialog.Close>
          <Dialog.Title>{profile ? "Ваш подбор" : "Какие олимпиады мне подойдут?"}</Dialog.Title>
          <Dialog.Description>
            {profile
              ? [
                  profile.grade && profile.grade + " класс",
                  experience[profile.experience]?.toLowerCase(),
                  records[profile.record]?.toLowerCase(),
                  goals[profile.goal]?.toLowerCase(),
                  profile.direction ? directions[profile.direction] : topics[profile.topic]?.toLowerCase(),
                ]
                  .filter(Boolean)
                  .join(", ") || "Расскажите о своём опыте"
              : "Ответьте одним сообщением"}
          </Dialog.Description>
          {!profile && (
            <form
              className="ym-hide-content"
              onSubmit={(e) => {
                e.preventDefault();
                if (!busy && text.trim()) void submit();
              }}
            >
              <fieldset disabled={busy}>
                <div className={s.questions}>
                  <span>
                    <GraduationCap />В каком вы классе?
                  </span>
                  <span>
                    <Code2 />
                    На каком языке пишете? Какие задачи решаете без подсказок?
                  </span>
                  <span>
                    <Trophy />
                    Где уже участвовали и как прошли отбор?
                  </span>
                  <span>
                    <Target />
                    Что важнее — практика, ближайший старт или поступление?
                  </span>
                </div>
                <textarea
                  aria-label="Рассказ о себе"
                  className="ym-disable-keys"
                  autoFocus
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={400}
                  rows={4}
                  placeholder={
                    "Я в " +
                    (grade || 8) +
                    " классе. Пишу на Python, решаю задачи на массивы. Раньше не участвовал, хочу попробовать силы"
                  }
                />
                <button type="submit" disabled={!text.trim() || busy} aria-live="polite">
                  {busy ? (
                    <>
                      <LoaderCircle />
                      Сверяем опыт и условия участия…
                    </>
                  ) : (
                    "Подобрать олимпиады"
                  )}
                </button>
              </fieldset>
            </form>
          )}
          <div aria-live="polite">
            {profile && (
              <div className={s.recommendations}>
                {!!missing.length && <small>Для оценки шансов уточните {missing.join(", ")}</small>}
                {profile.grade > 0 && choices.length === 0 && (
                  <p>
                    Пока нет подходящих стартов. Попробуйте выбрать другую цель или потренироваться по архиву
                  </p>
                )}
                {choices.map(({ item, reason, status, chance }) => (
                  <a href={pathFor(item)} key={item.slug}>
                    <b className={s.choiceName}>
                      <Logo slug={item.slug} />
                      <span>{item.name}{item.fee && ", взнос " + item.fee}</span> <ArrowUpRight size={17} />
                    </b>
                    <small>{reason}</small>
                    <small>{status}</small>
                    {chance && (
                      <span className={s.chance}>
                        Шанс пройти первый отбор <b>≈ {chance}</b>
                      </span>
                    )}
                  </a>
                ))}
                {choices.some((c) => c.chance) && (
                  <small>Примерная оценка по вашему описанию для участия с начала сезона</small>
                )}
                <button className={school.button} onClick={() => setProfile(undefined)}>
                  Уточнить описание
                </button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
