<?php
declare(strict_types=1);
namespace App\Exceptions;

class AuthException extends \RuntimeException
{
    public function __construct(string $message = 'غير مصرح لك بالوصول')
    {
        parent::__construct($message);
    }
}
