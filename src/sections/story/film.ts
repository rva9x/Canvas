/* A film drawn on a canvas, for the places where another one may play on the same screen. Chrome takes a page with two
   playing <video>s in sight for a video call and gives all of it 30 frames a second, whatever the screen can do. Drawn on a
   canvas a film does not count. The <video> itself is never shown; it plays all the same. */

/** Puts every picture of `film` on `onto` as it comes (until the first one the canvas is clear). Gives back how to stop. */
export function draw(film: HTMLVideoElement, onto: HTMLCanvasElement) {
  const pen = onto.getContext('2d')!;
  const paint = () => {
    const { videoWidth, videoHeight } = film;
    if (onto.width !== videoWidth || onto.height !== videoHeight) { onto.width = videoWidth; onto.height = videoHeight; }
    pen.drawImage(film, 0, 0);
    id = film.requestVideoFrameCallback(paint);
  };
  let id = film.requestVideoFrameCallback(paint);
  return () => film.cancelVideoFrameCallback(id);
}
