import Image from "next/image";
import { photoById } from "./monograph-content";

/**
 * Gallery preview for MONOGRAPH: an asymmetric collage of two of its CC0
 * photographs on newsprint. It imports no stylesheet so the gallery can reuse
 * it; layout is inline for that reason.
 */
type MonographHeroArtProps = { className?: string };

export function MonographHeroArt({ className }: MonographHeroArtProps) {
  const ridge = photoById("ridge");
  const dunes = photoById("dunes");

  return (
    <div
      className={className}
      aria-hidden="true"
      style={{
        position: "relative",
        overflow: "hidden",
        background: "#EDEAE4",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "6%",
          top: "10%",
          width: "64%",
          height: "62%",
        }}
      >
        <Image
          src={ridge.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 28vw, 70vw"
          style={{ objectFit: "cover", filter: "grayscale(1) contrast(1.1)" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          right: "7%",
          top: "26%",
          width: "34%",
          height: "64%",
          boxShadow: "0 0 0 6px #EDEAE4",
        }}
      >
        <Image
          src={dunes.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 14vw, 35vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: "6%",
          bottom: "8%",
          width: "26%",
          height: "6px",
          background: "#D9381E",
        }}
      />
      <p
        style={{
          position: "absolute",
          left: "6%",
          bottom: "13%",
          margin: 0,
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "clamp(1rem, 2.6vw, 1.7rem)",
          fontStyle: "italic",
          color: "#0F0F10",
        }}
      >
        Nº 01
      </p>
    </div>
  );
}
