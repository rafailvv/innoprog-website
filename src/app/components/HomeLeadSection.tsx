import { HOME_DOUBTS_ANCHOR } from "../courseLeadEntries";
import swirl from "../../imports/MainScreenDesktop/28cb6142c60d2e2ea34c6d404d2f0ef611085859.opt.webp";
import { HomeApplicationDetails } from "./HomeCommercialBlocks";
import { InlineLeadForm } from "./InlineLeadForm";
import styles from "./HomeLeadSection.module.css";

export function HomeLeadSection() {
  return (
    <section className={styles.section} id="home-application" data-site-band="" data-name="заявка" data-home-lead-section aria-labelledby="home-application-title">
      <span className={styles.anchor} id={HOME_DOUBTS_ANCHOR} aria-hidden="true" />
      <div className={styles.art} aria-hidden="true"><div className={styles.artFrame}><div className={styles.artRotate}><div className={styles.artImage}><img src={swirl} alt="" loading="lazy" decoding="async" /></div></div></div></div>
      <div className={styles.content}>
        <header className={styles.heading}>
          <h2 id="home-application-title">Не знаете, какой курс выбрать?</h2>
          <p>Остались вопросы или не можете определиться с курсом? Оставьте свои контакты. Мы свяжемся с вами и&nbsp;всё расскажем</p>
        </header>
        <InlineLeadForm />
        <HomeApplicationDetails />
      </div>
    </section>
  );
}
