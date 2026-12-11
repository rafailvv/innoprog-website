import { describe, expect, it } from "vitest";
import {
  EDUCATION_PROGRAMS,
  EDUCATION_TOTALS,
  SVEDEN_DOCUMENTS,
  SVEDEN_SECTION_SLUGS,
  VACANT_PROGRAMS,
} from "./data";
import {
  cppCourseJsonLd,
  dataAnalystCourseJsonLd,
  dataScienceCourseJsonLd,
  frontendCourseJsonLd,
  javaCourseJsonLd,
  mlEngineerCourseJsonLd,
  mobileDeveloperCourseJsonLd,
  pythonCourseJsonLd,
  unrealEngineCourseJsonLd,
} from "../seo";

describe("educational disclosure contracts", () => {
  it("publishes all mandatory sections and approved PDF files", () => {
    expect(SVEDEN_SECTION_SLUGS).toHaveLength(14);
    expect(SVEDEN_DOCUMENTS).toHaveLength(142);
    expect(SVEDEN_DOCUMENTS.filter(({ category }) => category === "legal")).toHaveLength(4);
    expect(SVEDEN_DOCUMENTS.filter(({ category }) => category === "technical")).toHaveLength(2);
    expect(SVEDEN_DOCUMENTS.filter(({ category }) => category === "archive")).toHaveLength(11);
    expect(SVEDEN_DOCUMENTS.filter(({ category }) => category === "section" || category === "program")).toHaveLength(125);
    expect(new Set(SVEDEN_DOCUMENTS.map(({ storageKey }) => storageKey)).size).toBe(142);
    expect(SVEDEN_DOCUMENTS.some(({ storageKey }) => storageKey === "site-public/legal/consent-representative.pdf")).toBe(true);
    expect(SVEDEN_DOCUMENTS.every(({ storageKey }) => storageKey.startsWith("site-public/"))).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-8 об утверждении новых редакций локальных нормативных актов")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-11 об утверждении новых редакций дополнительных профессиональных программ")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-12 об организации образовательной деятельности с применением электронного обучения и дистанционных образовательных технологий")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-13 об утверждении детских образовательных программ")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-14 о внесении изменений в приказ № ОБР-10 и установлении вакантных мест по детским образовательным программам")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ об организации обучения с применением электронного обучения и дистанционных образовательных технологий")).toBe(false);
    expect(SVEDEN_DOCUMENTS.some(({ storageKey }) => storageKey.startsWith("site-public/sveden/archive/"))).toBe(false);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Положение о порядке разработки и утверждения дополнительных профессиональных программ")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ № ОБР-9 об утверждении Положения о порядке разработки и утверждения дополнительных профессиональных программ")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ title }) => title === "Приказ ООО «ИННОПРОГ» от 02.08.2026 № ОБР-10 «Об утверждении количества вакантных мест для приёма (перевода) обучающихся»")).toBe(true);
    expect(SVEDEN_DOCUMENTS.some(({ sourceName }) => sourceName === "СВЕДЕНИЯ_О_ВАКАНТНЫХ_МЕСТАХ_НА_01.08.2026.pdf")).toBe(false);
    expect(SVEDEN_DOCUMENTS).toContainEqual(expect.objectContaining({
      title: "Сведения о численности обучающихся по состоянию на 05.08.2026",
      category: "archive",
      sourceName: "СВЕДЕНИЯ_О_ЧИСЛЕННОСТИ_ОБУЧАЮЩИХСЯ_ПО_СОСТОЯНИЮ_НА_05.08.2026.pdf",
      sourceSha256: "29dc3e5ed523b73d1b6676e6e8a4cdbd23a628104c1ab1cf2678cd6c9ff5a3b2",
    }));
    expect(SVEDEN_DOCUMENTS.some(({ sourceName }) => sourceName === "Сведения_о_численности_обучающихся_по_реализуемым_образовательным_программам.pdf")).toBe(false);
  });

  it("keeps the approved program and student totals", () => {
    expect(EDUCATION_PROGRAMS).toHaveLength(72);
    expect(EDUCATION_PROGRAMS.filter(({ kind }) => kind === "ДО")).toHaveLength(54);
    expect(EDUCATION_PROGRAMS.filter(({ kind }) => kind === "ДПО")).toHaveLength(18);
    expect(EDUCATION_PROGRAMS.reduce((total, program) => total + (program.students ?? 0), 0)).toBe(74);
    expect(EDUCATION_PROGRAMS.filter(({ kind }) => kind === "ДО").reduce((total, program) => total + (program.students ?? 0), 0)).toBe(74);
    expect(EDUCATION_PROGRAMS.filter(({ kind }) => kind === "ДПО").reduce((total, program) => total + (program.students ?? 0), 0)).toBe(0);
    expect(EDUCATION_TOTALS).toMatchObject({ programs: 72, generalPrograms: 54, professionalPrograms: 18, students: 81, generalStudents: 74, professionalStudents: 7 });
    expect(VACANT_PROGRAMS).toHaveLength(72);
    expect(VACANT_PROGRAMS.every(({ federal, regional, municipal }) => federal === 0 && regional === 0 && municipal === 0)).toBe(true);
    expect(VACANT_PROGRAMS.filter(({ kind }) => kind === "ДО").reduce((total, program) => total + program.paid, 0)).toBe(600);
    expect(VACANT_PROGRAMS.filter(({ kind }) => kind === "ДПО").reduce((total, program) => total + program.paid, 0)).toBe(0);
    expect(VACANT_PROGRAMS.filter(({ kind }) => kind === "ДО").map(({ paid }) => paid)).toEqual([
      5, 5, 12, 12, 5, 15, 5, 5, 5, 25, 20, 5, 8, 5, 8, 5, 12, 10, 5,
      10, 8, 8, 5, 5, 12, 10, 5, 10, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5,
      20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 0,
    ]);
    expect(EDUCATION_PROGRAMS.every(({ code }) => code === "Код и шифр образовательной программе не присвоены")).toBe(true);
    expect(EDUCATION_PROGRAMS.every(({ educationLevel }) => !educationLevel.includes("ДО"))).toBe(true);
    expect(EDUCATION_PROGRAMS.every(({ subjects, practice }) => subjects.length > 0 && practice.length > 0)).toBe(true);
    expect(EDUCATION_PROGRAMS.every(({ foreignStudents }) => foreignStudents === 0)).toBe(true);
  });

  it("publishes the nine general programs approved by order No. OBR-5 with the November headcount", () => {
    const programs = EDUCATION_PROGRAMS.filter(({ fileName }) => fileName.includes("для детей от 12 лет и взрослых"));
    expect(programs).toHaveLength(9);
    expect(programs.every(({ kind, students }) => kind === "ДО" && students !== null)).toBe(true);
    expect(programs.every(({ document }) => document.storageKey.includes("/general/"))).toBe(true);
    expect(VACANT_PROGRAMS.filter(({ fileName }) => fileName.includes("для детей от 12 лет и взрослых")).every(({ name, paid }) => paid === (name === "Мобильный разработчик" ? 0 : 20))).toBe(true);
  });

  it("uses the current signed child program revisions", () => {
    const approvedHashes = new Map([
      ["C++-разработчик для детей программа обучения.pdf", "1e9ef29e1b92e117c287438df57c60a359014590bc1ae6a32b4f789caa9e5be9"],
      ["Java-разработчик для детей программа обучения.pdf", "d46c9cd79b7b3c5608e9473f460330587f2221657c08dc9c43c9a87505bb4e64"],
      ["Мобильный разработчик для детей программа обучения.pdf", "e3163f0383569d83b20ec9618881948b1c8616081599a30e86d79e131608f9cb"],
    ]);
    const signedPrograms = new Map([
      ["ЕГЭ программа обучения.pdf", { term: "10 месяцев (40 учебных недель)", hours: 60, sha256: "93d31deb1eb48a6107b3a983942010022f27e0f7ced8b1581daafc11efc1a450" }],
      ["ОГЭ программа обучения.pdf", { term: "9 месяцев (36 учебных недель)", hours: 60, sha256: "8ae945dd280d814093cc7c9cf9c452720fa19329fb5bc5981697f9bdf9204b37" }],
      ["Олимпиадное программирование программа обучения.pdf", { term: "12 месяцев (48 учебных недель)", hours: 160, sha256: "14878b77c9972418a077a78138abffcd66a18192a494263b3b52a340e6b5dfc9" }],
      ["Разработка нейросетей программа обучения.pdf", { term: "12 месяцев (48 учебных недель)", hours: 160, sha256: "26b8a18ffe39a8a6c588292f5fff6e288862fe6456726aa157e5cdadd7ea72ac" }],
      ["Разработчик игр на Unreal Engine для детей программа обучения.pdf", { term: "10 месяцев (40 учебных недель)", hours: 160, sha256: "bd6fc26397e0bff509bcfcf0de194a774e4002cb4d9bbde4a9d231e9efb460cf" }],
      ["Frontend-разработчик для детей программа обучения.pdf", { term: "10 месяцев (40 учебных недель)", hours: 160, sha256: "be38ec692a3ee27475cd566805156065bd8646004834887e1f5bf3c20e665b47" }],
      ["Python-разработчик для детей программа обучения.pdf", { term: "12 месяцев (48 учебных недель)", hours: 160, sha256: "5afc328091567d191f818bccf8aa8fec4e419ee1b8427aa819bf8da8e1017fb1" }],
    ]);
    for (const [fileName, hash] of approvedHashes) {
      const program = EDUCATION_PROGRAMS.find((row) => row.fileName === fileName);
      expect(program?.document.sourceSha256).toBe(hash);
      expect(program?.term).toContain("40 учебных недель");
      expect(program?.volume).toBe("160 академических часов");
    }
    for (const [fileName, { term, hours, sha256 }] of signedPrograms) {
      const program = EDUCATION_PROGRAMS.find((row) => row.fileName === fileName);
      expect(program).toMatchObject({
        term,
        volume: `${hours} академических часов`,
        document: { sha256, sourceSha256: sha256 },
      });
      expect(program?.document.storageKey).toContain("/general/children-20261211/");
    }
  });

  it("retains links and hashes for the nine previous professional program revisions", () => {
    const approvedHashes = new Map([
      ["C++ разработчик программа обучения.pdf", "f8875a162ff8d229de870164196523101e1e990a8db883fa31ed94426aa926fe"],
      ["Data Science программа обучения.pdf", "431a6def2c509dce7990594cbfecd06d7fb199433ffb360dabecf8b00524d68e"],
      ["Data-аналитик программа обучения.pdf", "e49dcee60330d4ce0bd5b9b2b8305f365283f61239967216d4ae76607ccb3445"],
      ["Frontend-разработчик программа обучения.pdf", "1db2f498b5b4da89d7597307daa9f65915f141827cecc1052b8a0349acae37dd"],
      ["Java-разработчик программа обучения.pdf", "68d6253281ed70427ca4ac5e778dba9edf09b3c6223b6f6fbe354fbd3a36e5eb"],
      ["ML-инженер программа обучения.pdf", "de970ab1a25c3ca0351ccb96dac00f81cc42114f264daf193f9378927ca46350"],
      ["Python-разработчик программа обучения.pdf", "628076454721465c468de459b3bbba8535ff4d7eaacab3776711d5aeb73d0402"],
      ["Unreal Engine программа обучения.pdf", "758656e03876052eec84c1f215c8e2ad43d228a725eff0766dff46413d3bf88e"],
      ["Мобильный разработчик программа обучения.pdf", "8b9ecd1ff4f22ff7c4c9c3c7b908c3eaca0230b1b326a2593ed946f4d5f64287"],
    ]);
    const professionalDocuments = SVEDEN_DOCUMENTS.filter(
      ({ category, storageKey }) => category === "archive" && storageKey.includes("/professional/"),
    );

    expect(professionalDocuments).toHaveLength(9);
    for (const document of professionalDocuments) {
      expect(document.sourceSha256, document.sourceName).toBe(approvedHashes.get(document.sourceName));
    }
  });

  it("keeps public course schema durations aligned with approved DPO programs", () => {
    const courseSchemaByProgram = new Map<string, { timeRequired: string; hasCourseInstance: { courseWorkload: string } }>([
      ["C++ разработчик", cppCourseJsonLd],
      ["Data Science", dataScienceCourseJsonLd],
      ["Data-аналитик", dataAnalystCourseJsonLd],
      ["Frontend-разработчик", frontendCourseJsonLd],
      ["Java-разработчик", javaCourseJsonLd],
      ["ML-инженер", mlEngineerCourseJsonLd],
      ["Python-разработчик", pythonCourseJsonLd],
      ["Unreal Engine", unrealEngineCourseJsonLd],
      ["Мобильный разработчик", mobileDeveloperCourseJsonLd],
    ]);

    for (const program of EDUCATION_PROGRAMS.filter(({ kind, name }) => kind === "ДПО" && name.endsWith(" Junior"))) {
      const schema = courseSchemaByProgram.get(program.name.replace(/ Junior$/, ""));
      const hours = Number.parseInt(program.volume, 10);
      const months = Number.parseInt(program.term.match(/(\d+) месяцев/)?.[1] ?? "", 10);

      expect(schema, program.name).toBeDefined();
      expect(schema?.hasCourseInstance.courseWorkload, program.name).toBe(`${hours} академических часов`);
      expect(Number.isFinite(months), program.name).toBe(true);
      expect(schema?.timeRequired, program.name).toBe(`P${months}M`);
    }
  });

  it("publishes the 18 signed programs and preserves the general Data analyst duration", () => {
    const currentPrograms = EDUCATION_PROGRAMS.filter(({ kind }) => kind === "ДПО");
    expect(currentPrograms).toHaveLength(18);
    for (const { document } of currentPrograms) {
      expect(document.storageKey).toContain("/professional/obr-18/");
      expect(document.sha256).toBe(document.sourceSha256);
    }
    const junior = currentPrograms.find(({ name }) => name === "Data-аналитик Junior");
    const middle = currentPrograms.find(({ name }) => name === "Data-аналитик Middle");
    expect(junior).toMatchObject({ volume: "640 академических часов", term: expect.stringMatching(/^8 месяцев/) });
    expect(middle).toMatchObject({ volume: "960 академических часов", term: expect.stringMatching(/^12 месяцев/) });
    const programs = EDUCATION_PROGRAMS.filter(({ name }) => name === "Data-аналитик");

    expect(programs).toHaveLength(1);
    for (const program of programs) {
      expect(program.term).toBe("10 месяцев");
    }
  });
});
