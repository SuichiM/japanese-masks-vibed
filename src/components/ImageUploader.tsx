import { useRef, useState, useEffect } from "react";
import { useImageCapture } from "../hooks/useImageCapture";
import {
  resizeImage,
  loadImage,
  resizeImageWithScale,
} from "../utils/imageProcessing";
import { cn } from "../utils/cn";

interface ImageUploaderProps {
  onImageSelect: (imageUrl: string) => void;
}

export const ImageUploader = ({ onImageSelect }: ImageUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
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

  const proceedToGuide = async () => {
    if (previewImage) {
      // Load the image to get dimensions
      const img = await loadImage(previewImage);

      // Target canvas dimensions (same as used in resizeImage)
      const canvasWidth = 1920;
      const canvasHeight = 1080;

      // Calculate scale to ensure image covers entire canvas
      const scaleX = canvasWidth / img.width;
      const scaleY = canvasHeight / img.height;

      // Use larger scale to ensure full coverage (may crop edges)
      const scale = Math.max(scaleX, scaleY);

      // Only scale up if image is smaller than canvas
      if (scale > 1) {
        const scaledImage = resizeImageWithScale(img, scale);
        setGuideImage(scaledImage);
      } else {
        setGuideImage(previewImage);
      }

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
      // Export ONLY the visible canvas area (cropped to canvas bounds)
      loadImage(guideImage).then((img) => {
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");

        if (tempCtx) {
          const canvas = canvasRef.current!;

          // Set output canvas to display canvas dimensions (no offset space)
          tempCanvas.width = canvas.width;
          tempCanvas.height = canvas.height;

          // Calculate scale between original image and display canvas
          const scaleX = img.width / canvas.width;
          const scaleY = img.height / canvas.height;

          // Calculate source crop area from original image
          // If offset is positive, we skip pixels from the start
          // If offset is negative, we start from 0 and the image appears shifted
          const sourceX = Math.max(0, -imageOffset.x * scaleX);
          const sourceY = Math.max(0, -imageOffset.y * scaleY);
          const sourceWidth = Math.min(
            img.width - sourceX,
            canvas.width * scaleX
          );
          const sourceHeight = Math.min(
            img.height - sourceY,
            canvas.height * scaleY
          );

          // Calculate destination position (handles positive offsets)
          const destX = Math.max(0, imageOffset.x);
          const destY = Math.max(0, imageOffset.y);
          const destWidth = sourceWidth / scaleX;
          const destHeight = sourceHeight / scaleY;

          // Draw the cropped portion
          tempCtx.drawImage(
            img,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            destX,
            destY,
            destWidth,
            destHeight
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
    const faceWidth = canvas.width * 0.6;
    const faceHeight = canvas.height * 0.76;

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

  // Disable body scroll only when hovering over canvas (mobile)
  useEffect(() => {
    if (showGuide && canvasRef.current) {
      const canvas = canvasRef.current;

      const handleMouseEnter = () => {
        document.body.style.overflow = "hidden";
      };

      const handleMouseLeave = () => {
        document.body.style.overflow = "";
      };

      const handleTouchStart = () => {
        document.body.style.overflow = "hidden";
      };

      const handleTouchEnd = () => {
        document.body.style.overflow = "";
      };

      canvas.addEventListener("mouseenter", handleMouseEnter);
      canvas.addEventListener("mouseleave", handleMouseLeave);
      canvas.addEventListener("touchstart", handleTouchStart);
      canvas.addEventListener("touchend", handleTouchEnd);

      return () => {
        canvas.removeEventListener("mouseenter", handleMouseEnter);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
        canvas.removeEventListener("touchstart", handleTouchStart);
        canvas.removeEventListener("touchend", handleTouchEnd);
        // Restore scroll on cleanup
        document.body.style.overflow = "";
      };
    }
  }, [showGuide]);

  // Auto-scroll to preview when it becomes visible
  useEffect(() => {
    if (showPreview && previewContainerRef.current) {
      // Small delay to ensure DOM has updated
      setTimeout(() => {
        previewContainerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [showPreview]);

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
            <div className="flex flex-col items-center">📷 Take Photo</div>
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

      <div
        className={cn("relative w-full max-w-2xl", !isCapturing && "hidden")}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full rounded-xl border-4 border-japanese-red shadow-2xl object-cover"
          style={{ aspectRatio: "9/16", maxHeight: "60vh" }}
        />
        {isCapturing && (
          <>
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
            >
              {/* Face oval guide - larger */}
              <ellipse
                cx="50"
                cy="48"
                rx="30"
                ry="38"
                fill="none"
                stroke="rgba(211, 47, 47, 0.9)"
                strokeWidth="0.5"
                strokeDasharray="2 1"
              />
              {/* Corner markers */}
              {/* Top-left */}
              <path
                d="M 20 10 L 35 10 M 20 10 L 20 25"
                stroke="rgba(211, 47, 47, 0.9)"
                strokeWidth="0.4"
                fill="none"
              />
              {/* Top-right */}
              <path
                d="M 80 10 L 65 10 M 80 10 L 80 25"
                stroke="rgba(211, 47, 47, 0.9)"
                strokeWidth="0.4"
                fill="none"
              />
              {/* Bottom-left */}
              <path
                d="M 20 86 L 35 86 M 20 86 L 20 71"
                stroke="rgba(211, 47, 47, 0.9)"
                strokeWidth="0.4"
                fill="none"
              />
              {/* Bottom-right */}
              <path
                d="M 80 86 L 65 86 M 80 86 L 80 71"
                stroke="rgba(211, 47, 47, 0.9)"
                strokeWidth="0.4"
                fill="none"
              />
            </svg>
            <div className="absolute bottom-4 left-0 right-0 text-center text-sm">
              <p className="text-japanese-red font-bold bg-black/70 px-4 py-2 rounded-lg inline-block shadow-lg">
                Position your face within the guide
              </p>
            </div>
          </>
        )}
      </div>
      {showPreview && previewImage && (
        <div
          ref={previewContainerRef}
          className="flex flex-col items-center gap-4 w-full max-w-2xl"
        >
          <img
            src={previewImage}
            alt="Preview of uploaded photo"
            className="w-full rounded-xl border-4 border-japanese-red shadow-2xl object-contain"
            style={{ maxHeight: "60vh" }}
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
            style={{ maxHeight: "60vh" }}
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
