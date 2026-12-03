"use client";

import { useId, useState } from "react";
import { ADULT_NAV_LINKS, CHILD_COURSE_LINKS, ABOUT_SITE_LINKS } from "../../app/courseNavigation";
import { HeaderContactLinks, TRIAL_APPLICATION_HREF } from "./HeaderContactLinks";
import { CourseSectionNav, type CourseAudience } from "./CourseSectionNav";

const svgPaths = {
p10fe4280: "M114.301 48.6534H112.695V61.4152H114.301V48.6534Z",
p111ef500: "M254.123 0H240.569L257.439 22.6296H270.998L254.123 0Z",
p115ed500: "M201.61 9.39726C200.303 8.43551 198.812 7.71971 197.137 7.24981C195.461 6.77992 193.742 6.54276 191.988 6.54276C190.274 6.54276 188.577 6.77992 186.901 7.24981C185.226 7.71971 183.744 8.43551 182.455 9.39726C181.17 10.359 180.126 11.5667 179.328 13.0203C178.53 14.4739 178.131 16.1602 178.131 18.0837V29.5632C178.131 31.4867 178.53 33.1643 179.328 34.5959C180.126 36.0276 181.179 37.2264 182.485 38.1882C183.792 39.1499 185.283 39.8658 186.958 40.3357C188.634 40.8056 190.331 41.0427 192.045 41.0427C193.804 41.0427 195.51 40.8056 197.163 40.3357C198.816 39.8658 200.298 39.1499 201.61 38.1882C202.916 37.2264 203.969 36.0276 204.767 34.5959C205.565 33.1643 205.964 31.4867 205.964 29.5632V18.0837C205.964 16.1602 205.565 14.4739 204.767 13.0203C203.969 11.5667 202.916 10.359 201.61 9.39726ZM197.444 29.5632C197.444 30.7489 196.882 31.6492 195.76 32.264C194.637 32.8788 193.4 33.1862 192.05 33.1862C191.396 33.1862 190.743 33.116 190.089 32.971C189.436 32.8305 188.844 32.6022 188.313 32.2948C187.783 31.9873 187.362 31.6097 187.055 31.1574C186.748 30.7094 186.594 30.1736 186.594 29.5632V18.0837C186.594 17.4689 186.748 16.9156 187.055 16.4281C187.362 15.9363 187.77 15.5366 188.283 15.2336C188.791 14.9262 189.366 14.6935 190.002 14.5266C190.633 14.3641 191.278 14.2806 191.931 14.2806C192.624 14.2806 193.299 14.3509 193.953 14.4959C194.606 14.6408 195.198 14.8647 195.729 15.1721C196.26 15.4795 196.681 15.8792 196.983 16.371C197.29 16.8629 197.444 17.4338 197.444 18.0881V29.5632V29.5632Z",
p16f42000: "M81.2716 48.6534L76.2285 61.4152H77.9388L79.2456 58.1084H85.6612L86.968 61.4152H88.6739L83.6308 48.6534H81.2716ZM79.8244 56.6416L82.4556 49.9884L85.0867 56.6416H79.8244Z",
p19c58a00: "M0.254346 48.6529H0V61.4103H0.254346V61.4147H8.33199V59.9479H1.60939V55.7013H7.86715V54.2345H1.60939V50.1109H8.33199V48.6485H0.254346V48.6529Z",
p1add300: "M41.3785 7.03439H32.9194V22.2599C32.9588 22.2599 32.9676 22.5585 32.9501 23.1513C32.9281 23.7442 32.9194 24.4293 32.9194 25.2066L22.6798 7.03439H14.6504V40.6121H23.1096V23.4236L25.1926 27.3541L32.7922 40.6121H41.3741V7.03439H41.3785Z",
p1e39dff0: "M35.584 52.0178H48.0644L86.852 0H74.3716L35.584 52.0178Z",
p1ef19480: "M46.0101 56.848C46.0101 57.3794 45.9268 57.858 45.7558 58.2708C45.5935 58.6705 45.3611 59.0174 45.0717 59.294C44.7823 59.5707 44.4446 59.7771 44.0368 59.9221C43.6202 60.0714 43.1466 60.1504 42.6247 60.1504C42.1116 60.1504 41.6424 60.0758 41.2258 59.9221C40.8136 59.7727 40.4716 59.5663 40.1821 59.2897C39.8883 59.013 39.6603 58.6705 39.498 58.2708C39.3314 57.858 39.2437 57.3794 39.2437 56.848V48.649H37.6387V56.848C37.6387 57.555 37.7571 58.205 37.9939 58.7802C38.2351 59.3687 38.5815 59.8825 39.0288 60.3041C39.4761 60.7301 40.0199 61.0595 40.6382 61.2834C41.2434 61.503 41.9143 61.6172 42.6335 61.6172C43.3571 61.6172 44.0324 61.5074 44.6375 61.2834C45.2602 61.0595 45.7996 60.7301 46.2425 60.2997C46.6811 59.8781 47.0275 59.3687 47.2687 58.7758C47.5055 58.2006 47.6239 57.5506 47.6239 56.8436V48.6446H46.0145V56.848H46.0101Z",
p213f6200: "M65.7744 22.2599C65.8138 22.2599 65.827 22.5585 65.8051 23.1513C65.7831 23.7442 65.7744 24.4293 65.7744 25.2066L55.5392 7.03439H47.5098V40.6121H55.9689V23.4236L58.0519 27.3541L65.6516 40.6121H74.2335V7.03439H65.7744V22.2599Z",
p21e03d80: "M8.45917 6.97281H0V40.612H8.45917V6.97281Z",
p24c97600: "M100.058 48.6485H98.4485H94.1816V50.1109H98.4485V61.4103H100.058V50.1109H104.325V48.6485H100.058Z",
p251fd0f0: "M170.288 25.4223C171.432 23.6437 172.007 21.1976 172.007 18.0884C171.963 16.1254 171.617 14.4346 170.963 13.0249C170.31 11.6109 169.433 10.4691 168.328 9.58637C167.227 8.70806 165.916 8.06252 164.407 7.6541C162.894 7.24569 161.28 7.03928 159.566 7.03928H146.143V40.617H154.725V30.8766L165.446 45.2589H179.001L166.6 28.6281C168.13 27.9211 169.367 26.8583 170.288 25.4223ZM159.684 14.9528C161.035 14.9528 162.035 15.3525 162.688 16.1473C163.342 16.9466 163.67 17.8249 163.67 18.7866C163.67 19.7484 163.342 20.6267 162.688 21.426C162.035 22.2252 161.035 22.6205 159.684 22.6205H154.72V14.9484H159.684V14.9528Z",
p277c6d00: "M0 26.0124H13.5548L30.4293 3.38281H16.8745L0 26.0124Z",
p2994bec0: "M108.874 26.0117L92.0039 48.6413H105.559L122.433 26.0117H108.874Z",
p2a61d800: "M27.0345 50.4402C26.4205 49.8693 25.675 49.4214 24.8111 49.1096C23.9604 48.8022 22.9956 48.6485 21.952 48.6485H17.2422V61.4103H21.952C23 61.4103 23.9604 61.2566 24.8111 60.9492C25.6707 60.6374 26.4205 60.1938 27.0301 59.6317C27.644 59.0652 28.122 58.3801 28.4421 57.5896C28.7579 56.8167 28.9201 55.956 28.9201 55.0294C28.9201 54.116 28.7579 53.2596 28.4421 52.4823C28.122 51.7006 27.6484 51.0111 27.0345 50.4402ZM26.938 57.0802C26.6924 57.6731 26.3416 58.1869 25.8855 58.6041C25.4295 59.0213 24.8681 59.3551 24.2147 59.5878C23.5526 59.825 22.7895 59.9479 21.9432 59.9479H18.8428V50.1109H21.9432C22.7852 50.1109 23.5482 50.2294 24.2147 50.471C24.8681 50.7037 25.4251 51.0375 25.8811 51.4635C26.3372 51.8894 26.6924 52.4033 26.9336 53.0005C27.1836 53.6109 27.3107 54.2916 27.3107 55.0338C27.3151 55.7803 27.188 56.4698 26.938 57.0802Z",
p2ccd9200: "M130.215 48.4471C126.308 48.4471 123.133 51.4026 123.133 55.03C123.133 58.6618 126.312 61.613 130.215 61.613C134.122 61.613 137.302 58.6574 137.302 55.03C137.297 51.4026 134.122 48.4471 130.215 48.4471ZM130.215 60.155C127.194 60.155 124.738 57.8582 124.738 55.0344C124.738 52.2107 127.194 49.9139 130.215 49.9139C133.236 49.9139 135.692 52.2107 135.692 55.0344C135.692 57.8538 133.236 60.155 130.215 60.155Z",
p30670c00: "M136.943 10.7189C135.922 9.61223 134.645 8.72513 133.111 8.04884C131.58 7.37254 129.791 7.03439 127.747 7.03439H114.324V40.6121H122.783V30.7926H127.747C129.791 30.7926 131.58 30.4545 133.111 29.7782C134.641 29.1019 135.922 28.2016 136.943 27.0774C137.965 25.9531 138.728 24.6752 139.241 23.2392C139.75 21.8075 140.009 20.3539 140.009 18.8828C140.009 17.4072 139.754 15.958 139.241 14.522C138.733 13.0903 137.965 11.8212 136.943 10.7189ZM130.598 21.9525C129.962 22.8132 129.015 23.2436 127.747 23.2436H122.783V14.9567H127.747C129.015 14.9567 129.962 15.3871 130.598 16.2435C131.229 17.1042 131.55 18.0528 131.55 19.098C131.55 20.1432 131.234 21.0917 130.598 21.9525Z",
p33413b00: "M224.691 28.215H230.361V29.4446C230.361 30.7533 229.848 31.737 228.83 32.3914C227.809 33.0457 226.686 33.3751 225.458 33.3751C224.23 33.3751 223.108 33.0457 222.086 32.3914C221.064 31.737 220.555 30.7533 220.555 29.4446V17.9037C220.555 16.674 221.033 15.7255 221.994 15.0492C222.954 14.3729 224.024 14.0347 225.213 14.0347C226.151 14.0347 227.063 14.2719 227.94 14.7418C228.817 15.2117 229.484 15.9582 229.931 16.9815L236.983 13.6658C236.412 12.3176 235.685 11.189 234.807 10.2888C233.93 9.38849 232.97 8.66387 231.926 8.11054C230.883 7.5572 229.799 7.15758 228.677 6.91166C227.554 6.66573 226.44 6.54276 225.335 6.54276C223.7 6.54276 222.086 6.77992 220.494 7.24981C218.902 7.71971 217.481 8.43551 216.231 9.39726C214.986 10.359 213.986 11.5447 213.228 12.9588C212.473 14.3685 212.092 16.0197 212.092 17.8993V29.4402C212.092 31.3637 212.469 33.0545 213.228 34.5037C213.982 35.9573 214.986 37.165 216.231 38.1267C217.477 39.0885 218.898 39.8131 220.494 40.3049C222.086 40.7968 223.7 41.0427 225.335 41.0427C227.01 41.0427 228.646 40.7968 230.238 40.3049C231.83 39.8131 233.242 39.0885 234.465 38.1267C235.693 37.165 236.671 35.9573 237.408 34.5037C238.145 33.0501 238.513 31.3637 238.513 29.4402V21.0919H230.032L224.691 28.215Z",
p3d873900: "M103.844 9.39726C102.537 8.43551 101.046 7.71971 99.3709 7.24981C97.6958 6.77992 95.9768 6.54276 94.2226 6.54276C92.508 6.54276 90.8109 6.77992 89.1357 7.24981C87.4606 7.71971 85.9784 8.43551 84.6891 9.39726C83.4042 10.359 82.3605 11.5667 81.5624 13.0203C80.7643 14.4739 80.3652 16.1602 80.3652 18.0837V29.5632C80.3652 31.4867 80.7643 33.1643 81.5624 34.5959C82.3605 36.0276 83.413 37.2264 84.7198 38.1882C86.0266 39.1499 87.5176 39.8658 89.1928 40.3357C90.8679 40.8056 92.565 41.0427 94.2797 41.0427C96.0381 41.0427 97.744 40.8056 99.3973 40.3357C101.051 39.8658 102.533 39.1499 103.844 38.1882C105.151 37.2264 106.203 36.0276 107.001 34.5959C107.799 33.1643 108.198 31.4867 108.198 29.5632V18.0837C108.198 16.1602 107.799 14.4739 107.001 13.0203C106.203 11.5667 105.151 10.359 103.844 9.39726ZM99.6735 29.5632C99.6735 30.7489 99.1122 31.6492 97.9896 32.264C96.867 32.8788 95.6303 33.1862 94.2797 33.1862C93.6263 33.1862 92.9729 33.116 92.3194 32.971C91.666 32.8305 91.074 32.6022 90.5434 32.2948C90.0128 31.9873 89.5918 31.6097 89.2848 31.1574C88.9779 30.7094 88.8244 30.1736 88.8244 29.5632V18.0837C88.8244 17.4689 88.9779 16.9156 89.2848 16.4281C89.5918 15.9363 89.9997 15.5366 90.5127 15.2336C91.0214 14.9262 91.5959 14.6935 92.2317 14.5266C92.8632 14.3641 93.5079 14.2806 94.1613 14.2806C94.8541 14.2806 95.5295 14.3509 96.1829 14.4959C96.8363 14.6408 97.4283 14.8647 97.9589 15.1721C98.4895 15.4795 98.9105 15.8792 99.2131 16.371C99.52 16.8629 99.6735 17.4338 99.6735 18.0881V29.5632V29.5632Z",
p3f074c00: "M154.573 55.8335C154.573 57.2168 154.757 59.1843 154.757 59.1843C154.757 59.1843 154.117 57.8448 152.744 55.9214L147.57 48.6534H146.127V61.4152H147.732V54.235C147.732 52.8517 147.548 50.8843 147.548 50.8843C147.548 50.8843 148.192 52.2281 149.561 54.1516L154.735 61.4196H156.178V48.6578H154.573V55.8335V55.8335Z",
pa705100: "M67.5056 51.4113L68.6414 50.3749C65.8217 47.8058 61.2347 47.8058 58.4149 50.3749C57.0467 51.6177 56.2969 53.2733 56.2969 55.0299C56.2969 56.7866 57.0511 58.4422 58.4149 59.685C59.8226 60.9673 61.6776 61.6085 63.5282 61.6085C65.3787 61.6085 67.2337 60.9673 68.6414 59.685L67.5056 58.6486C65.313 60.6467 61.7434 60.6467 59.5507 58.6486C58.4895 57.6824 57.9019 56.3957 57.9019 55.0255C57.9019 53.6554 58.4851 52.3731 59.5507 51.4025C61.7434 49.4132 65.3086 49.4132 67.5056 51.4113Z"
};

function DesktopLogo() {
  return (
    <svg aria-hidden="true" className="block h-auto w-[190px]" viewBox="0 0 271.003 65">
      <g transform="translate(148.57 0)">
        <path d={svgPaths.p277c6d00} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p1e39dff0} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p2994bec0} fill="var(--fill-0, #9C78FF)" />
      </g>
      <g transform="translate(0 3.38)">
        <path d={svgPaths.p21e03d80} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p1add300} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p213f6200} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p3d873900} fill="var(--fill-0, #9C78FF)" />
        <path d={svgPaths.p30670c00} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p251fd0f0} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p115ed500} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p33413b00} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p111ef500} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p19c58a00} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p2a61d800} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p1ef19480} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.pa705100} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p16f42000} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p24c97600} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p10fe4280} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p2ccd9200} fill="var(--fill-0, #201C2D)" />
        <path d={svgPaths.p3f074c00} fill="var(--fill-0, #201C2D)" />
      </g>
    </svg>
  );
}

function Frame58({ childrenActive, childrenHref, childrenLinks }: { childrenActive?: boolean; childrenHref?: string; childrenLinks?: readonly {label: string; href: string}[] }) {
  const adultsMenuId = useId();
  const [adultsMenuOpen, setAdultsMenuOpen] = useState(false);

  return (
    <div className="bg-white content-stretch flex gap-[16px] items-center p-[32px] relative rounded-[40px] shrink-0 site-main-header__nav">
      <div
        className="site-main-header__nav-group"
        data-adult-dropdown-open={adultsMenuOpen}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setAdultsMenuOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && adultsMenuOpen) {
            setAdultsMenuOpen(false);
            event.currentTarget.querySelector("button")?.focus();
          }
        }}
      >
        <a className="h-[17px] relative shrink-0 w-[166px]" data-main-nav="adults" data-name="Text" href="/">
          <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">для взрослых</p>
        </a>
        <button
          aria-controls={adultsMenuId}
          aria-expanded={adultsMenuOpen}
          aria-haspopup="menu"
          aria-label="Показать направления для взрослых"
          className="site-main-header__adult-toggle"
          onClick={() => setAdultsMenuOpen((open) => !open)}
          type="button"
        >
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </button>
        <div aria-label="Направления для взрослых" className="site-main-header__dropdown" id={adultsMenuId} role="menu">
          {ADULT_NAV_LINKS.map(({ label, href }) => (
            <a href={href} key={href} role="menuitem">{label}</a>
          ))}
        </div>
      </div>
      <div className="site-main-header__nav-group">
        <a aria-current={childrenActive ? "location" : undefined} aria-haspopup="menu" className="h-[17px] relative shrink-0 w-[126px]" data-main-nav="children" data-name="Text" href={childrenHref || "/children"}>
        <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">для детей</p>
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </a>
        <div aria-label="Направления для детей" className="site-main-header__dropdown site-main-header__dropdown--children" role="menu">
          {(childrenLinks || CHILD_COURSE_LINKS).map(({ label, href }) => (
            <a href={href} key={label} role="menuitem">{label}</a>
          ))}
        </div>
      </div>
      <a className="relative shrink-0" data-main-nav="tariffs" data-name="Text" href="/tariffs">
        <p className="font-['Manrope:Regular',sans-serif] font-normal leading-[30px] text-[24px] text-black whitespace-nowrap">выгода</p>
      </a>
      <div className="site-main-header__nav-group">
        <a aria-haspopup="menu" className="h-[17px] relative shrink-0 w-[72px]" data-main-nav="about" data-name="Text" href="/about">
          <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">о нас</p>
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </a>
        <div aria-label="Информация об ИННОПРОГ" className="site-main-header__dropdown site-main-header__dropdown--about" role="menu">
          {ABOUT_SITE_LINKS.map(({ label, href }) => <a href={href} key={href} role="menuitem">{label}</a>)}
        </div>
      </div>
    </div>
  );
}

export function MainScreenDesktopHeader({
  childrenActive,
  childrenHref,
  childrenLinks,
  applicationHref,
  courseAudience,
}: {
  childrenActive?: boolean;
  childrenHref?: string;
  childrenLinks?: readonly { label: string; href: string }[];
  applicationHref?: string;
  courseAudience?: CourseAudience;
} = {}) {
  return (
    <div className="absolute content-stretch flex items-center justify-between left-[80px] rounded-[40px] site-main-header site-main-header--desktop top-[24px] w-[1280px]">
      <a aria-label="На главную" className="site-main-header__logo-button" data-site-home href="/">
        <DesktopLogo />
      </a>
      {courseAudience ? (
        <CourseSectionNav audience={courseAudience} />
      ) : (
        <Frame58 childrenActive={childrenActive} childrenHref={childrenHref} childrenLinks={childrenLinks} />
      )}
      <div className="site-main-header__actions">
        <HeaderContactLinks variant="desktop" />
        <a
          className="bg-[#464a6a] h-full relative rounded-[40px] shrink-0"
          data-application-open={applicationHref ? undefined : ""}
          data-site-trial={applicationHref ? undefined : ""}
          aria-haspopup={applicationHref ? undefined : "dialog"}
          data-name="кнопки пд"
          href={applicationHref ?? (courseAudience === "adult" ? `${TRIAL_APPLICATION_HREF}?entry=header-trial` : TRIAL_APPLICATION_HREF)}
        >
          <div className="flex flex-row items-center justify-center size-full">
            <div className="content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
              <p className="font-['Manrope:Medium',sans-serif] font-medium leading-[35px] relative shrink-0 text-[24px] text-white whitespace-nowrap">{applicationHref ? "подобрать курс" : "бесплатное занятие"}</p>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
