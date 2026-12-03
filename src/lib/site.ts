import about from "@/assets/about.webp.asset.json";
import academic from "@/assets/academic.webp.asset.json";
import barber from "@/assets/barber.webp.asset.json";
import clothing from "@/assets/clothing.webp.asset.json";
import electronics from "@/assets/electronics.webp.asset.json";
import explore from "@/assets/explore.webp.asset.json";
import graphic from "@/assets/graphic.webp.asset.json";
import hero from "@/assets/hero.webp.asset.json";
import hostel from "@/assets/hostel.webp.asset.json";
import jewellery from "@/assets/jewellery.webp.asset.json";
import laundry from "@/assets/laundry.webp.asset.json";
import logo from "@/assets/logo.png.asset.json";
import nails from "@/assets/nails.webp.asset.json";
import provider from "@/assets/provider.webp.asset.json";

export const IMAGES = {
  about: about.url,
  explore: explore.url,
  hero: hero.url,
  logo: logo.url,
  mark: "/mark.png",
  provider: provider.url,
} as const;

export const EMAIL = "emnorighbusinesske@gmail.com";

export interface Category {
  readonly name: string;
  readonly image: string;
}

export const PRODUCT_CATEGORIES: ReadonlyArray<Category> = [
  { image: electronics.url, name: "Electronics and accessories" },
  { image: jewellery.url, name: "Jewellery and accessories" },
  { image: academic.url, name: "Calculators and academic supplies" },
  { image: clothing.url, name: "Clothing and personal accessories" },
];

export const SERVICE_CATEGORIES: ReadonlyArray<Category> = [
  { image: laundry.url, name: "Laundry" },
  { image: barber.url, name: "Hair and barber" },
  { image: nails.url, name: "Nails and beauty" },
  { image: graphic.url, name: "Graphic design and posters" },
  { image: hostel.url, name: "Hospitality and accommodation" },
];

export const ALL_CATEGORIES: ReadonlyArray<Category> = [
  ...PRODUCT_CATEGORIES,
  ...SERVICE_CATEGORIES,
];

export const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Explore", to: "/explore" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "For Business", to: "/for-business" },
] as const;
