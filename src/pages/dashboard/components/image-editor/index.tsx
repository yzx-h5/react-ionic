import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  IonButton,
  IonIcon,
  IonRange,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  useIonToast,
} from '@ionic/react';
import {
  cloudUploadOutline,
  downloadOutline,
  copyOutline,
  refreshOutline,
  checkmarkOutline,
  closeOutline,
  contractOutline,
  flashOutline,
  imagesOutline,
  brushOutline,
} from 'ionicons/icons';
import imageCompression from 'browser-image-compression';
import './index.scss';

type TabType = 'adjust' | 'transform' | 'filter' | 'beauty' | 'compress';
type FilterPreset = 'none' | 'grayscale' | 'sepia' | 'invert' | 'warm' | 'cool' | 'vintage' | 'fade';
type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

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

const FILTER_PRESETS: { key: FilterPreset; label: string; style: string }[] = [
  { key: 'none', label: '原图', style: '' },
  { key: 'grayscale', label: '黑白', style: 'grayscale(100%)' },
  { key: 'sepia', label: '复古', style: 'sepia(80%)' },
  { key: 'invert', label: '反色', style: 'invert(100%)' },
  { key: 'warm', label: '暖色', style: 'sepia(40%) saturate(150%) brightness(105%)' },
  { key: 'cool', label: '冷色', style: 'saturate(80%) hue-rotate(30deg) brightness(105%)' },
  { key: 'vintage', label: '胶片', style: 'sepia(30%) contrast(90%) brightness(90%) saturate(80%)' },
  { key: 'fade', label: '褪色', style: 'contrast(80%) brightness(110%) saturate(70%)' },
];

const ImageEditorPage: React.FC = () => {
  const [present] = useIonToast();

  const [imageURL, setImageURL] = useState('');
  const [activeTab, setActiveTab] = useState<TabType>('adjust');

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

  const [quality, setQuality] = useState(90);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/jpeg');
  const [compressInfo, setCompressInfo] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);

  const presetFilter = useMemo(() => {
    const found = FILTER_PRESETS.find(f => f.key === filterPreset);
    return found ? found.style : '';
  }, [filterPreset]);

  const beautyFilter = useMemo(() => {
    const parts: string[] = [];
    if (sharpness > 0) parts.push(`contrast(${(100 + sharpness * 0.6).toFixed(1)}%) saturate(${(100 + sharpness * 0.2).toFixed(1)}%)`);
    if (smoothing > 0) parts.push(`blur(${(smoothing * 0.15).toFixed(2)}px)`);
    if (whitening > 0) parts.push(`brightness(${(100 + whitening * 0.12).toFixed(1)}%) saturate(${(100 - whitening * 0.2).toFixed(1)}%)`);
    return parts.join(' ');
  }, [sharpness, smoothing, whitening]);

  const cssFilter = useMemo(() => {
    const parts = [
      `brightness(${adjustments.brightness}%)`,
      `contrast(${adjustments.contrast}%)`,
      `saturate(${adjustments.saturation}%)`,
      `hue-rotate(${adjustments.hue}deg)`,
      presetFilter,
      beautyFilter,
    ].filter(Boolean);
    return parts.join(' ');
  }, [adjustments, presetFilter, beautyFilter]);

  const cssTransform = useMemo(() => {
    const parts = [`rotate(${rotation}deg)`];
    if (flipH) parts.push('scaleX(-1)');
    if (flipV) parts.push('scaleY(-1)');
    return parts.join(' ');
  }, [rotation, flipH, flipV]);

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
  };

  const loadFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      present({ message: '请选择图片文件', duration: 2000, color: 'warning', position: 'top' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageURL(e.target?.result as string);
      resetAll();
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const buildCanvas = useCallback((format: OutputFormat = outputFormat, srcUrl?: string): Promise<HTMLCanvasElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const rad = (rotation * Math.PI) / 180;
        const sin = Math.abs(Math.sin(rad));
        const cos = Math.abs(Math.cos(rad));
        const cw = Math.round(img.width * cos + img.height * sin);
        const ch = Math.round(img.width * sin + img.height * cos);

        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d')!;

        ctx.filter = cssFilter;
        ctx.translate(cw / 2, ch / 2);
        ctx.rotate(rad);
        if (flipH && flipV) ctx.scale(-1, -1);
        else if (flipH) ctx.scale(-1, 1);
        else if (flipV) ctx.scale(1, -1);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        resolve(canvas);
      };
      img.onerror = reject;
      img.src = srcUrl ?? imageURL;
    });
  }, [imageURL, cssFilter, rotation, flipH, flipV, outputFormat]);

  const handleDownload = async () => {
    if (!imageURL) return;
    setIsProcessing(true);
    try {
      const canvas = await buildCanvas();
      const ext = outputFormat.split('/')[1];
      const dataURL = canvas.toDataURL(outputFormat, quality / 100);
      const a = document.createElement('a');
      a.download = `edited-image-${Date.now()}.${ext}`;
      a.href = dataURL;
      a.click();
      present({ message: '下载成功', duration: 1500, color: 'success', position: 'top' });
    } catch {
      present({ message: '导出失败', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyBase64 = async () => {
    if (!imageURL) return;
    setIsProcessing(true);
    try {
      const canvas = await buildCanvas();
      const dataURL = canvas.toDataURL(outputFormat, quality / 100);
      await navigator.clipboard.writeText(dataURL);
      present({ message: 'Base64 已复制到剪贴板', duration: 2000, color: 'success', position: 'top' });
    } catch {
      present({ message: '复制失败，请手动操作', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompress = async () => {
    if (!imageURL) return;
    setIsProcessing(true);
    setCompressInfo('');
    try {
      const beforeRes = await fetch(imageURL);
      const beforeBlob = await beforeRes.blob();
      const beforeSize = beforeBlob.size;
      const srcType = beforeBlob.type || 'image/jpeg';
      const targetType = outputFormat;

      const file = new File([beforeBlob], `image.${srcType.split('/')[1]}`, { type: srcType });
      const options = {
        maxSizeMB: 999,
        maxWidthOrHeight: maxDimension,
        useWebWorker: true,
        fileType: targetType,
        initialQuality: quality / 100,
        preserveExif: true,
      };

      const compressed = await imageCompression(file, options);
      const afterSize = compressed.size;

      const reader = new FileReader();
      reader.onloadend = () => {
        setImageURL(reader.result as string);
        setCropMode(false);
        setCropRect({ x: 0, y: 0, w: 0, h: 0 });
        const ratio = ((1 - afterSize / beforeSize) * 100).toFixed(1);
        const toKB = (b: number) => b < 1024 ? `${b} B` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`;
        setCompressInfo(`压缩完成：${toKB(beforeSize)} → ${toKB(afterSize)}（节省 ${ratio}%）`);
        present({ message: `压缩完成，节省 ${ratio}%`, duration: 2000, color: 'success', position: 'top' });
      };
      reader.readAsDataURL(compressed);
    } catch {
      present({ message: '压缩失败，请重试', duration: 2000, color: 'danger', position: 'top' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleHealClick = async (clientX: number, clientY: number) => {
    if (!imgRef.current) return;
    const imgRect = imgRef.current.getBoundingClientRect();
    const dx = clientX - imgRect.left;
    const dy = clientY - imgRect.top;
    if (dx < 0 || dy < 0 || dx > imgRect.width || dy > imgRect.height) return;
    setIsProcessing(true);
    try {
      const rawCanvas = await new Promise<HTMLCanvasElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          c.getContext('2d')!.drawImage(img, 0, 0);
          resolve(c);
        };
        img.onerror = reject;
        img.src = imageURL;
      });
      const scaleX = rawCanvas.width / imgRect.width;
      const scaleY = rawCanvas.height / imgRect.height;
      const cx = Math.round(dx * scaleX);
      const cy = Math.round(dy * scaleY);
      const r = Math.round(healRadius * Math.max(scaleX, scaleY));
      const ctx = rawCanvas.getContext('2d')!;
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = rawCanvas.width;
      tmpCanvas.height = rawCanvas.height;
      const tmpCtx = tmpCanvas.getContext('2d')!;
      tmpCtx.filter = `blur(${Math.max(2, r / 3)}px)`;
      tmpCtx.drawImage(rawCanvas, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(tmpCanvas, 0, 0);
      ctx.restore();
      setImageURL(rawCanvas.toDataURL('image/png'));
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
      const img = new Image();
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = rej; img.src = imageURL; });
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      const hist = new Array(256).fill(0);
      for (let i = 0; i < data.length; i += 4) {
        hist[Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2])]++;
      }
      const total = c.width * c.height;
      const clip = total * 0.02;
      let lo = 0, hi = 255, sum = 0;
      for (let i = 0; i < 256; i++) { sum += hist[i]; if (sum >= clip) { lo = i; break; } }
      sum = 0;
      for (let i = 255; i >= 0; i--) { sum += hist[i]; if (sum >= clip) { hi = i; break; } }
      const range = Math.max(1, hi - lo);
      const mid = (lo + hi) / 2;
      setAdjustments(a => ({
        ...a,
        brightness: Math.max(60, Math.min(180, Math.round(100 + (127.5 - mid) * 0.4))),
        contrast: Math.max(80, Math.min(200, Math.round(100 * (200 / range) * 0.6))),
        saturation: Math.min(a.saturation + 15, 200),
      }));
      present({ message: 'AI 自动增强已应用', duration: 1500, color: 'success', position: 'top' });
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
    const total = files.length;
    const ext = outputFormat.split('/')[1];
    for (let i = 0; i < total; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) { setBatchProgress(Math.round(((i + 1) / total) * 100)); continue; }
      try {
        const url = await new Promise<string>((res, rej) => {
          const reader = new FileReader();
          reader.onload = (e) => res(e.target?.result as string);
          reader.onerror = rej;
          reader.readAsDataURL(file);
        });
        const canvas = await buildCanvas(outputFormat, url);
        const dataURL = canvas.toDataURL(outputFormat, quality / 100);
        const a = document.createElement('a');
        a.download = `batch-${i + 1}.${ext}`;
        a.href = dataURL;
        a.click();
        await new Promise(r => setTimeout(r, 400));
      } catch { /* skip */ }
      setBatchProgress(Math.round(((i + 1) / total) * 100));
    }
    setBatchProcessing(false);
    present({ message: `批量处理完成，共 ${total} 张`, duration: 2000, color: 'success', position: 'top' });
  };

  const getRelativePos = (clientX: number, clientY: number) => {
    if (!previewContainerRef.current) return { x: 0, y: 0 };
    const rect = previewContainerRef.current.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleCropMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cropMode) return;
    e.preventDefault();
    const pos = getRelativePos(e.clientX, e.clientY);
    setDragStart(pos);
    setCropRect({ x: pos.x, y: pos.y, w: 0, h: 0 });
    setIsDraggingCrop(true);
  };

  const handleCropMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingCrop) return;
    const pos = getRelativePos(e.clientX, e.clientY);
    const x = Math.min(pos.x, dragStart.x);
    const y = Math.min(pos.y, dragStart.y);
    const w = Math.abs(pos.x - dragStart.x);
    const h = Math.abs(pos.y - dragStart.y);
    setCropRect({ x, y, w, h });
  };

  const handleCropMouseUp = () => {
    setIsDraggingCrop(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!cropMode) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = getRelativePos(touch.clientX, touch.clientY);
    setDragStart(pos);
    setCropRect({ x: pos.x, y: pos.y, w: 0, h: 0 });
    setIsDraggingCrop(true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDraggingCrop) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = getRelativePos(touch.clientX, touch.clientY);
    const x = Math.min(pos.x, dragStart.x);
    const y = Math.min(pos.y, dragStart.y);
    const w = Math.abs(pos.x - dragStart.x);
    const h = Math.abs(pos.y - dragStart.y);
    setCropRect({ x, y, w, h });
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const wasDragging = isDraggingCrop;
    setIsDraggingCrop(false);
    if (healMode && !cropMode && !wasDragging && e.changedTouches[0]) {
      handleHealClick(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
  };

  const applyCrop = async () => {
    if (!imgRef.current || !previewContainerRef.current || cropRect.w < 5 || cropRect.h < 5) return;
    const img = imgRef.current;
    const containerRect = previewContainerRef.current.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();
    const offsetX = imgRect.left - containerRect.left;
    const offsetY = imgRect.top - containerRect.top;

    const builtCanvas = await buildCanvas('image/png');
    const scaleX = builtCanvas.width / imgRect.width;
    const scaleY = builtCanvas.height / imgRect.height;
    const relX = cropRect.x - offsetX;
    const relY = cropRect.y - offsetY;

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = Math.max(1, Math.round(cropRect.w * scaleX));
    cropCanvas.height = Math.max(1, Math.round(cropRect.h * scaleY));
    const ctx = cropCanvas.getContext('2d')!;
    ctx.drawImage(
      builtCanvas,
      Math.round(relX * scaleX), Math.round(relY * scaleY),
      cropCanvas.width, cropCanvas.height,
      0, 0, cropCanvas.width, cropCanvas.height
    );
    setImageURL(cropCanvas.toDataURL('image/png'));
    resetAll();
  };

  const cancelCrop = () => {
    setCropMode(false);
    setCropRect({ x: 0, y: 0, w: 0, h: 0 });
    setIsDraggingCrop(false);
  };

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
        onChange={(e) => e.target.files && handleBatchProcess(e.target.files)}
      />

      {!imageURL ? (
        <div
          className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <IonIcon icon={cloudUploadOutline} className="upload-icon" />
          <p className="upload-title">点击或拖拽图片到此处</p>
          <p className="upload-hint">支持 JPG、PNG、WebP、GIF 等格式</p>
        </div>
      ) : (
        <div className="editor-layout">
          <div className="editor-body">
            <div
              className={`preview-area ${cropMode ? 'crop-cursor' : healMode ? 'heal-cursor' : ''}`}
              onClick={(e) => { if (healMode && !cropMode) handleHealClick(e.clientX, e.clientY); }}
              ref={previewContainerRef}
              onMouseDown={handleCropMouseDown}
              onMouseMove={handleCropMouseMove}
              onMouseUp={handleCropMouseUp}
              onMouseLeave={handleCropMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <img
                ref={imgRef}
                src={imageURL}
                className="preview-image"
                style={{ filter: cssFilter, transform: cssTransform }}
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
            </div>

            <div className="tool-panel">
              <div className="panel-tabs">
                <IonSegment
                  value={activeTab}
                  onIonChange={(e) => setActiveTab(e.detail.value as TabType)}
                  scrollable
                >
                  <IonSegmentButton value="adjust"><IonLabel>调整</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="transform"><IonLabel>变换</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="filter"><IonLabel>滤镜</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="beauty"><IonLabel>美颜</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="compress"><IonLabel>导出</IonLabel></IonSegmentButton>
                </IonSegment>
              </div>

              {activeTab === 'adjust' && (
                <div className="tool-section">
                  <div className="slider-row">
                    <span className="slider-label">亮度</span>
                    <IonRange
                      min={0} max={200} value={adjustments.brightness}
                      onIonInput={(e) => setAdjustments(a => ({ ...a, brightness: e.detail.value as number }))}
                    />
                    <span className="slider-value">{adjustments.brightness}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">对比度</span>
                    <IonRange
                      min={0} max={200} value={adjustments.contrast}
                      onIonInput={(e) => setAdjustments(a => ({ ...a, contrast: e.detail.value as number }))}
                    />
                    <span className="slider-value">{adjustments.contrast}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">饱和度</span>
                    <IonRange
                      min={0} max={300} value={adjustments.saturation}
                      onIonInput={(e) => setAdjustments(a => ({ ...a, saturation: e.detail.value as number }))}
                    />
                    <span className="slider-value">{adjustments.saturation}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">色相</span>
                    <IonRange
                      min={-180} max={180} value={adjustments.hue}
                      onIonInput={(e) => setAdjustments(a => ({ ...a, hue: e.detail.value as number }))}
                    />
                    <span className="slider-value">{adjustments.hue}°</span>
                  </div>
                  <IonButton fill="outline" size="small" onClick={() => setAdjustments({ brightness: 100, contrast: 100, saturation: 100, hue: 0 })}>
                    <IonIcon icon={refreshOutline} slot="start" />
                    重置调整
                  </IonButton>

                  <div className="crop-inline">
                    {!cropMode ? (
                      <IonButton
                        fill="outline"
                        size="small"
                        onClick={() => { setCropMode(true); setCropRect({ x: 0, y: 0, w: 0, h: 0 }); }}
                      >
                        <IonIcon icon={contractOutline} slot="start" />
                        裁剪
                      </IonButton>
                    ) : (
                      <>
                        <span className="crop-inline-hint">
                          {cropRect.w > 2 && cropRect.h > 2
                            ? `${Math.round(cropRect.w)} × ${Math.round(cropRect.h)}`
                            : '拖拽选区'}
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
                  <div className="slider-row">
                    <span className="slider-label">旋转</span>
                    <IonRange
                      min={-180} max={180} value={rotation}
                      onIonInput={(e) => setRotation(e.detail.value as number)}
                    />
                    <span className="slider-value">{rotation}°</span>
                  </div>
                  <div className="transform-buttons">
                    <IonButton fill="outline" size="small" onClick={() => setRotation(r => r - 90)}>↺ 左转90°</IonButton>
                    <IonButton fill="outline" size="small" onClick={() => setRotation(r => r + 90)}>↻ 右转90°</IonButton>
                    <IonButton fill={flipH ? 'solid' : 'outline'} size="small" onClick={() => setFlipH(v => !v)}>↔ 水平翻转</IonButton>
                    <IonButton fill={flipV ? 'solid' : 'outline'} size="small" onClick={() => setFlipV(v => !v)}>↕ 垂直翻转</IonButton>
                    <IonButton fill="outline" size="small" color="medium" onClick={() => { setRotation(0); setFlipH(false); setFlipV(false); }}>
                      <IonIcon icon={refreshOutline} slot="start" />
                      重置
                    </IonButton>
                  </div>
                </div>
              )}

              {activeTab === 'filter' && (
                <div className="tool-section">
                  <div className="filter-grid">
                    {FILTER_PRESETS.map(f => (
                      <div
                        key={f.key}
                        className={`filter-item ${filterPreset === f.key ? 'active' : ''}`}
                        onClick={() => setFilterPreset(f.key)}
                      >
                        <div className="filter-thumb-wrap">
                          <img
                            src={imageURL}
                            className="filter-thumb"
                            style={{ filter: f.style || undefined }}
                            alt={f.label}
                          />
                        </div>
                        <span>{f.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'beauty' && (
                <div className="tool-section">
                  <div className="slider-row">
                    <span className="slider-label">锐化</span>
                    <IonRange min={0} max={100} value={sharpness}
                      onIonInput={(e) => setSharpness(e.detail.value as number)} />
                    <span className="slider-value">{sharpness}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">磨皮</span>
                    <IonRange min={0} max={10} value={smoothing}
                      onIonInput={(e) => setSmoothing(e.detail.value as number)} />
                    <span className="slider-value">{smoothing}</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">美白</span>
                    <IonRange min={0} max={100} value={whitening}
                      onIonInput={(e) => setWhitening(e.detail.value as number)} />
                    <span className="slider-value">{whitening}</span>
                  </div>
                  <div className="beauty-divider"><span>AI 增强</span></div>
                  <IonButton expand="block" onClick={handleAutoEnhance} disabled={isProcessing}>
                    <IonIcon icon={flashOutline} slot="start" />
                    AI 自动增强
                  </IonButton>
                  <div className="beauty-divider"><span>去痘</span></div>
                  <div className="slider-row">
                    <span className="slider-label">笔刷</span>
                    <IonRange min={5} max={60} value={healRadius}
                      onIonInput={(e) => setHealRadius(e.detail.value as number)} />
                    <span className="slider-value">{healRadius}px</span>
                  </div>
                  <IonButton
                    expand="block"
                    fill={healMode ? 'solid' : 'outline'}
                    color={healMode ? 'warning' : 'primary'}
                    onClick={() => setHealMode(v => !v)}
                  >
                    <IonIcon icon={brushOutline} slot="start" />
                    {healMode ? '点击预览区去痘中...' : '开启去痘笔刷'}
                  </IonButton>
                  <IonButton fill="outline" size="small" color="medium" style={{ marginTop: 8 }}
                    onClick={() => { setSharpness(0); setSmoothing(0); setWhitening(0); setHealMode(false); }}>
                    <IonIcon icon={refreshOutline} slot="start" />
                    重置美颜
                  </IonButton>
                </div>
              )}

              {activeTab === 'compress' && (
                <div className="tool-section">
                  <div className="slider-row">
                    <span className="slider-label">质量</span>
                    <IonRange
                      min={10} max={100} value={quality}
                      onIonInput={(e) => setQuality(e.detail.value as number)}
                    />
                    <span className="slider-value">{quality}%</span>
                  </div>
                  <div className="slider-row">
                    <span className="slider-label">最大尺寸</span>
                    <IonRange
                      min={256} max={4096} step={64} value={maxDimension}
                      onIonInput={(e) => setMaxDimension(e.detail.value as number)}
                    />
                    <span className="slider-value">{maxDimension}px</span>
                  </div>
                  <div className="format-select">
                    <span className="format-label">输出格式：</span>
                    <div className="format-buttons">
                      {(['image/jpeg', 'image/png', 'image/webp'] as OutputFormat[]).map(f => (
                        <IonButton
                          key={f}
                          size="small"
                          fill={outputFormat === f ? 'solid' : 'outline'}
                          onClick={() => setOutputFormat(f)}
                        >
                          {f.split('/')[1].toUpperCase()}
                        </IonButton>
                      ))}
                    </div>
                  </div>
                  {outputFormat === 'image/png' && (
                    <p className="format-hint">PNG 为无损格式，质量设置影响较小</p>
                  )}
                  {compressInfo && <p className="compress-result">{compressInfo}</p>}
                  <IonButton expand="block" onClick={handleCompress} disabled={isProcessing}>
                    {isProcessing ? <IonSpinner name="crescent" /> : <><IonIcon icon={contractOutline} slot="start" />压缩图片</>}
                  </IonButton>

                  <div className="export-divider">
                    <span>导出</span>
                  </div>
                  <IonButton expand="block" onClick={handleDownload} disabled={isProcessing}>
                    <IonIcon icon={downloadOutline} slot="start" />
                    下载图片
                  </IonButton>
                  <IonButton expand="block" fill="outline" onClick={handleCopyBase64} disabled={isProcessing}>
                    <IonIcon icon={copyOutline} slot="start" />
                    复制 Base64
                  </IonButton>

                  <div className="export-divider">
                    <span>AI 批量处理</span>
                  </div>
                  {batchProcessing && (
                    <div className="batch-progress-bar">
                      <div className="batch-progress-fill" style={{ width: `${batchProgress}%` }} />
                      <span>{batchProgress}%</span>
                    </div>
                  )}
                  <IonButton
                    expand="block"
                    fill="outline"
                    onClick={() => batchFileInputRef.current?.click()}
                    disabled={isProcessing || batchProcessing}
                  >
                    <IonIcon icon={imagesOutline} slot="start" />
                    批量处理下载
                  </IonButton>
                </div>
              )}

              <div className="panel-footer">
                <IonButton fill="clear" size="small" color="medium" onClick={() => fileInputRef.current?.click()}>
                  重新上传
                </IonButton>
                <IonButton fill="clear" size="small" color="medium" onClick={resetAll}>
                  重置全部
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
