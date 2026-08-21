<?php
declare(strict_types=1);

namespace App\Services;

use App\Config\Database;

interface WhatsAppProviderInterface
{
    public function sendMessage(string $recipientPhone, string $message, array $metadata = []): bool;
}

class TestWhatsAppProvider implements WhatsAppProviderInterface
{
    public function sendMessage(string $recipientPhone, string $message, array $metadata = []): bool
    {
        $logFile = BACKEND_ROOT . '/logs/whatsapp.log';
        $entry = sprintf(
            "[%s] [TEST_WHATSAPP] To: %s | Message: %s | Meta: %s\n",
            date('Y-m-d H:i:s'),
            $recipientPhone,
            $message,
            json_encode($metadata, JSON_UNESCAPED_UNICODE)
        );
        @file_put_contents($logFile, $entry, FILE_APPEND | LOCK_EX);
        return true;
    }
}

class WhatsAppBusinessProvider implements WhatsAppProviderInterface
{
    private string $apiUrl;
    private string $token;
    private string $phoneId;

    public function __construct()
    {
        $this->apiUrl  = $_ENV['WHATSAPP_API_URL'] ?? 'https://graph.facebook.com/v20.0';
        $this->token   = $_ENV['WHATSAPP_ACCESS_TOKEN'] ?? '';
        $this->phoneId = $_ENV['WHATSAPP_PHONE_NUMBER_ID'] ?? '';
    }

    public function sendMessage(string $recipientPhone, string $message, array $metadata = []): bool
    {
        if (empty($this->token) || empty($this->phoneId)) {
            return (new TestWhatsAppProvider())->sendMessage($recipientPhone, $message, $metadata);
        }

        $endpoint = "{$this->apiUrl}/{$this->phoneId}/messages";
        $payload = [
            'messaging_product' => 'whatsapp',
            'to' => preg_replace('/[^0-9]/', '', $recipientPhone),
            'type' => 'text',
            'text' => ['body' => $message],
        ];

        $ch = curl_init($endpoint);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($payload),
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $this->token,
                'Content-Type: application/json',
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        return $httpCode >= 200 && $httpCode < 300;
    }
}

class WhatsAppService
{
    private WhatsAppProviderInterface $provider;
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
        $providerType = $_ENV['WHATSAPP_PROVIDER'] ?? 'test';
        $this->provider = ($providerType === 'meta')
            ? new WhatsAppBusinessProvider()
            : new TestWhatsAppProvider();
    }

    public function sendOrderConfirmation(int $orderId): bool
    {
        $stmt = $this->db->prepare('SELECT * FROM orders WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        if (!$order || empty($order['customer_phone'])) return false;

        $msg = "مرحباً {$order['customer_name']}،\n";
        $msg .= "تم استلام وتأكيد طلبك رقم #{$order['order_number']} بنجاح.\n";
        $msg .= "المبلغ الإجمالي: " . number_format((float)$order['total'], 2) . " ريال سعودي.\n";
        if (!empty($order['tracking_number'])) {
            $msg .= "رقم التتبع الطبي: {$order['tracking_number']}\n";
        }
        $msg .= "شكراً لاختيارك منصة إقرأ للمستلزمات الطبية.";

        return $this->provider->sendMessage($order['customer_phone'], $msg, ['order_id' => $orderId]);
    }

    public function sendOrderStatusUpdate(int $orderId, string $newStatus): bool
    {
        $stmt = $this->db->prepare('SELECT * FROM orders WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        if (!$order || empty($order['customer_phone'])) return false;

        $statusLabels = [
            'confirmed' => 'مؤكد وجاري التجهيز',
            'processing' => 'قيد المعالجة والتعقيم',
            'shipped' => 'تم شحنه في طريقه إليك',
            'delivered' => 'تم التسليم بنجاح',
            'cancelled' => 'تم إلغاؤه',
        ];

        $statusText = $statusLabels[$newStatus] ?? $newStatus;
        $msg = "عزيزي العميل،\nتم تحديث حالة طلبك #{$order['order_number']} إلى: {$statusText}.\nمنصة إقرأ الطبية.";

        return $this->provider->sendMessage($order['customer_phone'], $msg, ['order_id' => $orderId, 'status' => $newStatus]);
    }
}
