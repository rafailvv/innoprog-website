import Photo from "../../app/components/Photo";
import { teachers, type Teacher, type TeacherRole } from "./teacherData";
export type { TeacherRole } from "./teacherData";

function TeacherImage({ teacher }: { teacher: Teacher }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[32px]">
      <Photo
        alt={`Преподаватель ${teacher.name}`}
        title={`Преподаватель ${teacher.name}`}
        className="absolute inset-0 max-w-none object-cover object-bottom rounded-[32px] size-full"
        decoding="async"
        height={324}
        loading="lazy"
        src={teacher.image}
        width={302}
      />
    </div>
  );
}

function TeacherName({ teacher }: { teacher: Teacher }) {
  return (
    <>
      <span className="block">{teacher.nameLines[0]}</span>{" "}
      <span className="block">{teacher.nameLines[1]}</span>
    </>
  );
}

const russianPluralRules = new Intl.PluralRules("ru");

function TeacherExperience({ teacher }: { teacher: Teacher }) {
  const { experienceYears: years, experienceField = "разработки" } = teacher;
  const plural = russianPluralRules.select(years);
  const unit = plural === "one" ? "год" : plural === "few" ? "года" : "лет";

  return <>{years} {unit} опыта {experienceField}</>;
}

function DesktopTeacherCard({ teacher }: { teacher: Teacher }) {
  return (
    <article className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-[302px]" data-name={teacher.name}>
      <div className="h-[324px] relative rounded-[32px] shrink-0 w-full">
        <TeacherImage teacher={teacher} />
      </div>
      <div className="content-stretch flex flex-col gap-[16px] items-start min-h-[116px] relative shrink-0 text-center text-white w-full">
        <h3 className="font-['Raleway:Bold',sans-serif] font-bold leading-[36px] relative shrink-0 text-[40px] uppercase w-full">
          <TeacherName teacher={teacher} />
        </h3>
        <div className="flex flex-col gap-[6px] w-full">
          <p className="font-['Manrope:Regular',sans-serif] font-normal leading-[22px] relative shrink-0 text-[20px] w-full">{teacher.role}</p>
          <p className="font-['Manrope:Regular',sans-serif] leading-[20px] text-[16px] text-white/85">
            <TeacherExperience teacher={teacher} />
          </p>
        </div>
      </div>
    </article>
  );
}

export function DesktopTeacherCarousel({
  carouselId,
  course = false,
  preferredRole,
}: {
  carouselId: string;
  course?: boolean;
  preferredRole?: TeacherRole;
}) {
  const orderedTeachers = getOrderedTeachers(preferredRole);

  return (
    <div
      className={`content-stretch flex gap-[24px] items-center relative shrink-0 w-full site-carousel site-teachers-carousel${course ? " site-course-teachers-carousel" : ""}`}
      data-carousel={carouselId}
      data-carousel-loop="true"
      tabIndex={0}
    >
      {orderedTeachers.map((teacher) => <DesktopTeacherCard key={teacher.name} teacher={teacher} />)}
    </div>
  );
}

function MobileTeacherCard({ teacher, column, row }: { teacher: Teacher; column: number; row: number }) {
  return (
    <article className="content-stretch flex flex-col gap-[24px] items-center relative shrink-0 w-[167px]" data-name={teacher.name} style={{ gridColumn: column, gridRow: row }}>
      <div className="h-[179px] relative rounded-[32px] shrink-0 w-[167px]">
        <TeacherImage teacher={teacher} />
      </div>
      <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 text-center text-white w-full">
        <h3 className="font-['Manrope:Bold',sans-serif] font-bold leading-[18px] min-h-[36px] relative shrink-0 text-[20px] w-full">
          <TeacherName teacher={teacher} />
        </h3>
        <div className="flex flex-col gap-[4px] w-full">
          <p className="font-['Manrope:Regular',sans-serif] font-normal leading-[18px] relative shrink-0 text-[16px] tracking-[0.48px] w-full max-[430px]:text-[15px] max-[430px]:leading-[17px] max-[430px]:tracking-[0.3px]">{teacher.role}</p>
          <p className="font-['Manrope:Regular',sans-serif] leading-[16px] text-[12px] text-white/85">
            <TeacherExperience teacher={teacher} />
          </p>
        </div>
      </div>
    </article>
  );
}

function getOrderedTeachers(preferredRole?: TeacherRole) {
  if (!preferredRole) {
    return teachers;
  }

  return [
    ...teachers.filter((teacher) => teacher.role === preferredRole),
    ...teachers.filter((teacher) => teacher.role !== preferredRole),
  ];
}

export function MobileTeacherCarousel({ preferredRole }: { preferredRole?: TeacherRole }) {
  const orderedTeachers = getOrderedTeachers(preferredRole);

  return (
    <div className="grid auto-cols-[167px] grid-rows-[auto_auto] gap-[16px] items-start relative shrink-0 w-[350px] site-carousel site-mobile-teachers-carousel" data-carousel="mobile-teachers" data-carousel-loop="true" tabIndex={0}>
      {orderedTeachers.map((teacher, index) => {
        const group = Math.floor(index / 4);
        const position = index % 4;
        return <MobileTeacherCard key={teacher.name} teacher={teacher} column={group * 2 + position % 2 + 1} row={Math.floor(position / 2) + 1} />;
      })}
    </div>
  );
}
