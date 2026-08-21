<?php
/**
 * IQRAA — Secure File Upload Helper
 * Validates MIME type, extension, size. Generates safe UUID filenames.
 */

declare(strict_types=1);

if (!function_exists('handleProductImageUpload')) {
    /**
     * Handle a product image upload.
     *
     * @param array  $file       $_FILES['field'] entry
     * @param string $subdir     Subdirectory under storage/images/
     * @return array{url: string, path: string}
     * @throws \RuntimeException on invalid file
     */
    function handleProductImageUpload(array $file, string $subdir = 'products'): array
    {
        $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        $allowedExts  = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        $maxBytes     = (int)($_ENV['MAX_UPLOAD_SIZE_MB'] ?? 5) * 1024 * 1024;

        if (!isset($file['tmp_name']) || $file['error'] !== UPLOAD_ERR_OK) {
            throw new \RuntimeException('فشل رفع الملف: ' . uploadErrorMessage($file['error'] ?? -1));
        }

        if ($file['size'] > $maxBytes) {
            throw new \RuntimeException('حجم الملف أكبر من الحد المسموح به (' . ($_ENV['MAX_UPLOAD_SIZE_MB'] ?? 5) . ' ميجابايت)');
        }

        // Validate MIME type via finfo (not trusting client-provided type)
        $finfo    = new \finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        if (!in_array($mimeType, $allowedMimes, true)) {
            throw new \RuntimeException('نوع الملف غير مسموح به. يُسمح فقط: JPEG, PNG, WebP, GIF');
        }

        // Validate extension
        $originalName = basename($file['name']);
        $ext          = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowedExts, true)) {
            throw new \RuntimeException('امتداد الملف غير مسموح به.');
        }

        // Generate safe filename
        $safeFilename = generateUuid() . '.' . $ext;
        $storageDir   = BACKEND_ROOT . '/storage/images/' . $subdir;
        $fullPath     = $storageDir . '/' . $safeFilename;

        if (!is_dir($storageDir)) {
            mkdir($storageDir, 0755, true);
        }

        if (!move_uploaded_file($file['tmp_name'], $fullPath)) {
            throw new \RuntimeException('فشل حفظ الملف على الخادم.');
        }

        $storageUrl = rtrim($_ENV['STORAGE_URL'] ?? 'http://localhost:8000/storage', '/');
        $url        = "{$storageUrl}/images/{$subdir}/{$safeFilename}";

        return [
            'url'  => $url,
            'path' => $fullPath,
        ];
    }
}

if (!function_exists('uploadErrorMessage')) {
    function uploadErrorMessage(int $code): string
    {
        return match ($code) {
            UPLOAD_ERR_INI_SIZE   => 'الملف أكبر من upload_max_filesize',
            UPLOAD_ERR_FORM_SIZE  => 'الملف أكبر من MAX_FILE_SIZE في النموذج',
            UPLOAD_ERR_PARTIAL    => 'تم رفع الملف جزئياً فقط',
            UPLOAD_ERR_NO_FILE    => 'لم يتم اختيار أي ملف',
            UPLOAD_ERR_NO_TMP_DIR => 'مجلد temp غير موجود',
            UPLOAD_ERR_CANT_WRITE => 'فشل الكتابة إلى القرص',
            UPLOAD_ERR_EXTENSION  => 'امتداد PHP منع الرفع',
            default               => 'خطأ غير معروف (كود: ' . $code . ')',
        };
    }
}
