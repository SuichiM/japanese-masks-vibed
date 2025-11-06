import { useRef, useState, useEffect } from "react";
import { useImageCapture } from "../hooks/useImageCapture";
import { resizeImage, loadImage } from "../utils/imageProcessing";
import { cn } from "../utils/cn";

interface ImageUploaderProps {
  onImageSelect: (imageUrl: string) => void;
}

export const ImageUploader = ({ onImageSelect }: ImageUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [guideImage, setGuideImage] = useState<string | null>(null);
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const {
    videoRef,
    isCapturing,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
  } = useImageCapture();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      const img = await loadImage(imageUrl);
      const resized = resizeImage(img, 1920, 1080);

      // Show preview first before guide
      setPreviewImage(resized);
      setShowPreview(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = () => {
    const photo = capturePhoto();
    if (photo) {
      setGuideImage(photo);
      setShowGuide(true);
      stopCamera();
    }
  };

  const proceedToGuide = () => {
    if (previewImage) {
      setGuideImage(previewImage);
      setImageOffset({ x: 0, y: 0 }); // Reset offset when entering guide
      setShowPreview(false);
      setShowGuide(true);
    }
  };

  const cancelPreview = () => {
    setPreviewImage(null);
    setShowPreview(false);

    // Reset file input to allow re-selecting same file
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const confirmImage = () => {
    if (guideImage && canvasRef.current) {
      // Export ONLY the positioned image WITHOUT the guide overlay
      loadImage(guideImage).then((img) => {
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");

        if (tempCtx) {
          // Set canvas to image dimensions
          tempCanvas.width = img.width;
          tempCanvas.height = img.height;

          // Draw just the image at the offset position
          const canvas = canvasRef.current!;
          const scaleX = img.width / canvas.width;
          const scaleY = img.height / canvas.height;

          tempCtx.drawImage(
            img,
            imageOffset.x * scaleX,
            imageOffset.y * scaleY,
            img.width,
            img.height,
            0,
            0,
            img.width,
            img.height
          );

          const finalImage = tempCanvas.toDataURL("image/jpeg", 0.92);
          onImageSelect(finalImage);
          setShowGuide(false);
          setGuideImage(null);
          setImageOffset({ x: 0, y: 0 });
        }
      });
    }
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    setImageOffset((prev) => ({
      x: prev.x + dx,
      y: prev.y + dy,
    }));

    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag handlers for mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const touch = e.touches[0];
    const dx = touch.clientX - dragStart.x;
    const dy = touch.clientY - dragStart.y;

    setImageOffset((prev) => ({
      x: prev.x + dx,
      y: prev.y + dy,
    }));

    setDragStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Draw guide overlay with offset
  const drawGuideWithOffset = (
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    offset: { x: number; y: number }
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = image.width;
    canvas.height = image.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the image with offset
    ctx.drawImage(image, offset.x, offset.y);

    // Draw face guide overlay (fixed position)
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
    ctx.fillText(
      "Drag to position face within guide",
      centerX,
      canvas.height - 40
    );
    ctx.shadowBlur = 0;
  };

  // Update canvas when guideImage or imageOffset changes
  useEffect(() => {
    if (canvasRef.current && guideImage && showGuide) {
      loadImage(guideImage).then((img) => {
        if (canvasRef.current) {
          drawGuideWithOffset(canvasRef.current, img, imageOffset);
        }
      });
    }
  }, [guideImage, showGuide, imageOffset]);

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      {!showPreview && !showGuide && !isCapturing && (
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          <button
            className={cn(
              "flex-1 px-6 py-4 text-lg font-bold",
              "bg-japanese-red hover:bg-japanese-darkRed",
              "text-white rounded-xl transition-all duration-300",
              "shadow-lg hover:shadow-xl hover:scale-105",
              "active:scale-95"
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            📸 Upload Photo
          </button>
          <button
            className={cn(
              "flex-1 px-6 py-4 text-lg font-bold",
              "bg-japanese-red hover:bg-japanese-darkRed",
              "text-white rounded-xl transition-all duration-300",
              "shadow-lg hover:shadow-xl hover:scale-105",
              "active:scale-95"
            )}
            onClick={startCamera}
          >
            📷 Take Photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      )}

      {isCapturing && (
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full rounded-xl border-4 border-japanese-red shadow-2xl"
          />
          <div className="flex gap-4">
            <button
              className={cn(
                "px-8 py-3 text-lg font-bold",
                "bg-japanese-red hover:bg-japanese-darkRed",
                "text-white rounded-xl transition-all duration-300",
                "shadow-lg hover:shadow-xl"
              )}
              onClick={handleCapture}
            >
              ✓ Capture
            </button>
            <button
              className={cn(
                "px-8 py-3 text-lg",
                "bg-japanese-lightGray hover:bg-gray-600",
                "text-white rounded-xl transition-all duration-300"
              )}
              onClick={stopCamera}
            >
              ✕ Cancel
            </button>
          </div>
          {error && (
            <p className="text-japanese-red font-semibold text-center max-w-md">
              {error}
            </p>
          )}
        </div>
      )}

      {showPreview && previewImage && (
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
          <img
            src={previewImage}
            alt="Preview of uploaded photo"
            className="w-full rounded-xl border-4 border-japanese-red shadow-2xl object-contain"
            style={{ maxHeight: "70vh" }}
          />
          <div className="flex gap-4">
            <button
              className={cn(
                "px-8 py-3 text-lg font-bold",
                "bg-japanese-red hover:bg-japanese-darkRed",
                "text-white rounded-xl transition-all duration-300",
                "shadow-lg hover:shadow-xl"
              )}
              onClick={proceedToGuide}
            >
              ✓ Use This Photo
            </button>
            <button
              className={cn(
                "px-8 py-3 text-lg",
                "bg-japanese-lightGray hover:bg-gray-600",
                "text-white rounded-xl transition-all duration-300"
              )}
              onClick={cancelPreview}
            >
              ✕ Choose Different Photo
            </button>
          </div>
        </div>
      )}

      {showGuide && guideImage && (
        <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
          <canvas
            ref={canvasRef}
            className="w-full rounded-xl border-4 border-japanese-red shadow-2xl cursor-move"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
          <div className="flex gap-4">
            <button
              className={cn(
                "px-8 py-3 text-lg font-bold",
                "bg-japanese-red hover:bg-japanese-darkRed",
                "text-white rounded-xl transition-all duration-300",
                "shadow-lg hover:shadow-xl"
              )}
              onClick={confirmImage}
            >
              ✓ Looks Good
            </button>
            <button
              className={cn(
                "px-8 py-3 text-lg",
                "bg-japanese-lightGray hover:bg-gray-600",
                "text-white rounded-xl transition-all duration-300"
              )}
              onClick={() => {
                setShowGuide(false);
                setGuideImage(null);
                setImageOffset({ x: 0, y: 0 });
              }}
            >
              ↻ Retake
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
