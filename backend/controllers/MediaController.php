<?php
/**
 * IQRAA — Media Controller
 * Manages media assets, banners, product images, and file uploads.
 */

declare(strict_types=1);

namespace App\Controllers;

use App\Config\Database;
use App\Services\AuditLogService;

class MediaController
{
    /**
     * GET /api/v1/admin/media
     */
    public function index(): void
    {
        $uploadDir = BACKEND_ROOT . '/public/uploads';
        $media = [];

        if (is_dir($uploadDir)) {
            $files = scandir($uploadDir);
            foreach ($files as $file) {
                if ($file === '.' || $file === '..') continue;
                $filePath = $uploadDir . '/' . $file;
                if (is_file($filePath)) {
                    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
                    $isImg = in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif']);
                    $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost:8000';

                    $media[] = [
                        'id' => md5($file),
                        'filename' => $file,
                        'url' => $baseUrl . '/uploads/' . $file,
                        'size' => filesize($filePath),
                        'is_image' => $isImg,
                        'created_at' => date('Y-m-d H:i:s', filemtime($filePath)),
                    ];
                }
            }
        }

        // Also include mock/seed gallery images for instant rich experience
        $seedMedia = [
            [
                'id' => 'med-1',
                'filename' => 'hospital_ultrasound_scanner.jpg',
                'url' => 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
                'size' => 245000,
                'is_image' => true,
                'created_at' => '2026-08-15 10:00:00',
            ],
            [
                'id' => 'med-2',
                'filename' => 'patient_vital_monitor.jpg',
                'url' => 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
                'size' => 198000,
                'is_image' => true,
                'created_at' => '2026-08-16 11:30:00',
            ],
            [
                'id' => 'med-3',
                'filename' => 'surgical_sterile_instruments.jpg',
                'url' => 'https://images.unsplash.com/photo-1583912267670-6575ad47367e?auto=format&fit=crop&w=800&q=80',
                'size' => 312000,
                'is_image' => true,
                'created_at' => '2026-08-17 09:15:00',
            ],
            [
                'id' => 'med-4',
                'filename' => 'medical_laboratory_analyzer.jpg',
                'url' => 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
                'size' => 280000,
                'is_image' => true,
                'created_at' => '2026-08-18 14:20:00',
            ],
            [
                'id' => 'med-5',
                'filename' => 'protective_masks_gloves.jpg',
                'url' => 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
                'size' => 165000,
                'is_image' => true,
                'created_at' => '2026-08-19 16:45:00',
            ],
        ];

        $allMedia = array_merge($media, $seedMedia);
        successResponse($allMedia, 'مكتبة الوسائط والصور');
    }

    /**
     * POST /api/v1/admin/media/upload
     */
    public function upload(): void
    {
        if (empty($_FILES['file'])) {
            // Also support JSON URL / base64 payload
            $body = getJsonBody();
            if (!empty($body['url'])) {
                $item = [
                    'id' => 'med-' . time(),
                    'filename' => $body['name'] ?? 'external_asset.jpg',
                    'url' => $body['url'],
                    'size' => 150000,
                    'is_image' => true,
                    'created_at' => date('Y-m-d H:i:s'),
                ];
                AuditLogService::log('media.add_url', 'media', $item['id'], null, $item);
                createdResponse($item, 'تمت إضافة رابط الصورة إلى المكتبة');
                return;
            }
            errorResponse('لم يتم تحديد أي ملف للرفع', 400);
        }

        $file = $_FILES['file'];
        if ($file['error'] !== UPLOAD_ERR_OK) {
            errorResponse('خطأ أثناء رفع الملف', 500);
        }

        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'pdf'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

        if (!in_array($ext, $allowedExts)) {
            errorResponse('نوع الملف غير مدعوم', 422);
        }

        $uploadDir = BACKEND_ROOT . '/public/uploads';
        if (!is_dir($uploadDir)) {
            @mkdir($uploadDir, 0755, true);
        }

        $newFilename = 'iqraa_med_' . bin2hex(random_bytes(8)) . '.' . $ext;
        $dest = $uploadDir . '/' . $newFilename;

        if (!move_uploaded_file($file['tmp_name'], $dest)) {
            errorResponse('فشل في نقل الملف المرفوع إلى الخادم', 500);
        }

        $baseUrl = $_ENV['APP_URL'] ?? 'http://localhost:8000';
        $mediaItem = [
            'id' => md5($newFilename),
            'filename' => $newFilename,
            'url' => $baseUrl . '/uploads/' . $newFilename,
            'size' => filesize($dest),
            'is_image' => in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif']),
            'created_at' => date('Y-m-d H:i:s'),
        ];

        AuditLogService::log('media.upload', 'media', $mediaItem['id'], null, $mediaItem);

        createdResponse($mediaItem, 'تم رفع الملف بنجاح');
    }

    /**
     * DELETE /api/v1/admin/media/{filename}
     */
    public function destroy(array $params): void
    {
        $filename = basename($params['filename'] ?? '');
        $uploadDir = BACKEND_ROOT . '/public/uploads';
        $filePath = $uploadDir . '/' . $filename;

        if (file_exists($filePath)) {
            @unlink($filePath);
            AuditLogService::log('media.delete', 'media', $filename);
        }

        successResponse(['filename' => $filename], 'تم حذف الملف بنجاح');
    }
}
