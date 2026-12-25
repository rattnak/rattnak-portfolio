// components/WorkPictures.tsx
// Pictures on the page of a piece of work, each whole and with its description.
import Image from "next/image";
import type { Picture } from "@/lib/pictures";

export default function WorkPictures({ pictures, priority = false }: { pictures: Picture[]; priority?: boolean }) {
  return (
    <div className="work-pictures">
      {pictures.map((p) => (
        <Image
          key={p.src}
          src={p.src}
          alt={p.alt}
          width={1600}
          height={1000}
          sizes="(max-width: 900px) 100vw, 850px"
          priority={priority}
        />
      ))}
    </div>
  );
}
