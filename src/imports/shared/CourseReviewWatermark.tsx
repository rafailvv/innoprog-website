"use client";

import { useNearViewport } from "../../app/components/NearViewportImage";
import mark from "./reviewsMark.svg";
import desktopRing from "./reviewsRingDesktop.svg";
import mobileRing from "./reviewsRingMobile.svg";

function Artwork({ mobile }: { mobile: boolean }) {
  const ringSize = mobile
    ? "h-[hypot(-76.3834cqw,23.6123cqh)] w-[hypot(23.6166cqw,76.3877cqh)]"
    : "h-[hypot(-76.3833cqw,23.6122cqh)] w-[hypot(23.6167cqw,76.3878cqh)]";
  return (
    <>
      <div className="absolute flex inset-[-4.44%_-4.48%_-4.48%_-4.43%] items-center justify-center" style={{ containerType: "size" }}>
        <div className={`flex-none rotate-[72.82deg] ${ringSize}`}>
          <div className="relative size-full" data-name="Group">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 290.859 290.824">
              <use href={`${mobile ? mobileRing : desktopRing}#art`} />
            </svg>
          </div>
        </div>
      </div>
      <div className="absolute inset-[16.76%_15.75%_17.88%_16.47%]" data-name="Group">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 226.383 218.291">
          <use href={`${mark}#art`} />
        </svg>
      </div>
    </>
  );
}

// Preserve the original artwork and rotation for each layout. The review
// section is far below the hero, so load the vector paths only when needed.
export function CourseReviewWatermark({ mobile = false }: { mobile?: boolean }) {
  const position = mobile ? "left-[calc(50%+0.5px)] opacity-10" : "left-1/2 opacity-20";
  const [container, visible] = useNearViewport<HTMLDivElement>();
  return (
    <div ref={container} aria-hidden="true" className={`-translate-x-1/2 -translate-y-1/2 absolute ${position} overflow-clip size-[334px] top-[calc(50%+0.5px)]`} data-name="avatar">
      {visible && <Artwork mobile={mobile} />}
      <noscript><Artwork mobile={mobile} /></noscript>
    </div>
  );
}
