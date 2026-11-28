import cppCompact from "./shared/course-heroes/mobile/pearl/cpp-540.avif";
import cppFull from "./shared/course-heroes/mobile/pearl/cpp-800.avif";
import cppFallback from "./shared/course-heroes/mobile/pearl/cpp-800.webp";
import dataAnalystCompact from "./shared/course-heroes/mobile/pearl/data-analyst-540.avif";
import dataAnalystFull from "./shared/course-heroes/mobile/pearl/data-analyst-800.avif";
import dataAnalystFallback from "./shared/course-heroes/mobile/pearl/data-analyst-800.webp";
import dataScienceCompact from "./shared/course-heroes/mobile/pearl/data-science-540.avif";
import dataScienceFull from "./shared/course-heroes/mobile/pearl/data-science-800.avif";
import dataScienceFallback from "./shared/course-heroes/mobile/pearl/data-science-800.webp";
import frontendCompact from "./shared/course-heroes/mobile/pearl/frontend-540.avif";
import frontendFull from "./shared/course-heroes/mobile/pearl/frontend-800.avif";
import frontendFallback from "./shared/course-heroes/mobile/pearl/frontend-800.webp";
import javaCompact from "./shared/course-heroes/mobile/pearl/java-540.avif";
import javaFull from "./shared/course-heroes/mobile/pearl/java-800.avif";
import javaFallback from "./shared/course-heroes/mobile/pearl/java-800.webp";
import mlEngineerCompact from "./shared/course-heroes/mobile/pearl/ml-engineer-540.avif";
import mlEngineerFull from "./shared/course-heroes/mobile/pearl/ml-engineer-800.avif";
import mlEngineerFallback from "./shared/course-heroes/mobile/pearl/ml-engineer-800.webp";
import mobileDeveloperCompact from "./shared/course-heroes/mobile/pearl/mobile-developer-540.avif";
import mobileDeveloperFull from "./shared/course-heroes/mobile/pearl/mobile-developer-800.avif";
import mobileDeveloperFallback from "./shared/course-heroes/mobile/pearl/mobile-developer-800.webp";
import pythonCompact from "./shared/course-heroes/mobile/pearl/python-540.avif";
import pythonFull from "./shared/course-heroes/mobile/pearl/python-800.avif";
import pythonFallback from "./shared/course-heroes/mobile/pearl/python-800.webp";
import unrealEngineCompact from "./shared/course-heroes/mobile/pearl/unreal-engine-540.avif";
import unrealEngineFull from "./shared/course-heroes/mobile/pearl/unreal-engine-800.avif";
import unrealEngineFallback from "./shared/course-heroes/mobile/pearl/unreal-engine-800.webp";

function mobileArtwork(compact: string, full: string, fallback: string, alt: string, width = 227) {
  return {
    avifSrcSet: `${compact} 540w, ${full} 800w`,
    sizes: `${((width / 390) * 100).toFixed(3)}vw`,
    fallback,
    alt,
    width,
  };
}

export const adultMobileCourseArtwork = {
  cpp: mobileArtwork(cppCompact, cppFull, cppFallback, "Процессор с символом языка программирования C++"),
  dataAnalyst: mobileArtwork(dataAnalystCompact, dataAnalystFull, dataAnalystFallback, "Панель аналитики с графиком данных"),
  dataScience: mobileArtwork(dataScienceCompact, dataScienceFull, dataScienceFallback, "База данных и график машинного обучения"),
  frontend: mobileArtwork(frontendCompact, frontendFull, frontendFallback, "Окно браузера с символом программного кода"),
  java: mobileArtwork(javaCompact, javaFull, javaFallback, "Перламутровая чашка с блюдцем"),
  mlEngineer: mobileArtwork(mlEngineerCompact, mlEngineerFull, mlEngineerFallback, "Слои нейросети со связями между нейронами", 253),
  mobileDeveloper: mobileArtwork(mobileDeveloperCompact, mobileDeveloperFull, mobileDeveloperFallback, "Смартфон с интерфейсом мобильного приложения"),
  python: mobileArtwork(pythonCompact, pythonFull, pythonFallback, ""),
  unrealEngine: mobileArtwork(unrealEngineCompact, unrealEngineFull, unrealEngineFallback, "Объёмный символ Unreal Engine"),
};
