import twilightFull from "../assets/images/hero/twilight.webp";
import twilightSmall from "../assets/images/hero/twilight-small.webp";
import daylightFull from "../assets/images/hero/daylight.webp";
import daylightSmall from "../assets/images/hero/daylight-small.webp";
import exteriorFull from "../assets/images/hero/exterior.webp";
import exteriorSmall from "../assets/images/hero/exterior-small.webp";
import hero1Full from "../assets/images/hero/hero-1.webp";
import hero1Small from "../assets/images/hero/hero-1-small.webp";
import hero2Full from "../assets/images/hero/hero-2.webp";
import hero2Small from "../assets/images/hero/hero-2-small.webp";
import hero3Full from "../assets/images/hero/hero-3.webp";
import hero3Small from "../assets/images/hero/hero-3-small.webp";
import hero4Full from "../assets/images/hero/hero-4.webp";
import hero4Small from "../assets/images/hero/hero-4-small.webp";
import hero5Full from "../assets/images/hero/hero-5.webp";
import hero5Small from "../assets/images/hero/hero-5-small.webp";
import officeFull from "../assets/images/ikram-office.webp";
import officeSmall from "../assets/images/ikram-office-small.webp";
import modelFull from "../assets/images/model.webp";
import modelSmall from "../assets/images/model-small.webp";
import keysFull from "../assets/images/keys.webp";
import keysSmall from "../assets/images/keys-small.webp";
import loungeFull from "../assets/images/lounge.webp";
import loungeSmall from "../assets/images/lounge-small.webp";
function image(src, small, width, height) {
  const inset = width === 1080;
  return {
    src,
    width,
    height,
    srcSet:
      small + " " + (inset ? 640 : 1000) + "w, " + src + " " + width + "w",
    sizes: inset
      ? "(max-width: 900px) 88vw, (min-width: 1530px) 660px, 44vw"
      : "100vw",
  };
}
export const twilight = image(twilightFull, twilightSmall, 1800, 720);
export const daylight = image(daylightFull, daylightSmall, 1800, 693);
export const exterior = image(exteriorFull, exteriorSmall, 1800, 766);
export const hero1 = image(hero1Full, hero1Small, 1600, 1067);
export const hero2 = image(hero2Full, hero2Small, 1600, 1231);
export const hero3 = image(hero3Full, hero3Small, 1600, 1047);
export const hero4 = image(hero4Full, hero4Small, 1600, 1084);
export const hero5 = image(hero5Full, hero5Small, 1600, 1067);
export const office = image(officeFull, officeSmall, 1080, 1440);
export const model = image(modelFull, modelSmall, 1080, 1350);
export const keys = image(keysFull, keysSmall, 1080, 416);
export const lounge = image(loungeFull, loungeSmall, 1800, 600);
