"use client";

import { Play, Terminal } from "lucide-react";
import { useState } from "react";
import styles from "./page.module.css";

export default function FirstProgram() {
  const [hasRun, setHasRun] = useState(false);

  return (
    <div className={styles.editor}>
      <div className={styles.editorBar}>
        <span className={styles.editorDots} aria-hidden="true"><i /><i /><i /></span>
        <span>first_program.py</span>
      </div>
      <pre className={styles.code}><code>
        <span><span className={styles.lineNumber} aria-hidden="true">1</span><b>print</b>(<em>"Вход открыт!"</em>)</span>
        <span><span className={styles.lineNumber} aria-hidden="true">2</span><b>print</b>(<em>"Вход открыт!"</em>)</span>
      </code></pre>
      <div className={styles.editorBottom}>
        <button type="button" className={styles.runButton} onClick={() => setHasRun(!hasRun)}>
          {hasRun ? "Очистить вывод" : <><Play aria-hidden="true" size={16} fill="currentColor" /> Запустить пример</>}
        </button>
        <div className={styles.output}>
          <div><Terminal aria-hidden="true" size={16} /> Вывод программы</div>
          <div className={styles.outputValue} role="status">
            {hasRun ? <code>{"Вход открыт!\nВход открыт!"}</code> : "Здесь появится результат"}
          </div>
        </div>
      </div>
    </div>
  );
}
