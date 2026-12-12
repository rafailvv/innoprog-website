import type { CSSProperties, ReactNode } from "react";
import { adultMobileCourseArtwork } from "../courseMobileHeroAssets";
import { MobileCourseHero } from "./MobileCourseHero";
import { adultCourseOverviewContent, type AdultCourseOverviewKey } from "./adultCourseOverviewContent";

function CourseLicense() {
  return (
    <div className="content-stretch flex items-center justify-center relative rounded-[32px] shrink-0">
      <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] font-['Manrope:Medium',sans-serif] font-medium leading-[0] relative shrink-0 text-[10px] text-black text-center tracking-[0.3px] uppercase">
        <p className="leading-[14px] mb-0"><a href="/license" className="hover:underline focus-visible:underline" style={{ color: "inherit", font: "inherit" }}>Образовательная лицензия</a></p>
        <p className="leading-[14px]">{`министерства образования и науки `}</p>
      </div>
    </div>
  );
}

function OutcomePill({ course }: { course: AdultCourseOverviewKey }) {
  const [first, second] = adultCourseOverviewContent[course].outcome;
  return (
    <div className="bg-white relative rounded-[32px] shrink-0 w-full">
      <div className="flex flex-row items-center justify-center size-full">
        <div className="content-stretch flex items-center justify-center px-[12px] py-[8px] relative size-full">
          <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] font-['Manrope:Regular',sans-serif] font-normal leading-[0] relative shrink-0 text-[14px] text-black text-center tracking-[0.42px] w-[289px]">
            <p className="leading-[17px] mb-0">{first}{" "}</p>
            <p className="leading-[17px]">{second}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MentoringPill() {
  return (
    <div className="bg-white relative rounded-[32px] shrink-0 w-full">
      <div className="flex flex-row items-center justify-center size-full">
        <div className="content-stretch flex items-center justify-center px-[16px] py-[8px] relative size-full">
          <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] flex-[1_0_0] font-['Manrope:Regular',sans-serif] font-normal leading-[0] min-w-px relative text-[14px] text-black text-center tracking-[0.42px]">
            <p className="leading-[17px] mb-0">Индивидуальное обучение</p>
            <p className="leading-[17px]">с наставником</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EnrollmentButton() {
  return (
    <button className="bg-[#9c78ff] cursor-pointer relative min-h-[44px] rounded-[40px] shrink-0 w-full z-20" data-application-open type="button">
      <span className="flex flex-row items-center justify-center size-full">
        <span className="content-stretch flex items-center justify-center px-[16px] py-[12px] relative size-full">
          <span className="block [text-box-edge:cap_alphabetic] [text-box-trim:trim-both] [word-break:break-word] font-['Manrope:SemiBold',sans-serif] font-semibold leading-[20px] relative min-w-0 text-center text-[16px] text-white tracking-[0.48px] uppercase">Открыт набор на обучение</span>
        </span>
      </span>
    </button>
  );
}

export function AdultMobileCoursePreload({ course }: { course: AdultCourseOverviewKey }) {
  return (
    <link
      rel="preload"
      as="image"
      type="image/avif"
      imageSrcSet={adultMobileCourseArtwork[course].avifSrcSet}
      imageSizes={adultMobileCourseArtwork[course].sizes}
      media="(width < 768px)"
      fetchPriority="high"
    />
  );
}

export function AdultMobileCourseIntro({ course, rating }: { course: AdultCourseOverviewKey; rating: ReactNode }) {
  const artwork = adultMobileCourseArtwork[course];
  const decodeWithFirstPaint = course === "frontend" || course === "cpp";
  return (
    <div
      className="relative flex min-h-[537px] w-[350px] flex-col justify-between gap-[12px] overflow-clip rounded-[32px] bg-[rgba(255,255,255,0.6)] p-[16px]"
      data-adult-mobile-course-intro
    >
      <div className="flex w-full flex-col items-center gap-[12px]">
        <CourseLicense />
        <div className="flex w-full flex-col gap-[12px]" data-adult-mobile-course-pills>
          <OutcomePill course={course} />
          <MentoringPill />
        </div>
      </div>
      <div
        className="site-adult-mobile-course-artwork flex w-full shrink-0 items-center justify-center px-[20px] py-[4px]"
        style={{ "--course-artwork-width": `${artwork.width}px` } as CSSProperties}
        data-adult-mobile-course-artwork
      >
        <MobileCourseHero avifSrcSet={artwork.avifSrcSet}>
          <img
            src={artwork.fallback}
            sizes={artwork.sizes}
            alt={artwork.alt}
            loading="eager"
            fetchPriority="high"
            decoding={decodeWithFirstPaint ? "sync" : "async"}
          />
        </MobileCourseHero>
      </div>
      <div className="flex w-full flex-col items-center gap-[12px]">
        {rating}
        <EnrollmentButton />
      </div>
    </div>
  );
}
