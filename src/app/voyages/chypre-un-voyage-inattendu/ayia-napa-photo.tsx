import Image from "next/image";
import { photos } from "./ayia-napa-photos";
import chapter from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";

export type PhotoNumber = (typeof photos)[number]["numero"];

export default function Photo({ numero, paired = false }: { numero: PhotoNumber; paired?: boolean }) {
  const photo = photos.find((item) => item.numero === numero)!;
  const wide = photo.width > photo.height;
  return <figure data-photo-number={numero} className={`${chapter.photo} ${wide ? chapter.landscape : chapter.portrait}`}>
    <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy"
      sizes={paired ? "(max-width: 700px) 88vw, (max-width: 1118px) 40vw, 450px"
        : wide ? "(max-width: 1118px) 88vw, 950px" : "(max-width: 700px) 80vw, 420px"} />
    <figcaption>{photo.caption}</figcaption>
  </figure>;
}
