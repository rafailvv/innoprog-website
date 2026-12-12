"use client";

import { useState } from "react";
import styles from "./blog.module.css";

export function BillDemo() {
  const [total, setTotal] = useState(1000);
  const base = Math.floor(total / 3);
  const rest = total % 3;
  const variants = [
    { label: "Отбросить остаток", shares: [base, base, base] },
    { label: "Весь остаток первому", shares: [base + rest, base, base] },
    { label: "По рублю по очереди", shares: [base + Number(rest > 0), base + Number(rest > 1), base] },
  ];

  return <div className={styles.bill} role="group" aria-label="Как разделить счёт на троих">
    <strong>Выберите сумму счёта на троих</strong>
    <div className={styles.billChoices}>
      {[900, 1000, 1001].map(amount =>
        <button key={amount} type="button" aria-pressed={amount === total} onClick={() => setTotal(amount)}>{amount} ₽</button>
      )}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {variants.map(({ label, shares }) => (
        <div className={styles.billRow} key={label}>
          <span>{label}</span>
          <strong>{shares.join(" + ")} = {shares.reduce((a, b) => a + b)} ₽</strong>
        </div>
      ))}
      <p>{rest === 0 ? "Все три способа дают один ответ. На этой сумме ошибку не заметить."
        : rest === 1 ? "В первой строке потерялся рубль. Две другие версии пока не отличить друг от друга."
        : "В двух последних строках сумма верна. Но во второй первый друг платит на два рубля больше остальных."}</p>
    </div>
  </div>;
}
