import { useEffect, useState } from "react";
import { coursePromoThrough } from "./standardCoursePricing";

export function useCoursePromoDate() {
  const [promoThrough, setPromoThrough] = useState("");

  useEffect(() => {
    const updatePromoPeriod = () => setPromoThrough(coursePromoThrough(Date.now()));
    updatePromoPeriod();
    window.addEventListener("focus", updatePromoPeriod);
    const interval = window.setInterval(updatePromoPeriod, 60_000);
    return () => {
      window.removeEventListener("focus", updatePromoPeriod);
      window.clearInterval(interval);
    };
  }, []);

  return promoThrough;
}
