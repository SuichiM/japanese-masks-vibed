/**
 * Load an image from a URL
 */
export const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
};

/**
 * Draw face alignment guide over an image
 */
export const drawGuideOverlay = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement
): void => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = image.width;
  canvas.height = image.height;

  // Draw the image
  ctx.drawImage(image, 0, 0);

  // Draw face guide overlay
  ctx.strokeStyle = "rgba(211, 47, 47, 0.9)";
  ctx.lineWidth = 4;
  ctx.setLineDash([15, 8]);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2.2;
  const faceWidth = canvas.width * 0.4;
  const faceHeight = canvas.height * 0.5;

  // Draw oval guide for face positioning
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    centerY,
    faceWidth / 2,
    faceHeight / 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  // Draw corner markers
  ctx.setLineDash([]);
  const markerSize = 30;
  const markerPositions = [
    [centerX - faceWidth / 2, centerY - faceHeight / 2],
    [centerX + faceWidth / 2, centerY - faceHeight / 2],
    [centerX - faceWidth / 2, centerY + faceHeight / 2],
    [centerX + faceWidth / 2, centerY + faceHeight / 2],
  ];

  markerPositions.forEach(([x, y]) => {
    ctx.strokeStyle = "rgba(211, 47, 47, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - markerSize, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y - markerSize);
    ctx.stroke();
  });

  // Draw instruction text
  ctx.fillStyle = "rgba(211, 47, 47, 0.95)";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
  ctx.shadowBlur = 10;
  ctx.fillText("Position face within guide", centerX, canvas.height - 40);
  ctx.shadowBlur = 0;
};

/**
 * Resize image while maintaining aspect ratio
 */
export const resizeImage = (
  image: HTMLImageElement,
  maxWidth: number,
  maxHeight: number
): string => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  let { width, height } = image;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width *= ratio;
    height *= ratio;
  }

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", 0.92);
};

/**
 * Resize image by a specific scale factor
 * Used to ensure image fills canvas without empty space
 */
export const resizeImageWithScale = (
  image: HTMLImageElement,
  scale: number
): string => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const width = image.width * scale;
  const height = image.height * scale;

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", 0.92);
};
