import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard, Zoom } from 'swiper/modules';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/zoom';

const pad = (n) => String(n).padStart(2, '0');

// Photo swiper: arrows, keyboard, swipe, counter, thumbnails, and a full screen view with pinch or double tap zoom.
export default function Gallery({ images, name, transitionName }) {
  const { t } = useTranslation();
  const [main, setMain] = useState(null);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef(null);

  useEffect(() => {
    if (zoomed) dialog.current?.showModal();
  }, [zoomed]);

  if (!images.length) {
    return (
      <div className="gallery gallery--empty cell">
        <span className="label">{t('vehicle.noPhoto')}</span>
      </div>
    );
  }

  const alt = (i) => `${name}, ${t('vehicle.photo', { n: i + 1, total: images.length }).toLowerCase()}`;
  const controls = (swiper) => (
    <div className="gallery__controls">
      <button type="button" className="icon-btn" aria-label={t('vehicle.prev')} disabled={index === 0} onClick={() => swiper?.slidePrev()}>
        <ArrowLeft />
      </button>
      <span className="figure gallery__count" aria-live="polite" aria-label={t('vehicle.photo', { n: index + 1, total: images.length })}>
        {pad(index + 1)} <small>/ {pad(images.length)}</small>
      </span>
      <button type="button" className="icon-btn" aria-label={t('vehicle.next')} disabled={index === images.length - 1} onClick={() => swiper?.slideNext()}>
        <ArrowRight />
      </button>
    </div>
  );

  return (
    <div className="gallery">
      <div className="gallery__stage">
        <Swiper modules={[Keyboard, A11y]} keyboard={{ enabled: true }} spaceBetween={12} onSwiper={setMain} onSlideChange={(s) => setIndex(s.activeIndex)}>
          {images.map((image, i) => (
            <SwiperSlide key={image.id}>
              <img src={image.url} alt={alt(i)} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : undefined} style={i === 0 ? { viewTransitionName: transitionName } : undefined} />
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="gallery__bar">
          {controls(main)}
          <button type="button" className="icon-btn" aria-label={t('vehicle.zoom')} onClick={() => setZoomed(true)}>
            <Expand />
          </button>
        </div>
      </div>

      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((image, i) => (
            <button key={image.id} type="button" aria-label={t('vehicle.thumb', { n: i + 1 })} aria-current={i === index ? 'true' : undefined} onClick={() => main?.slideTo(i)}>
              <img src={image.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {zoomed && <Lightbox images={images} alt={alt} start={index} dialogRef={dialog} onClose={(i) => (setZoomed(false), main?.slideTo(i, 0))} />}
    </div>
  );
}

function Lightbox({ images, alt, start, dialogRef, onClose }) {
  const { t } = useTranslation();
  const [swiper, setSwiper] = useState(null);
  const [index, setIndex] = useState(start);
  return (
    <dialog ref={dialogRef} className="lightbox" aria-label={t('vehicle.zoom')} onClose={() => onClose(index)}>
      <Swiper modules={[Keyboard, Zoom, A11y]} keyboard={{ enabled: true }} zoom initialSlide={start} onSwiper={setSwiper} onSlideChange={(s) => setIndex(s.activeIndex)}>
        {images.map((image, i) => (
          <SwiperSlide key={image.id}>
            <div className="swiper-zoom-container">
              <img src={image.url} alt={alt(i)} />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="lightbox__bar">
        <button type="button" className="icon-btn" aria-label={t('vehicle.prev')} disabled={index === 0} onClick={() => swiper?.slidePrev()}>
          <ArrowLeft />
        </button>
        <span className="figure gallery__count">
          {pad(index + 1)} <small>/ {pad(images.length)}</small>
        </span>
        <button type="button" className="icon-btn" aria-label={t('vehicle.next')} disabled={index === images.length - 1} onClick={() => swiper?.slideNext()}>
          <ArrowRight />
        </button>
        <button type="button" className="icon-btn lightbox__close" aria-label={t('vehicle.closeZoom')} onClick={() => dialogRef.current.close()}>
          <X />
        </button>
      </div>
    </dialog>
  );
}
