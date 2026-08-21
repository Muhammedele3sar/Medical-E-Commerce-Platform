<?php
declare(strict_types=1);
namespace App\Exceptions;

class ConflictException extends \RuntimeException
{
    public function __construct(string $message = 'تعارض في البيانات')
    {
        parent::__construct($message);
    }
}
