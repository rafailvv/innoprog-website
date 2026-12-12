import s from "./olympiads.module.css";

export const files = {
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
        "itmo",
        "ioip",
        "izumrud",
        "vsosh",
        "rosatom",
        "innopolis-open",
        "technocup",
        "vysshaya-proba",
        "vysshaya-proba-dev",
        "verchenko",
      ].includes(slug)}
    >
      <img src={"/children/olympiads/" + file} alt="" width={90} height={76} decoding="async" />
    </span>
  );
}
