import cppCompact from "./shared/course-heroes/mobile/cpp-540.avif";
import cppFull from "./shared/course-heroes/mobile/cpp-800.avif";
import cppFallback from "./shared/course-heroes/mobile/cpp-800.webp";
import dataAnalystCompact from "./shared/course-heroes/mobile/data-analyst-540.avif";
import dataAnalystFull from "./shared/course-heroes/mobile/data-analyst-800.avif";
import dataAnalystFallback from "./shared/course-heroes/mobile/data-analyst-800.webp";
import dataScienceCompact from "./shared/course-heroes/mobile/data-science-540.avif";
import dataScienceFull from "./shared/course-heroes/mobile/data-science-800.avif";
import dataScienceFallback from "./shared/course-heroes/mobile/data-science-800.webp";
import frontendCompact from "./shared/course-heroes/mobile/frontend-540.avif";
import frontendFull from "./shared/course-heroes/mobile/frontend-800.avif";
import frontendFallback from "./shared/course-heroes/mobile/frontend-800.webp";
import javaCompact from "./shared/course-heroes/mobile/java-540.avif";
import javaFull from "./shared/course-heroes/mobile/java-800.avif";
import javaFallback from "./shared/course-heroes/mobile/java-800.webp";
import mlEngineerCompact from "./shared/course-heroes/mobile/ml-engineer-540.avif";
import mlEngineerFull from "./shared/course-heroes/mobile/ml-engineer-800.avif";
import mlEngineerFallback from "./shared/course-heroes/mobile/ml-engineer-800.webp";
import mobileDeveloperCompact from "./shared/course-heroes/mobile/mobile-developer-540.avif";
import mobileDeveloperFull from "./shared/course-heroes/mobile/mobile-developer-800.avif";
import mobileDeveloperFallback from "./shared/course-heroes/mobile/mobile-developer-800.webp";
import pythonCompact from "./shared/course-heroes/mobile/python-540.avif";
import pythonFull from "./shared/course-heroes/mobile/python-800.avif";
import pythonFallback from "./shared/course-heroes/mobile/python-800.webp";
import unrealEngineCompact from "./shared/course-heroes/mobile/unreal-engine-540.avif";
import unrealEngineFull from "./shared/course-heroes/mobile/unreal-engine-800.avif";
import unrealEngineFallback from "./shared/course-heroes/mobile/unreal-engine-800.webp";

// The square artwork is 227px wide in the 390px mobile canvas.
export const adultMobileCourseHeroSizes = "58.205vw";

function mobileArtwork(compact: string, full: string, fallback: string, alt: string) {
  return { avifSrcSet: `${compact} 540w, ${full} 800w`, fallback, alt };
}

export const adultMobileCourseArtwork = {
  cpp: mobileArtwork(cppCompact, cppFull, cppFallback, "Процессор с символом языка программирования C++"),
  dataAnalyst: mobileArtwork(dataAnalystCompact, dataAnalystFull, dataAnalystFallback, "Панель аналитики с графиком данных"),
  dataScience: mobileArtwork(dataScienceCompact, dataScienceFull, dataScienceFallback, "База данных и график машинного обучения"),
  frontend: mobileArtwork(frontendCompact, frontendFull, frontendFallback, "Окно браузера с символом программного кода"),
  java: mobileArtwork(javaCompact, javaFull, javaFallback, "Фиолетовая чашка с паром"),
  mlEngineer: mobileArtwork(mlEngineerCompact, mlEngineerFull, mlEngineerFallback, "Объёмная схема нейронной сети"),
  mobileDeveloper: mobileArtwork(mobileDeveloperCompact, mobileDeveloperFull, mobileDeveloperFallback, "Смартфон с интерфейсом мобильного приложения"),
  python: mobileArtwork(pythonCompact, pythonFull, pythonFallback, ""),
  unrealEngine: mobileArtwork(unrealEngineCompact, unrealEngineFull, unrealEngineFallback, "Объёмный символ Unreal Engine"),
};
