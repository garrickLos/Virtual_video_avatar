export interface CroppedImage {
  dataUrl: string;
  left: number;
  top: number;
  side: number;
}

export function cropImageToSquare(
  image: HTMLImageElement,
  alphaThreshold = 0,
): CroppedImage {
  if (!Number.isInteger(alphaThreshold) || alphaThreshold < 0 || alphaThreshold > 255) {
    throw new RangeError("alphaThreshold must be an integer between 0 and 255.");
  }

  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (width === 0 || height === 0) {
    throw new Error("Cannot crop an image that has no natural dimensions.");
  }

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = width;
  sourceCanvas.height = height;
  const sourceContext = sourceCanvas.getContext("2d", { willReadFrequently: true });
  if (!sourceContext) {
    throw new Error("Could not create a 2D canvas context for pixel analysis.");
  }

  sourceContext.drawImage(image, 0, 0);
  const { data } = sourceContext.getImageData(0, 0, width, height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > alphaThreshold) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error("Cannot crop an image without visible pixels above the alpha threshold.");
  }

  const boundsWidth = maxX - minX + 1;
  const boundsHeight = maxY - minY + 1;
  const side = Math.max(boundsWidth, boundsHeight);
  const left = Math.floor((minX + maxX + 1 - side) / 2);
  const top = Math.floor((minY + maxY + 1 - side) / 2);

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = side;
  cropCanvas.height = side;
  const cropContext = cropCanvas.getContext("2d");
  if (!cropContext) {
    throw new Error("Could not create a 2D canvas context for cropping.");
  }

  cropContext.drawImage(image, left, top, side, side, 0, 0, side, side);
  return {
    dataUrl: cropCanvas.toDataURL("image/png"),
    left,
    top,
    side,
  };
}
