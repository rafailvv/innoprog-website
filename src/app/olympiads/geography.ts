import sirius from "./sirius.json";
import type { Olympiad } from "./catalog";

// Search by a city selects its entire region. Venue, eligibility and university
// are deliberately distinct signals. Never infer a final venue from a university.
const cities: Record<string, string> = {
  Курганская: "Курган",
  Кировская: "Киров Вятские Поляны",
  Москва: "Зеленоград",
  Татарстан: "Казань Иннополис Набережные Челны Альметьевск РТ",
  "Санкт-Петербург": "СПб Питер",
  Московская: "Дубна Долгопрудный Химки Балашиха Подмосковье Мытищи Королёв Раменское Пущино Андреевка",
  Свердловская: "Екатеринбург Нижний Тагил ЕКБ",
  Архангельская: "Архангельск Северодвинск",
  Ленинградская: "Мурино",
  Алтайский: "Барнаул Бийск Рубцовск",
  Карелия: "Петрозаводск",
  Удмуртская: "Ижевск",
  Чувашия: "Чебоксары",
  Бурятия: "Улан-Удэ",
  Башкортостан: "Уфа Башкирия",
  Саха: "Якутск Якутия",
  Кемеровская: "Новокузнецк",
  Ханты: "ХМАО Сургут",
  Приморский: "Владивосток",
  Забайкальский: "Чита",
  Камчатский: "Петропавловск-Камчатский",
  Иркутская: "Братск",
  Амурская: "Благовещенск",
  Еврейская: "Биробиджан",
  Сахалинская: "Южно-Сахалинск",
  Чукотский: "Анадырь",
  Хакасия: "Абакан",
  Тыва: "Кызыл",
  Алтай: "Горно-Алтайск",
  Ямало: "Салехард Новый Уренгой ЯНАО",
  Марий: "Йошкар-Ола",
  Мордовия: "Саранск",
  Нижегородская: "Нижний Новгород НН",
  Новгородская: "Великий Новгород",
  Челябинская: "Магнитогорск",
  Саратовская: "Балашов",
  Ростовская: "Ростов-на-Дону Таганрог",
  Краснодарский: "Сочи Новороссийск",
  Красноярский: "Норильск Железногорск",
  Орловская: "Орёл",
  Коми: "Сыктывкар",
  Кабардино: "Нальчик",
  Карачаево: "Черкесск",
  Калмыкия: "Элиста",
  Адыгея: "Майкоп",
  Дагестан: "Махачкала",
  Чеченская: "Грозный",
  Северная: "Владикавказ",
  Крым: "Симферополь",
  Самарская: "Тольятти",
  Пермский: "Пермь",
  Астраханская: "Астрахань",
  Рязанская: "Рязань",
  Тверская: "Тверь",
  Ярославская: "Ярославль",
  Вологодская: "Вологда Череповец",
  Тульская: "Тула",
  Калужская: "Калуга Обнинск",
  Ивановская: "Иваново",
  Пензенская: "Пенза",
  Костромская: "Кострома",
  Ставропольский: "Ставрополь",
};
const hosts: Record<string, string> = {
  Москва:
    "mosu-it mosh-predprof-it young-scientists-programming mosh mosh-security mosh-robo lomonosov lomonosov-robo vysshaya-proba vysshaya-proba-dev madi mkoshp rudn rudn-code rudn-security rudn-ml verchenko mirea mission energy-hope tiim plekhanov rosatom shag-v-budushchee inf-open markov-ai",
  "Санкт-Петербург": "spbu spbu-ai itmo ioip itmo-team granit-nauki spb-junior voenmeh telecom-planet",
  Московская: "rucode rucode-ai pushchino phystech technocup inf-open",
  Татарстан:
    "lobachevsky-research-informatics innopolis-open innopolis-ai innopolis-security innopolis-robo innoctf-junior kfu",
  Свердловская: "izumrud vuzakadem urkop-junior ekb-junior ekb-beginners summer-junior ural-junior",
  Новосибирская: "vsesibirskaya pottosin future-siberia",
  Красноярский: "belchonok",
  Саха: "svosh tuymaada",
  Челябинская: "chel-math-crypto put-k-uspehu zvezda-infosec",
  Пермский: "yunye-talanty",
  Воронежская: "roboart-code digital-world",
  Башкортостан: "cyber102",
  Астраханская: "caspian",
  Краснодарский: "kubsu kras-scratch",
  Бурятия: "baikal",
  Ростовская: "sfedu sfedu-ai ya-bakalavr-informatics",
  Ульяновская: "volga-it",
  Томская: "ormo",
  Ярославская: "demidov develobear",
  Оренбургская: "eurasia-osu",
  Самарская: "tlt-codeup tlt-it",
  Ставропольский: "parallel45-informatics",
  Липецкая: "lipetsk-it",
  Тюменская: "gamejam-tyumen mendeleev-digital",
  Кировская: "vyatka-scratch",
  Кемеровская: "kuzbass-code kuzstu",
  Камчатский: "new-year-it",
  Саратовская: "vavilov-it cube-scratch balashov-marathon balashov-robomaster balashov-logic balashov-quest balashov-games",
  Северная: "scratch-tree",
  Курганская: "kurgan-scratch",
  Омская: "arena-heroes",
  Чувашия: "chuvgpu",
};
const cupFinals: Record<string, string> = {
  "varwin-hack": "Санкт-Петербург",
  "nto-urban": "Новосибирская",
  "nto-networks": "Москва",
  "nto-biomodel": "Приморский",
  "nto-agro": "Новосибирская",
  "nto-nuclear": "Москва",
  "nto-quantum": "Москва",
  "nto-satellite": "Москва",
  "nto-aerospace": "Москва",
  "cybernsk": "Новосибирская",
  "fsp-cup-algorithms": "Оренбургская",
  "fsp-cup-product": "Чеченская",
  "fsp-cup-security": "Санкт-Петербург",
  "fsp-cup-uas": "Свердловская",
  "fsp-cup-ai": "Калмыкия",
  "fsp-cup-robotics": "Нижегородская",
};
const teamRounds: Record<string, string> = {
  "Восточная Сибирь": "Красноярский Иркутская Бурятия Забайкальский",
  "Дальний Восток": "Приморский Саха Хабаровский Камчатский",
  "Санкт-Петербург и Ленинградская область": "Санкт-Петербург Ленинградская",
  Удмуртия: "Удмуртская",
};
export const cityNames = (value: string) =>
  value
    .replace(/Вятские Поляны|Новый Уренгой|Нижний Новгород|Великий Новгород|Набережные Челны|Нижний Тагил|[^ ]+/g, "$&,")
    .replace(/,$/, "");
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^а-яa-z0-9]/g, "");
const short = (s: string) =>
  s
    .replace(/^(город |Республика )/, "")
    .split(" ")[0]
    .replace(/^(Ханты|Кабардино|Карачаево|Ямало)-.*/, "$1");
export const places = [...sirius.groups.flat(), "Москва", "Московская область"]
  .map((source) => {
    const key = short(source);
    const name = source.replace(/^(город |Республика )/, "");
    return { name, key, source, cities: cities[key] || "" };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "ru"));
export const locations = Object.fromEntries(places.map((p) => [p.key, p.name]));
export function findPlaces(query: string) {
  const q = clean(query);
  return places.filter(
    (p) =>
      !q ||
      clean(p.source).includes(q) ||
      cityNames(p.cities)
        .split(", ")
        .some((city) => clean(city).includes(q)),
  );
}
export function localReason(i: Olympiad, key: string) {
  if (!key) return "";
  if (cupFinals[i.slug] === key) return "Очный финал";
  if (Object.hasOwn(sirius.profiles, i.slug) && !["Москва", "Московская"].includes(key))
    return "Школьный этап · Сириус";
  if (i.regions?.some((r) => (teamRounds[r.name] || short(r.name)).split(" ").includes(key)))
    return "Региональный отбор";
  if (
    i.region &&
    (clean(i.region).includes(clean(key)) ||
      cities[key]?.split(" ").some((city) => city.length > 3 && clean(i.region!).includes(clean(city))))
  )
    return "Условия по региону";
  if (i.slug === "foxford-informatics" && ["Москва", "Новосибирская", "Татарстан", "Челябинская", "Липецкая", "Нижегородская", "Ханты", "Ямало", "Санкт-Петербург"].includes(key)) return "Очный финал";
  if (key === "Свердловская" && i.slug === "ural-vibe") return "Очный хакатон";
  if (key === "Самарская" && i.slug === "taskills") return "Очный финал";
  if (key === "Ханты" && i.slug === "sibir-visual") return "Очный хакатон";
  if (key === "Санкт-Петербург" && i.slug === "vr-metka") return "Очный финал";
  if (key === "Иркутская" && i.slug === "league-engineers-siberia") return "Отбор в Братске";
  if (key === "Свердловская" && i.slug === "rro-sport") return "Очный финал";
  if (key === "Томская" && ["ormo", "robocup-junior"].includes(i.slug)) return "Очный финал";
  if (key === "Санкт-Петербург" && i.slug === "bloxels") return "Очный финал";
  if (hosts[key]?.split(" ").includes(i.slug)) return "Организатор в регионе";
  return "";
}
