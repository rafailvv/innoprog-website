import blog from "../blog/blog.module.css";
import type { ReactNode } from "react";
import ChildrenShell from "../children/ChildrenShell";
import { childrenCoursePaths } from "../children/courses/course-paths";
import CourseArrow from "../children/courses/CourseArrow";
import school from "../children/school/school.module.css";
import s from "./olympiads.module.css";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ChildrenShell className={s.shell} schoolHeader applicationHref={childrenCoursePaths.olympiad}>
      <main className={s.main}>
        {children}
        <section className={school.container} id="application">
          <div className={blog.indexCta + " " + s.coach}>
            <div>
              <h2>Подготовка с преподавателем</h2>
              <p>
                На индивидуальных занятиях для школьников 12–17 лет разберём задачи прошлых лет и составим
                план до ближайшего тура
              </p>
            </div>
            <a className={school.button + " " + school.detailLink} href={childrenCoursePaths.olympiad}>
              посмотреть курс <CourseArrow />
            </a>
          </div>
        </section>
      </main>
    </ChildrenShell>
  );
}
