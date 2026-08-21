import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X, Check, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { clsx } from 'clsx';

export interface ImageUploadInputProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  aspectRatio?: 'square' | 'video' | 'banner' | 'auto';
  className?: string;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  value,
  onChange,
  label,
  description,
  aspectRatio = 'auto',
  className,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP, SVG)');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onChange(result);
      setIsUploading(false);
    };
    reader.onerror = () => {
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const aspectClass = {
    square: 'aspect-square max-h-52',
    video: 'aspect-video max-h-56',
    banner: 'aspect-[21/9] max-h-48',
    auto: 'min-h-[140px] max-h-60',
  }[aspectRatio];

  return (
    <div className={clsx('space-y-1.5 dir-rtl text-right font-cairo', className)}>
      {label && <label className="block text-xs font-bold text-slate-300">{label}</label>}
      {description && <p className="text-[11px] text-slate-400">{description}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {value ? (
        /* Image Preview Box */
        <div className={clsx("relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center group", aspectClass)}>
          <img src={value} alt="معاينة الصورة" className="w-full h-full object-contain p-1 rounded-xl" />
          <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => fileInputRef.current?.click()}
            >
              تغيير الصورة
            </Button>
            <Button
              type="button"
              variant="danger"
              size="xs"
              leftIcon={<X className="w-3.5 h-3.5" />}
              onClick={handleRemove}
            >
              حذف
            </Button>
          </div>
        </div>
      ) : (
        /* Dropzone Upload Area */
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={clsx(
            "border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none",
            isDragging 
              ? "border-brand-500 bg-brand-500/10 scale-[0.99]" 
              : "border-slate-800 hover:border-brand-500/60 bg-slate-950 hover:bg-slate-900/50",
            aspectClass
          )}
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-brand-400 mb-2.5 shadow-md">
            <UploadCloud className="w-6 h-6 animate-pulse" />
          </div>
          <p className="text-xs font-bold text-slate-200">
            انقر لاختيار صورة من جهازك أو اسحبها هنا
          </p>
          <span className="text-[10px] text-slate-400 mt-1 font-mono">
            يدعم PNG, JPG, WEBP, SVG حتى 10MB
          </span>
        </div>
      )}
    </div>
  );
};
