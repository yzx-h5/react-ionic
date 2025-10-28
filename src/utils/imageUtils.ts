export const compressImage = (
  file: File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.8
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = width * ratio;
          height = height * ratio;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('无法获取canvas上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.onerror = () => reject(new Error('图片加载失败'));
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
  });
};

export const extractImageFilesFromEvent = (e: Event): FileList | null => {
  if (e instanceof DragEvent && e.dataTransfer) {
    return e.dataTransfer.files;
  } else if (e instanceof ClipboardEvent && e.clipboardData) {
    return e.clipboardData.files;
  }
  return null;
};

export const hasImageFile = (files: FileList | null): boolean => {
  if (!files || files.length === 0) return false;
  
  for (let i = 0; i < files.length; i++) {
    if (files[i].type.startsWith('image/')) {
      return true;
    }
  }
  return false;
};

export const filterImageFiles = (files: FileList | null): File[] => {
  if (!files || files.length === 0) return [];
  
  const imageFiles: File[] = [];
  for (let i = 0; i < files.length; i++) {
    if (files[i].type.startsWith('image/')) {
      imageFiles.push(files[i]);
    }
  }
  return imageFiles;
};

