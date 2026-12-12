import s from "./olympiads.module.css";

export const files = {
  "gazprom-ikt": "gazprom-ikt.png",
  "vseros-ai": "vseros-ai.png",
  "put-v-it": "put-v-it.png",
  vuzakadem: "vuzakadem.png",
  "mosh-robo": "mosh.png",
  "lomonosov-robo": "lomonosov.webp",
  "spbu-ai": "spbu.png",
  "itmo-team": "itmo.png",
  vkoshp: "itmo.png",
  mkoshp: "lomonosov.webp",
  "innopolis-ai": "innopolis-open.webp",
  "innopolis-security": "innopolis-open.webp",
  "innopolis-robo": "innopolis-open.webp",
  "nto-ai": "nto.svg",
  "nto-ml": "nto.svg",
  "nto-mobile": "nto.svg",
  "nto-fintech": "nto.svg",
  "nto-games": "nto.svg",
  "nto-vr": "nto.svg",
  "nto-automation": "nto.svg",
  "nto-security": "nto.svg",
  "nto-geo": "nto.svg",
  "nto-robotics": "nto.svg",
  "nto-transport": "nto.svg",
  "nto-wireless": "nto.svg",
  "nto-energy": "nto.svg",
  "nto-infochemistry": "nto.svg",
  "nto-flying-robots": "nto.svg",
  "nto-aviation": "nto.svg",
  "nto-analytics": "nto.svg",
  "nto-sensors": "nto.svg",
  "nto-water": "nto.svg",
  "vsosh-ai": "vsosh.webp",
  "vsosh-security": "vsosh.webp",
  "vsosh-robotics": "vsosh.webp",
  "nto-junior": "nto.svg",
  "shag-v-budushchee": "shag-v-budushchee.png",
  scratch: "scratch.jpg",
  kit: "kit.png",
  spbu: "spbu.png",
  uchi: "uchi.svg",
  "inf-open": "inf-open.jpg",
  ioip: "itmo.png",
  "innopolis-open": "innopolis-open.webp",
  lomonosov: "lomonosov.webp",
  phystech: "phystech.webp",
  technocup: "technocup.webp",
  vsosh: "vsosh.webp",
  "vysshaya-proba": "vysshaya-proba.webp",
  "vysshaya-proba-dev": "vysshaya-proba.webp",
  mosh: "mosh.png",
  belchonok: "belchonok.jpg",
  vsesibirskaya: "vsesibirskaya.jpg",
  "granit-nauki": "granit-nauki.png",
  izumrud: "izumrud.png",
  itmo: "itmo.png",
  verchenko: "verchenko.png",
  rosatom: "rosatom.png",
};
export function Logo({ slug }: { slug: string }) {
  const file = files[slug];
  return (
    <span
      aria-hidden
      className={s.logo}
      data-wide={[
        "itmo.png",
        "izumrud.png",
        "vsosh.webp",
        "rosatom.png",
        "innopolis-open.webp",
        "technocup.webp",
        "vysshaya-proba.webp",
        "verchenko.png",
        "nto.svg",
        "gazprom-ikt.png",
      ].includes(file)}
    >
      <img src={"/children/olympiads/" + file} alt="" width={90} height={76} decoding="async" />
    </span>
  );
}
