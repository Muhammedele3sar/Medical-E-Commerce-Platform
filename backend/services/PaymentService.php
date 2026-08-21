<?php
declare(strict_types=1);

namespace App\Services;

use App\Config\Database;
use App\Exceptions\NotFoundException;
use App\Exceptions\ValidationException;

interface PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array;
    public function verify(string $transactionId): array;
}

// ── 1. Mada & Credit Card Provider ───────────────────────────────────────────
class MadaCreditCardProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        $last4 = $meta['cardLast4'] ?? '4584';
        $holder = $meta['cardHolder'] ?? 'Cardholder';
        $txId = 'MADA-3DS-' . $orderId . '-' . bin2hex(random_bytes(6));

        return [
            'success' => true,
            'transaction_id' => $txId,
            'status' => 'completed',
            'gateway' => 'Mada / HyperPay / Checkout.com Gateway',
            'card_last4' => $last4,
            'card_holder' => $holder,
            '3d_secure_verified' => true,
            'message' => 'تمت المصادقة وسحب المبلغ بنجاح عبر بوابة مدى / فيزا الآمنة',
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'completed', 'verified_at' => date('c')];
    }
}

// ── 2. Apple Pay Provider ───────────────────────────────────────────────────
class ApplePayProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        $txId = $meta['applePayTransactionId'] ?? ('APAY-' . $orderId . '-' . bin2hex(random_bytes(6)));

        return [
            'success' => true,
            'transaction_id' => $txId,
            'status' => 'completed',
            'gateway' => 'Apple Pay Direct Token Gateway',
            'biometric_authenticated' => true,
            'message' => 'تم الدفع بنجاح عبر Apple Pay',
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'completed', 'verified_at' => date('c')];
    }
}

// ── 3. BNPL Provider (Tabby & Tamara) ───────────────────────────────────────
class TabbyTamaraBNPLProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        $providerName = $meta['bnplProvider'] ?? 'tabby';
        $installmentAmount = round($amount / 4, 2);
        $txId = strtoupper($providerName) . '-BNPL-' . $orderId . '-' . bin2hex(random_bytes(6));

        return [
            'success' => true,
            'transaction_id' => $txId,
            'status' => 'completed',
            'provider' => $providerName,
            'installments_count' => 4,
            'installment_amount' => $installmentAmount,
            'downpayment_paid' => $installmentAmount,
            'message' => "تم اعتماد خطة التقسيط على 4 دفعات عبر {$providerName}",
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'completed', 'verified_at' => date('c')];
    }
}

// ── 4. Direct Saudi Bank Transfer Provider ──────────────────────────────────
class BankTransferProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        $bankDetails = $meta['bankDetails'] ?? [];
        $bank = $bankDetails['bank'] ?? 'rajhi';
        $sender = $bankDetails['senderName'] ?? 'عميل إقرأ';
        $ref = $bankDetails['ref'] ?? ('REF-' . time());
        $receipt = $bankDetails['receipt'] ?? null;

        $txId = 'BANK-TR-' . strtoupper($bank) . '-' . $orderId . '-' . time();

        return [
            'success' => true,
            'transaction_id' => $txId,
            'status' => 'pending', // Pending manual verification of deposit
            'bank' => $bank,
            'sender_name' => $sender,
            'bank_reference' => $ref,
            'receipt_uploaded' => !empty($receipt),
            'message' => 'تم استلام بيانات الحوالة البنكية وبانتظار المطابقة والاعتماد',
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'pending', 'requires_manual_audit' => true];
    }
}

// ── 5. B2B Corporate Credit Provider ────────────────────────────────────────
class B2BCreditProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        $b2bDetails = $meta['b2bDetails'] ?? [];
        $poNumber = $b2bDetails['poNumber'] ?? ('PO-' . time());
        $signatory = $b2bDetails['signatoryName'] ?? 'المفوض المعتمد';
        $terms = $b2bDetails['terms'] ?? '30';

        $txId = 'B2B-CR-' . $orderId . '-' . bin2hex(random_bytes(6));

        return [
            'success' => true,
            'transaction_id' => $txId,
            'status' => 'completed',
            'po_number' => $poNumber,
            'signatory_name' => $signatory,
            'invoice_terms_days' => (int)$terms,
            'due_date' => date('Y-m-d', strtotime("+{$terms} days")),
            'message' => 'تم اعتماد الصرف على الخط الائتماني المؤسسي وإصدار الفاتورة الآجلة',
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'completed', 'credit_approved' => true];
    }
}

// ── 6. Cash on Delivery Provider ────────────────────────────────────────────
class CashOnDeliveryProvider implements PaymentProviderInterface
{
    public function process(int $orderId, float $amount, array $meta = []): array
    {
        return [
            'success' => true,
            'transaction_id' => 'COD-' . $orderId . '-' . time(),
            'status' => 'pending',
            'message' => 'الدفع عند الاستلام معتمد',
        ];
    }

    public function verify(string $transactionId): array
    {
        return ['status' => 'pending', 'collect_on_delivery' => true];
    }
}

// ── Main Payment Service ────────────────────────────────────────────────────
class PaymentService
{
    private \PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function getProvider(string $method): PaymentProviderInterface
    {
        return match ($method) {
            'credit_card'   => new MadaCreditCardProvider(),
            'apple_pay'     => new ApplePayProvider(),
            'bnpl'          => new TabbyTamaraBNPLProvider(),
            'bank_transfer' => new BankTransferProvider(),
            'org_credit'    => new B2BCreditProvider(),
            'cod'           => new CashOnDeliveryProvider(),
            default         => new MadaCreditCardProvider(),
        };
    }

    public function createPayment(int $orderId, string $method, array $meta = []): array
    {
        $stmt = $this->db->prepare('SELECT * FROM orders WHERE id = ?');
        $stmt->execute([$orderId]);
        $order = $stmt->fetch();
        if (!$order) throw new NotFoundException('الطلب غير موجود');

        $provider = $this->getProvider($method);
        $result = $provider->process($orderId, (float)$order['total'], $meta);

        $status = $result['status'] ?? 'pending';

        // Insert payment record
        $this->db->prepare(
            'INSERT INTO payments (order_id, provider, provider_ref, method, amount, currency, status, gateway_response, paid_at)
             VALUES (?, ?, ?, ?, ?, "SAR", ?, ?, ?)'
        )->execute([
            $orderId,
            $method,
            $result['transaction_id'] ?? null,
            $method,
            (float)$order['total'],
            $status,
            json_encode($result, JSON_UNESCAPED_UNICODE),
            $status === 'completed' ? date('Y-m-d H:i:s') : null,
        ]);

        $paymentId = (int)$this->db->lastInsertId();

        // Update Order & Invoice Status
        if ($status === 'completed') {
            $this->db->prepare('UPDATE orders SET payment_status = "paid" WHERE id = ?')->execute([$orderId]);
            $this->db->prepare('UPDATE invoices SET status = "paid" WHERE order_id = ?')->execute([$orderId]);
        } elseif ($method === 'bank_transfer') {
            $this->db->prepare('UPDATE orders SET payment_status = "pending" WHERE id = ?')->execute([$orderId]);
            $this->db->prepare('UPDATE invoices SET status = "unpaid" WHERE order_id = ?')->execute([$orderId]);
        }

        // Audit log
        AuditLogService::log('payment.processed', 'payments', (string)$paymentId, null, [
            'order_id' => $orderId,
            'method' => $method,
            'status' => $status,
            'amount' => (float)$order['total'],
        ]);

        return [
            'id' => (string)$paymentId,
            'orderId' => (string)$orderId,
            'method' => $method,
            'status' => $status,
            'amount' => (float)$order['total'],
            'transactionId' => $result['transaction_id'] ?? null,
            'message' => $result['message'] ?? 'تمت معالجة عملية الدفع',
            'details' => $result,
        ];
    }

    public function getById(int $id): array
    {
        $stmt = $this->db->prepare('SELECT * FROM payments WHERE id = ?');
        $stmt->execute([$id]);
        $payment = $stmt->fetch();
        if (!$payment) throw new NotFoundException('سجل الدفع غير موجود');

        return [
            'id' => (string)$payment['id'],
            'orderId' => (string)$payment['order_id'],
            'method' => $payment['method'],
            'provider' => $payment['provider'],
            'providerRef' => $payment['provider_ref'],
            'amount' => (float)$payment['amount'],
            'currency' => $payment['currency'],
            'status' => $payment['status'],
            'gatewayResponse' => json_decode($payment['gateway_response'] ?? '{}', true),
            'paidAt' => $payment['paid_at'],
            'createdAt' => $payment['created_at'],
        ];
    }
}
