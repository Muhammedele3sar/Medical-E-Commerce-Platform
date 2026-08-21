<?php
declare(strict_types=1);
namespace App\Exceptions;

class ValidationException extends \RuntimeException
{
    public function __construct(private array $errors, string $message = 'فشل التحقق من البيانات المدخلة')
    {
        parent::__construct($message);
    }
    public function getErrors(): array { return $this->errors; }
}
