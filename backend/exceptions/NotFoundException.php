<?php
declare(strict_types=1);
namespace App\Exceptions;

class NotFoundException extends \RuntimeException
{
    public function __construct(string $message = 'العنصر المطلوب غير موجود')
    {
        parent::__construct($message);
    }
}
