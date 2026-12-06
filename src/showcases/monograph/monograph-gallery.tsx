"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useHydrated } from "../shared/use-hydrated";
import {
  monographLicenseUrl,
  monographPhotos,
  monographSeries,
  photoById,
  type MonographPhotoId,
  type MonographSeries,
} from "./monograph-content";
import styles from "./monograph.module.css";

type Filter = "all" | MonographSeries;

export function MonographGallery() {
  const t = useTranslations("Monograph.gallery");
  const p = useTranslations("Monograph.photos");
  const s = useTranslations("Monograph.series");
  const hydrated = useHydrated();
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<MonographPhotoId | null>(null);
  const [picked, setPicked] = useState<readonly MonographPhotoId[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnRef = useRef<HTMLElement | null>(null);

  const visible = monographPhotos.filter(
    (photo) => filter === "all" || photo.series === filter,
  );
  const openIndex = visible.findIndex((photo) => photo.id === openId);
  const current = openIndex >= 0 ? visible[openIndex] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (openId && !dialog.open) {
      dialog.showModal();
    }
    if (!openId && dialog.open) {
      dialog.close();
    }
  }, [openId]);

  const close = () => {
    setOpenId(null);
    returnRef.current?.focus();
  };

  const step = (direction: 1 | -1) => {
    if (openIndex < 0) {
      return;
    }
    const next = (openIndex + direction + visible.length) % visible.length;
    setOpenId(visible[next].id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") {
      step(1);
    } else if (event.key === "ArrowLeft") {
      step(-1);
    }
  };

  const open = (id: MonographPhotoId, event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    returnRef.current = event.currentTarget;
    setOpenId(id);
  };

  const toggleFavorite = (id: MonographPhotoId) =>
    setPicked((list) =>
      list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id],
    );

  const filters: readonly Filter[] = ["all", ...monographSeries];

  return (
    <div>
      <div
        className={styles.filters}
        role="group"
        aria-label={t("filterLabel")}
        hidden={!hydrated}
      >
        {filters.map((entry) => (
          <button
            key={entry}
            type="button"
            aria-pressed={filter === entry}
            onClick={() => setFilter(entry)}
          >
            {entry === "all" ? t("all") : s(`${entry}.name`)}
          </button>
        ))}
      </div>

      <ul className={styles.wall}>
        {visible.map((photo) => (
          <li key={photo.id} data-series={photo.series}>
            <a
              href={photo.src}
              className={styles.wallLink}
              aria-label={t("open", { title: p(`${photo.id}.title`) })}
              onClick={(event) => open(photo.id, event)}
            >
              <Image
                src={photo.src}
                alt={p(`${photo.id}.alt`)}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 1100px) 30vw, (min-width: 640px) 46vw, 92vw"
              />
              <span className={styles.wallCaption}>
                <span>{p(`${photo.id}.title`)}</span>
                <span>{s(`${photo.series}.name`)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <section
        className={styles.picks}
        aria-labelledby="monograph-picks-title"
        hidden={!hydrated}
      >
        <h3 id="monograph-picks-title">
          {t("picks.title", { count: picked.length })}
        </h3>
        {picked.length === 0 ? (
          <p>{t("picks.empty")}</p>
        ) : (
          <>
            <ul>
              {picked.map((id) => {
                const photo = photoById(id);
                return (
                  <li key={id}>
                    <Image
                      src={photo.src}
                      alt={p(`${id}.alt`)}
                      width={photo.width}
                      height={photo.height}
                      sizes="8rem"
                    />
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setPicked([])}>
              {t("picks.clear")}
            </button>
          </>
        )}
        <p className={styles.picksNote}>{t("picks.note")}</p>
      </section>

      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-labelledby="monograph-viewer-title"
        onClose={() => setOpenId(null)}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            close();
          }
        }}
      >
        {current ? (
          <div className={styles.viewerBody}>
            <figure key={current.id}>
              <Image
                src={current.src}
                alt={p(`${current.id}.alt`)}
                width={current.width}
                height={current.height}
                sizes="100vw"
                quality={85}
              />
              <figcaption>
                <p className={styles.viewerSeries}>
                  {s(`${current.series}.name`)}
                </p>
                <h3 id="monograph-viewer-title">{p(`${current.id}.title`)}</h3>
                <p>{p(`${current.id}.caption`)}</p>
                <p className={styles.viewerCredit}>
                  {t("credit", { author: current.credit })}{" "}
                  <a
                    href={current.page}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("source")}
                  </a>{" "}
                  ·{" "}
                  <a
                    href={monographLicenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    CC0 1.0
                  </a>
                </p>
              </figcaption>
            </figure>
            <div className={styles.viewerBar}>
              <button type="button" onClick={() => step(-1)}>
                {t("prev")}
              </button>
              <p aria-live="polite">
                {t("counter", {
                  current: openIndex + 1,
                  total: visible.length,
                })}
              </p>
              <button type="button" onClick={() => step(1)}>
                {t("next")}
              </button>
              <button
                type="button"
                aria-pressed={picked.includes(current.id)}
                onClick={() => toggleFavorite(current.id)}
              >
                {picked.includes(current.id) ? t("unpick") : t("pick")}
              </button>
              <button type="button" onClick={close}>
                {t("close")}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
