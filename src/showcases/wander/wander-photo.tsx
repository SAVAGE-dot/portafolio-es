import Image from "next/image";
import { wanderPhotos, type WanderDestination } from "./wander-content";
import styles from "./wander.module.css";

type WanderPhotoProps = {
  id: WanderDestination;
  className?: string;
  priority?: boolean;
  sizes: string;
};

/**
 * A reference photograph graded by the surrounding `data-time`: the stylesheet
 * reads `--grade` and `--wash` from the time-of-day palette. Decorative, since
 * the destination name and description sit next to it.
 */
export function WanderPhoto({
  id,
  className = "",
  priority = false,
  sizes,
}: WanderPhotoProps) {
  const photo = wanderPhotos[id];
  return (
    <div className={`${styles.photo} ${className}`} data-photo={id}>
      <Image
        src={photo.src}
        alt=""
        fill
        priority={priority}
        sizes={sizes}
        className={styles.photoImg}
      />
    </div>
  );
}
