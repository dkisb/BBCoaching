import corner from "@/public/images/martinka2.jpeg";
import grid from "@/public/images/markusz.jpeg";
import podium from "@/public/images/rx2.jpg";
import cockpit from "@/public/images/kika.jpeg";
import trophy from "@/public/images/world-champs.jpg";
import helmet from "@/public/images/szoke-m.jpeg";
import portrait from "@/public/images/martin-head.jpeg";
import salzburgring from "@/public/images/shranziGallery.jpg";
import paddock from "@/public/images/jesoloMartinka.webp";
import jesolo from "@/public/images/jesoloMartinka2.jpg";
import GalleryClient from "./GalleryClient";

export type GalleryTranslations = {
  eyebrow: string;
  title: string;
  intro: string;
  open: string;
  close: string;
  previous: string;
  next: string;
  photos: string[];
};

const photos = [
  { id: 2, image: corner },
  { id: 3, image: grid },
  { id: 1, image: podium },
  { id: 7, image: portrait },
  { id: 5, image: trophy },
  { id: 6, image: helmet },
  { id: 4, image: cockpit },
  { id: 8, image: salzburgring },
  { id: 9, image: paddock },
  { id: 10, image: jesolo },
];

export default function Gallery({ t }: { t: GalleryTranslations }) {
  const items = photos.map((photo) => ({
    ...photo,
    alt: t.photos[photo.id - 1],
  }));

  return <GalleryClient items={items} labels={t} />;
}
