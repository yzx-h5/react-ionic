import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  IonButton,
  IonIcon,
  IonLabel,
  IonRange,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  useIonToast,
} from '@ionic/react';
import {
  brushOutline,
  checkmarkOutline,
  cloudUploadOutline,
  closeOutline,
  contractOutline,
  copyOutline,
  downloadOutline,
  eyeOutline,
  flashOutline,
  imagesOutline,
  refreshOutline,
  resizeOutline,
  swapHorizontalOutline,
} from 'ionicons/icons';
import './index.scss';

type TabType = 'adjust' | 'transform' | 'filter' | 'beauty' | 'compress';
type FilterPreset = 'none' | 'grayscale' | 'sepia' | 'invert' | 'warm' | 'cool' | 'vintage' | 'fade';
type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';
type BackgroundMode = 'auto' | 'transparent' | 'white' | 'black';

interface Adjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
}

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ImageMeta {
  width: number;
  height: number;
  size: number;
  format: string;
}

const FILTER_PRESETS: { key: FilterPreset; label: string; style: string }[] = [
  { key: 'none', label: '原图', style: '' },
  { key: 'grayscale', label: '黑白', style: 'grayscale(100%)' },
  { key: 'sepia', label: '复古', style: 'sepia(80%)' },
  { key: 'invert', label: '反色', style: 'invert(100%)' },
  { key: 'warm', label: '暖调', style: 'sepia(40%) saturate(150%) brightness(105%)' },
  { key: 'cool', label: '冷调', style: 'saturate(80%) hue-rotate(30deg) brightness(105%)' },
  { key: 'vintage', label: '胶片', style: 'sepia(30%) contrast(90%) brightness(90%) saturate(80%)' },
  { key: 'fade', label: '褪色', style: 'contrast(80%) brightness(110%) saturate(70%)' },
];

const OUTPUT_FORMATS: OutputFormat[] = ['image/jpeg', 'image/png', 'image/webp'];

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const formatLabelMap: Record<OutputFormat, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
};

const backgroundLabelMap: Record<BackgroundMode, string> = {
  auto: '自动',
  transparent: '透明',
  white: '白底',
  black: '黑底',
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const dataUrlToBlob = async (dataUrl: string) => {
  const response = await fetch(dataUrl);
  return response.blob();
};

const ImageEditorPage: React.FC = () => {
  const [present] = useIonToast();

  const [imageURL, setImageURL] = useState('');
  const [originalImageURL, setOriginalImageURL] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('adjust');
  const [compareMode, setCompareMode] = useState(false);

  const [adjustments, setAdjustments] = useState<Adjustments>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
  });
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [filterPreset, setFilterPreset] = useState<FilterPreset>('none');

  const [cropMode, setCropMode] = useState(false);
  const [cropRect, setCropRect] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);

  const [sharpness, setSharpness] = useState(0);
  const [smoothing, setSmoothing] = useState(0);
  const [whitening, setWhitening] = useState(0);
  const [healMode, setHealMode] = useState(false);
  const [healRadius, setHealRadius] = useState(20);
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  const [quality, setQuality] = useState(88);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/png');
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>('auto');
  const [compressInfo, setCompressInfo] = useState('');
  const [currentMeta, setCurrentMeta] = useState<ImageMeta | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const presetFilter = useMemo(() => {
    const found = FILTER_PRESETS.find(item => item.key === filterPreset);
    return found?.style || '';
  }, [filterPreset]);

  const beautyFilter = useMemo(() => {
    const parts: string[] = [];
    if (sharpness > 0) {
      parts.push(`contrast(${(100 + sharpness * 0.6).toFixed(1)}%)`);
      parts.push(`saturate(${(100 + sharpness * 0.2).toFixed(1)}%)`);
    }
    if (smoothing > 0) parts.push(`blur(${(smoothing * 0.15).toFixed(2)}px)`);
    if (whitening > 0) {
      parts.push(`brightness(${(100 + whitening * 0.12).toFixed(1)}%)`);
      parts.push(`saturate(${(100 - whitening * 0.2).toFixed(1)}%)`);
    }
    return parts.join(' ');
  }, [sharpness, smoothing, whitening]);

  const cssFilter = useMemo(() => {
    return [
      `brightness(${adjustments.brightness}%)`,
      `contrast(${adjustments.contrast}%)`,
      `saturate(${adjustments.saturation}%)`,
      `hue-rotate(${adjustments.hue}deg)`,
      presetFilter,
      beautyFilter,
    ]
      .filter(Boolean)
      .join(' ');
  }, [adjustments, beautyFilter, presetFilter]);

  const cssTransform = useMemo(() => {
    const transforms = [`rotate(${rotation}deg)`];
    if (flipH) transforms.push('scaleX(-1)');
    if (flipV) transforms.push('scaleY(-1)');
    return transforms.join(' ');
  }, [flipH, flipV, rotation]);

  const resetAll = () => {
    setAdjustments({ brightness: 100, contrast: 100, saturation: 100, hue: 0 });
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setFilterPreset('none');
    setCropMode(false);
    setCropRect({ x: 0, y: 0, w: 0, h: 0 });
    setSharpness(0);
    setSmoothing(0);
    setWhitening(0);
    setHealMode(false);
    setCompressInfo('');
    setCompareMode(false);
  };

  useEffect(() => {
    if (!imageURL) {
      setCurrentMeta(null);
      return;
    }

    let active = true;
    const updateMeta = async () => {
      try {
        const [img, blob] = await Promise.all([loadImage(imageURL), dataUrlToBlob(imageURL)]);
        if (!active) return;
        setCurrentMeta({
          width: img.width,
          height: img.height,
          size: blob.size,
          format: blob.type || outputFormat,
        });
      } catch {
        if (active) setCurrentMeta(null);
      }
    };

    updateMeta();
    return () => {
      active = false;
    };
  }, [imageURL, outputFormat]);

  const loadFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      present({ message: '请选择图片文件', duration: 2000, color: 'warning', position: 'top' });
      return;
    }

    const reader = new FileReader();
    reader.onload = event => {
      const nextUrl = event.target?.result as string;
      const nextFormat = OUTPUT_FORMATS.includes(file.type as OutputFormat) ? (file.type as OutputFormat) : 'image/jpeg';
      setImageURL(nextUrl);
      setOriginalImageURL(nextUrl);
      setOutputFormat(nextFormat);
      setBackgroundMode(file.type === 'image/jpeg' ? 'white' : 'auto');
      resetAll();
    };
    reader.readAsDataURL(file);
  };

  const getBackgroundFill = (mode: BackgroundMode, format: OutputFormat) => {
    if (mode === 'white') return '#ffffff';
    if (mode === 'black') return '#111111';
    if (mode === 'transparent') return null;
    return format === 'image/jpeg' ? '#ffffff' : null;
  };

  const buildCanvas = async (options?: {
    sourceUrl?: string;
    format?: OutputFormat;
    maxSide?: number;
    background?: BackgroundMode;
  }) => {
    const sourceUrl = options?.sourceUrl ?? imageURL;
    const format = options?.format ?? outputFormat;
    const limit = options?.maxSide ?? maxDimension;
    const background = options?.background ?? backgroundMode;
    const img = await loadImage(sourceUrl);

    const rad = (rotation * Math.PI) / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.abs(Math.cos(rad));
    const rawWidth = Math.round(img.width * cos + img.height * sin);
    const rawHeight = Math.round(img.width * sin + img.height * cos);
    const scale = Math.min(1, limit / Math.max(rawWidth, rawHeight));
    const targetWidth = Math.max(1, Math.round(rawWidth * scale));
    const targetHeight = Math.max(1, Math.round(rawHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Canvas unavailable');

    const fill = getBackgroundFill(background, format);

    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    } else {
      ctx.clearRect(0, 0, targetWidth, targetHeight);
    }

    ctx.filter = cssFilter;
    ctx.translate(targetWidth / 2, targetHeight / 2);
    ctx.scale(scale, scale);
    ctx.rotate(rad);
    if (flipH) ctx.scale(-1, 1);
    if (flipV) ctx.scale(1, -1);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);

    return canvas;
  };

  const canvasToDataUrl = async (canvas: HTMLCanvasElement, format: OutputFormat, q: number) =>
    new Promise<string>((resolve, reject) => {
      canvas.toBlob(
        blob => {
          if (!blob) {
            reject(new Error('Blob unavailable'));
            return;
          }
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        },
        format,
        q / 100,
      );
    });

  const exportImage = async (mode: 'download' | 'copy') => {
    if (!imageURL) return;
    setIsProcessing(true);
    try {
      const canvas = await buildCanvas();
      const dataUrl = await canvasToDataUrl(canvas, outputFormat, quality);
      if (mode === 'download') {
        const a = document.createElement('a');
        a.download = `edited-image-${Date.now()}.${outputFormat.split('/')[1]}`;
        a.href = dataUrl;
        a.click();
        present({ message: '图片已导出', duration: 1600, color: 'success', position: 'top' });
      } else {
        await navigator.clipboard.writeText(dataUrl);
        present({ message: 'Base64 已复制', duration: 1600, color: 'success', position: 'top' });
      }
    } catch {
      present({ message: mode === 'download' ? '导出失败' : '复制失败', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompress = async () => {
    if (!imageURL) return;
    setIsProcessing(true);
    setCompressInfo('');
    try {
      const beforeBlob = await dataUrlToBlob(imageURL);
      const canvas = await buildCanvas();
      const dataUrl = await canvasToDataUrl(canvas, outputFormat, quality);
      const afterBlob = await dataUrlToBlob(dataUrl);
      const ratio = beforeBlob.size > 0 ? ((1 - afterBlob.size / beforeBlob.size) * 100).toFixed(1) : '0.0';

      setImageURL(dataUrl);
      resetAll();
      setCompressInfo(`压缩完成：${formatSize(beforeBlob.size)} → ${formatSize(afterBlob.size)}，节省 ${ratio}%`);
      present({ message: `压缩完成，节省 ${ratio}%`, duration: 1800, color: 'success', position: 'top' });
    } catch {
      present({ message: '压缩失败，请重试', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) loadFile(file);
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const handleHealClick = async (clientX: number, clientY: number) => {
    if (!imgRef.current) return;
    const imgRect = imgRef.current.getBoundingClientRect();
    const dx = clientX - imgRect.left;
    const dy = clientY - imgRect.top;
    if (dx < 0 || dy < 0 || dx > imgRect.width || dy > imgRect.height) return;

    setIsProcessing(true);
    try {
      const img = await loadImage(imageURL);
      const rawCanvas = document.createElement('canvas');
      rawCanvas.width = img.width;
      rawCanvas.height = img.height;
      const ctx = rawCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.drawImage(img, 0, 0);
      const scaleX = rawCanvas.width / imgRect.width;
      const scaleY = rawCanvas.height / imgRect.height;
      const cx = Math.round(dx * scaleX);
      const cy = Math.round(dy * scaleY);
      const radius = Math.round(healRadius * Math.max(scaleX, scaleY));

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = rawCanvas.width;
      tempCanvas.height = rawCanvas.height;
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) throw new Error('Canvas unavailable');

      tempCtx.filter = `blur(${Math.max(2, radius / 3)}px)`;
      tempCtx.drawImage(rawCanvas, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(tempCanvas, 0, 0);
      ctx.restore();

      setImageURL(rawCanvas.toDataURL('image/png'));
      resetAll();
    } catch {
      present({ message: '去痘处理失败', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAutoEnhance = async () => {
    if (!imageURL) return;
    setIsProcessing(true);
    try {
      const img = await loadImage(imageURL);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const histogram = new Array(256).fill(0);

      for (let i = 0; i < data.length; i += 4) {
        const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
        histogram[gray] += 1;
      }

      const total = canvas.width * canvas.height;
      const clip = total * 0.02;
      let low = 0;
      let high = 255;
      let sum = 0;

      for (let i = 0; i < 256; i += 1) {
        sum += histogram[i];
        if (sum >= clip) {
          low = i;
          break;
        }
      }

      sum = 0;
      for (let i = 255; i >= 0; i -= 1) {
        sum += histogram[i];
        if (sum >= clip) {
          high = i;
          break;
        }
      }

      const range = Math.max(1, high - low);
      const mid = (low + high) / 2;

      setAdjustments(value => ({
        ...value,
        brightness: Math.max(60, Math.min(180, Math.round(100 + (127.5 - mid) * 0.4))),
        contrast: Math.max(80, Math.min(200, Math.round(100 * (200 / range) * 0.6))),
        saturation: Math.min(value.saturation + 15, 200),
      }));
      present({ message: '自动增强已应用', duration: 1600, color: 'success', position: 'top' });
    } catch {
      present({ message: '增强失败', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBatchProcess = async (files: FileList) => {
    if (!files.length) return;
    setBatchProcessing(true);
    setBatchProgress(0);

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      if (!file.type.startsWith('image/')) {
        setBatchProgress(Math.round(((i + 1) / files.length) * 100));
        continue;
      }

      try {
        const src = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = event => resolve(event.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const canvas = await buildCanvas({ sourceUrl: src });
        const dataUrl = await canvasToDataUrl(canvas, outputFormat, quality);
        const a = document.createElement('a');
        a.download = `${file.name.replace(/\.[^.]+$/, '')}-edited.${outputFormat.split('/')[1]}`;
        a.href = dataUrl;
        a.click();
        await new Promise(resolve => window.setTimeout(resolve, 250));
      } catch {
        // skip failed item
      }

      setBatchProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setBatchProcessing(false);
    present({ message: `批量处理完成，共 ${files.length} 张`, duration: 1800, color: 'success', position: 'top' });
  };

  const getRelativePos = (clientX: number, clientY: number) => {
    if (!previewContainerRef.current) return { x: 0, y: 0 };
    const rect = previewContainerRef.current.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleCropMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!cropMode) return;
    event.preventDefault();
    const pos = getRelativePos(event.clientX, event.clientY);
    setDragStart(pos);
    setCropRect({ x: pos.x, y: pos.y, w: 0, h: 0 });
    setIsDraggingCrop(true);
  };

  const handleCropMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingCrop) return;
    const pos = getRelativePos(event.clientX, event.clientY);
    setCropRect({
      x: Math.min(pos.x, dragStart.x),
      y: Math.min(pos.y, dragStart.y),
      w: Math.abs(pos.x - dragStart.x),
      h: Math.abs(pos.y - dragStart.y),
    });
  };

  const handleCropMouseUp = () => {
    setIsDraggingCrop(false);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!cropMode) return;
    event.preventDefault();
    const touch = event.touches[0];
    const pos = getRelativePos(touch.clientX, touch.clientY);
    setDragStart(pos);
    setCropRect({ x: pos.x, y: pos.y, w: 0, h: 0 });
    setIsDraggingCrop(true);
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!isDraggingCrop) return;
    event.preventDefault();
    const touch = event.touches[0];
    const pos = getRelativePos(touch.clientX, touch.clientY);
    setCropRect({
      x: Math.min(pos.x, dragStart.x),
      y: Math.min(pos.y, dragStart.y),
      w: Math.abs(pos.x - dragStart.x),
      h: Math.abs(pos.y - dragStart.y),
    });
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const wasDragging = isDraggingCrop;
    setIsDraggingCrop(false);
    if (healMode && !cropMode && !wasDragging && event.changedTouches[0]) {
      handleHealClick(event.changedTouches[0].clientX, event.changedTouches[0].clientY);
    }
  };

  const applyCrop = async () => {
    if (!imgRef.current || !previewContainerRef.current || cropRect.w < 5 || cropRect.h < 5) return;
    try {
      const imgRect = imgRef.current.getBoundingClientRect();
      const containerRect = previewContainerRef.current.getBoundingClientRect();
      const offsetX = imgRect.left - containerRect.left;
      const offsetY = imgRect.top - containerRect.top;

      const builtCanvas = await buildCanvas({ format: 'image/png', maxSide: 10000, background: 'transparent' });
      const scaleX = builtCanvas.width / imgRect.width;
      const scaleY = builtCanvas.height / imgRect.height;
      const cropCanvas = document.createElement('canvas');
      cropCanvas.width = Math.max(1, Math.round(cropRect.w * scaleX));
      cropCanvas.height = Math.max(1, Math.round(cropRect.h * scaleY));
      const ctx = cropCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.drawImage(
        builtCanvas,
        Math.round((cropRect.x - offsetX) * scaleX),
        Math.round((cropRect.y - offsetY) * scaleY),
        cropCanvas.width,
        cropCanvas.height,
        0,
        0,
        cropCanvas.width,
        cropCanvas.height,
      );

      setImageURL(cropCanvas.toDataURL('image/png'));
      resetAll();
    } catch {
      present({ message: '裁剪失败', duration: 2000, color: 'danger', position: 'top' });
    }
  };

  const cancelCrop = () => {
    setCropMode(false);
    setCropRect({ x: 0, y: 0, w: 0, h: 0 });
    setIsDraggingCrop(false);
  };

  const previewSrc = compareMode ? originalImageURL || imageURL : imageURL;
  const previewStyle = compareMode ? undefined : { filter: cssFilter, transform: cssTransform };
  const previewMeta = currentMeta
    ? `${currentMeta.width} × ${currentMeta.height} · ${formatSize(currentMeta.size)}`
    : '';

  return (
    <div className="image-editor-page">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileInput}
      />
      <input
        ref={batchFileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={event => event.target.files && handleBatchProcess(event.target.files)}
      />

      {!imageURL ? (
        <div
          className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={event => {
            event.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <IonIcon icon={cloudUploadOutline} className="upload-icon" />
          <p className="upload-title">点击或拖拽图片到这里</p>
          <p className="upload-hint">支持 JPG、PNG、WebP、GIF，压缩和导出都会走同一套画布逻辑</p>
        </div>
      ) : (
        <div className="editor-layout">
          <div className="editor-body">
            <div
              className={`preview-area ${cropMode ? 'crop-cursor' : healMode ? 'heal-cursor' : ''}`}
              ref={previewContainerRef}
              onClick={event => {
                if (healMode && !cropMode) handleHealClick(event.clientX, event.clientY);
              }}
              onMouseDown={handleCropMouseDown}
              onMouseMove={handleCropMouseMove}
              onMouseUp={handleCropMouseUp}
              onMouseLeave={handleCropMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="preview-toolbar">
                <div className="preview-badge">{compareMode ? '原图预览' : '编辑预览'}</div>
                <div className="preview-actions">
                  <IonButton
                    size="small"
                    fill={compareMode ? 'solid' : 'outline'}
                    onClick={() => setCompareMode(value => !value)}
                  >
                    <IonIcon icon={eyeOutline} slot="start" />
                    对比原图
                  </IonButton>
                </div>
              </div>

              <img
                ref={imgRef}
                src={previewSrc}
                className="preview-image"
                style={previewStyle}
                draggable={false}
                alt="preview"
              />

              {cropMode && cropRect.w > 2 && cropRect.h > 2 && (
                <div
                  className="crop-selection"
                  style={{
                    left: cropRect.x,
                    top: cropRect.y,
                    width: cropRect.w,
                    height: cropRect.h,
                  }}
                />
              )}

              <div className="preview-meta">
                {previewMeta && <span>{previewMeta}</span>}
                <span>{formatLabelMap[outputFormat]} 导出</span>
                <span>{backgroundLabelMap[backgroundMode]}背景</span>
              </div>
            </div>

            <div className="tool-panel">
              <div className="panel-tabs">
                <IonSegment value={activeTab} onIonChange={event => setActiveTab(event.detail.value as TabType)} scrollable>
                  <IonSegmentButton value="adjust"><IonLabel>调整</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="transform"><IonLabel>变换</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="filter"><IonLabel>滤镜</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="beauty"><IonLabel>美颜</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="compress"><IonLabel>导出</IonLabel></IonSegmentButton>
                </IonSegment>
              </div>

              {activeTab === 'adjust' && (
                <div className="tool-section">
                  <div className="section-title">基础调整</div>
                  <div className="slider-row">
                    <span className="slider-label">亮度</span>
                    <IonRange min={0} max={200} value={adjustments.brightness} onIonInput={event => setAdjustments(value => ({ ...value, brightness: event.detail.value as number }))} />
                    <span className="slider-value">{adjustments.brightness}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">对比</span>
                    <IonRange min={0} max={200} value={adjustments.contrast} onIonInput={event => setAdjustments(value => ({ ...value, contrast: event.detail.value as number }))} />
                    <span className="slider-value">{adjustments.contrast}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">饱和</span>
                    <IonRange min={0} max={300} value={adjustments.saturation} onIonInput={event => setAdjustments(value => ({ ...value, saturation: event.detail.value as number }))} />
                    <span className="slider-value">{adjustments.saturation}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">色相</span>
                    <IonRange min={-180} max={180} value={adjustments.hue} onIonInput={event => setAdjustments(value => ({ ...value, hue: event.detail.value as number }))} />
                    <span className="slider-value">{adjustments.hue}°</span>
                  </div>

                  <div className="tool-actions">
                    <IonButton fill="outline" size="small" onClick={() => setAdjustments({ brightness: 100, contrast: 100, saturation: 100, hue: 0 })}>
                      <IonIcon icon={refreshOutline} slot="start" />
                      重置调整
                    </IonButton>
                    <IonButton fill="outline" size="small" onClick={handleAutoEnhance} disabled={isProcessing}>
                      <IonIcon icon={flashOutline} slot="start" />
                      自动增强
                    </IonButton>
                  </div>

                  <div className="section-title">裁剪</div>
                  <div className="crop-inline">
                    {!cropMode ? (
                      <IonButton fill="outline" size="small" onClick={() => setCropMode(true)}>
                        <IonIcon icon={contractOutline} slot="start" />
                        开启裁剪
                      </IonButton>
                    ) : (
                      <>
                        <span className="crop-inline-hint">
                          {cropRect.w > 2 && cropRect.h > 2 ? `${Math.round(cropRect.w)} × ${Math.round(cropRect.h)}` : '在预览区拖拽选区'}
                        </span>
                        <IonButton size="small" onClick={applyCrop} disabled={cropRect.w < 5}>
                          <IonIcon icon={checkmarkOutline} slot="icon-only" />
                        </IonButton>
                        <IonButton size="small" fill="outline" color="medium" onClick={cancelCrop}>
                          <IonIcon icon={closeOutline} slot="icon-only" />
                        </IonButton>
                      </>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'transform' && (
                <div className="tool-section">
                  <div className="section-title">画面变换</div>
                  <div className="slider-row">
                    <span className="slider-label">旋转</span>
                    <IonRange min={-180} max={180} value={rotation} onIonInput={event => setRotation(event.detail.value as number)} />
                    <span className="slider-value">{rotation}°</span>
                  </div>
                  <div className="transform-buttons">
                    <IonButton fill="outline" size="small" onClick={() => setRotation(value => value - 90)}>↺ 左转 90°</IonButton>
                    <IonButton fill="outline" size="small" onClick={() => setRotation(value => value + 90)}>↻ 右转 90°</IonButton>
                    <IonButton fill={flipH ? 'solid' : 'outline'} size="small" onClick={() => setFlipH(value => !value)}>↔ 水平翻转</IonButton>
                    <IonButton fill={flipV ? 'solid' : 'outline'} size="small" onClick={() => setFlipV(value => !value)}>↕ 垂直翻转</IonButton>
                    <IonButton fill="outline" size="small" color="medium" onClick={() => {
                      setRotation(0);
                      setFlipH(false);
                      setFlipV(false);
                    }}>
                      <IonIcon icon={refreshOutline} slot="start" />
                      重置变换
                    </IonButton>
                  </div>
                </div>
              )}

              {activeTab === 'filter' && (
                <div className="tool-section">
                  <div className="section-title">风格滤镜</div>
                  <div className="filter-grid">
                    {FILTER_PRESETS.map(item => (
                      <div
                        key={item.key}
                        className={`filter-item ${filterPreset === item.key ? 'active' : ''}`}
                        onClick={() => setFilterPreset(item.key)}
                      >
                        <div className="filter-thumb-wrap">
                          <img src={imageURL} className="filter-thumb" style={{ filter: item.style || undefined }} alt={item.label} />
                        </div>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'beauty' && (
                <div className="tool-section">
                  <div className="section-title">人像修饰</div>
                  <div className="slider-row">
                    <span className="slider-label">锐化</span>
                    <IonRange min={0} max={100} value={sharpness} onIonInput={event => setSharpness(event.detail.value as number)} />
                    <span className="slider-value">{sharpness}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">磨皮</span>
                    <IonRange min={0} max={10} value={smoothing} onIonInput={event => setSmoothing(event.detail.value as number)} />
                    <span className="slider-value">{smoothing}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">美白</span>
                    <IonRange min={0} max={100} value={whitening} onIonInput={event => setWhitening(event.detail.value as number)} />
                    <span className="slider-value">{whitening}</span>
                  </div>

                  <div className="beauty-divider"><span>局部修复</span></div>
                  <div className="slider-row">
                    <span className="slider-label">笔刷</span>
                    <IonRange min={5} max={60} value={healRadius} onIonInput={event => setHealRadius(event.detail.value as number)} />
                    <span className="slider-value">{healRadius}px</span>
                  </div>
                  <IonButton expand="block" fill={healMode ? 'solid' : 'outline'} color={healMode ? 'warning' : 'primary'} onClick={() => setHealMode(value => !value)}>
                    <IonIcon icon={brushOutline} slot="start" />
                    {healMode ? '点击预览区修复中' : '开启修复笔刷'}
                  </IonButton>
                  <IonButton fill="outline" size="small" color="medium" onClick={() => {
                    setSharpness(0);
                    setSmoothing(0);
                    setWhitening(0);
                    setHealMode(false);
                  }}>
                    <IonIcon icon={refreshOutline} slot="start" />
                    重置美颜
                  </IonButton>
                </div>
              )}

              {activeTab === 'compress' && (
                <div className="tool-section">
                  <div className="section-title">导出控制</div>
                  <div className="info-card">
                    <div className="info-row">
                      <IonIcon icon={resizeOutline} />
                      <span>{currentMeta ? `${currentMeta.width} × ${currentMeta.height}` : '--'}</span>
                    </div>
                    <div className="info-row">
                      <IonIcon icon={swapHorizontalOutline} />
                      <span>{currentMeta ? formatSize(currentMeta.size) : '--'}</span>
                    </div>
                  </div>

                  <div className="slider-row">
                    <span className="slider-label">质量</span>
                    <IonRange min={10} max={100} value={quality} onIonInput={event => setQuality(event.detail.value as number)} />
                    <span className="slider-value">{quality}%</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">尺寸</span>
                    <IonRange min={256} max={4096} step={64} value={maxDimension} onIonInput={event => setMaxDimension(event.detail.value as number)} />
                    <span className="slider-value">{maxDimension}</span>
                  </div>

                  <div className="format-select">
                    <span className="format-label">输出格式</span>
                    <div className="format-buttons">
                      {OUTPUT_FORMATS.map(format => (
                        <IonButton key={format} size="small" fill={outputFormat === format ? 'solid' : 'outline'} onClick={() => setOutputFormat(format)}>
                          {formatLabelMap[format]}
                        </IonButton>
                      ))}
                    </div>
                  </div>

                  <div className="format-select">
                    <span className="format-label">背景填充</span>
                    <div className="format-buttons">
                      {(['auto', 'transparent', 'white', 'black'] as BackgroundMode[]).map(mode => (
                        <IonButton key={mode} size="small" fill={backgroundMode === mode ? 'solid' : 'outline'} onClick={() => setBackgroundMode(mode)}>
                          {backgroundLabelMap[mode]}
                        </IonButton>
                      ))}
                    </div>
                  </div>

                  <p className="format-hint">
                    自动模式会在导出 JPG 时补白底，PNG 和 WebP 会尽量保留透明背景。
                  </p>

                  {compressInfo && <p className="compress-result">{compressInfo}</p>}

                  <IonButton expand="block" onClick={handleCompress} disabled={isProcessing}>
                    {isProcessing ? <IonSpinner name="crescent" /> : <><IonIcon icon={contractOutline} slot="start" />压缩并替换当前图片</>}
                  </IonButton>

                  <div className="export-divider"><span>导出</span></div>
                  <IonButton expand="block" onClick={() => exportImage('download')} disabled={isProcessing}>
                    <IonIcon icon={downloadOutline} slot="start" />
                    下载图片
                  </IonButton>
                  <IonButton expand="block" fill="outline" onClick={() => exportImage('copy')} disabled={isProcessing}>
                    <IonIcon icon={copyOutline} slot="start" />
                    复制 Base64
                  </IonButton>

                  <div className="export-divider"><span>批量</span></div>
                  {batchProcessing && (
                    <div className="batch-progress-bar">
                      <div className="batch-progress-fill" style={{ width: `${batchProgress}%` }} />
                      <span>{batchProgress}%</span>
                    </div>
                  )}
                  <IonButton expand="block" fill="outline" onClick={() => batchFileInputRef.current?.click()} disabled={isProcessing || batchProcessing}>
                    <IonIcon icon={imagesOutline} slot="start" />
                    批量套用当前参数
                  </IonButton>
                </div>
              )}

              <div className="panel-footer">
                <IonButton fill="clear" size="small" color="medium" onClick={() => fileInputRef.current?.click()}>
                  重新上传
                </IonButton>
                <IonButton fill="clear" size="small" color="medium" onClick={resetAll}>
                  重置当前编辑
                </IonButton>
              </div>
            </div>
          </div>
        </div>
      )}

      {isProcessing && (
        <div className="processing-overlay">
          <IonSpinner name="crescent" />
          <span>处理中...</span>
        </div>
      )}
    </div>
  );
};

export default ImageEditorPage;
