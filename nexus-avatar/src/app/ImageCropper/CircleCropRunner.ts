import { cropImageToSquare } from "./imageCropper.js";

export class CircleCropRunner {
  private static readonly processedImages = new WeakSet<HTMLImageElement>();
  private started = false;
  private imageClasses: string = "";

  constructor(imageClasses: string[]) {
    this.imageClasses = imageClasses.join(", ");

    this.runOnce();
  }

  private runOnce(): void {
    if (this.started) {
      return;
    }

    this.started = true;
    const elements = document.querySelectorAll(this.imageClasses);
    const images = Array.from(elements).filter(
      (element): element is HTMLImageElement => element instanceof HTMLImageElement,
    );

    const pendingImages: HTMLImageElement[] = [];
    for (const image of images) {
      if (CircleCropRunner.processedImages.has(image)) {
        continue;
      }

      CircleCropRunner.processedImages.add(image);
      pendingImages.push(image);
    }

    if (pendingImages.length > 0) {
      void this.cropImagesWhenReady(pendingImages).catch((error: unknown) => {
        console.error("Could not crop character images:", error);
      });
    }
  }

  private async cropImagesWhenReady(images: HTMLImageElement[]): Promise<void> {
    await Promise.all(images.map((image) => this.waitForImage(image)));

    const body = images.find((image) => image.classList.contains("character-body"));
    if (!body) {
      throw new Error("Could not find the character body image to size the stage frame.");
    }

    const frame = body.parentElement;
    if (!frame) {
      throw new Error("The character body image has no stage frame.");
    }

    const frameSize = body.offsetWidth;
    if (frameSize === 0) {
      throw new Error("Could not determine the character stage frame size.");
    }

    const crops = images.map((image) => ({
      image,
      crop: cropImageToSquare(image),
    }));

    frame.style.width = `${frameSize}px`;
    frame.style.height = `${frameSize}px`;

    for (const { image, crop } of crops) {
      const sourceScale = frameSize / image.naturalWidth;

      image.style.position = "absolute";
      image.style.left = `${crop.left * sourceScale}px`;
      image.style.top = `${crop.top * sourceScale}px`;
      image.style.width = `${crop.side * sourceScale}px`;
      image.style.height = `${crop.side * sourceScale}px`;
      image.style.maxWidth = "none";
      image.style.maxHeight = "none";
      image.style.zIndex = image.classList.contains("character-head") ? "1" : "0";
      image.src = crop.dataUrl;
    }
  }

  private async waitForImage(image: HTMLImageElement): Promise<void> {
    if (image.complete) {
      if (image.naturalWidth > 0) {
        return;
      }

      throw new Error(`Image failed to load: ${image.currentSrc || image.src}`);
    }

    await new Promise<void>((resolve, reject) => {
      const handleLoad = (): void => {
        cleanup();
        resolve();
      };
      const handleError = (): void => {
        cleanup();
        reject(new Error(`Image failed to load: ${image.currentSrc || image.src}`));
      };
      const cleanup = (): void => {
        image.removeEventListener("load", handleLoad);
        image.removeEventListener("error", handleError);
      };

      image.addEventListener("load", handleLoad, { once: true });
      image.addEventListener("error", handleError, { once: true });

      if (image.complete) {
        cleanup();
        if (image.naturalWidth > 0) {
          resolve();
        } else {
          reject(new Error(`Image failed to load: ${image.currentSrc || image.src}`));
        }
      }
    });
  }
}
