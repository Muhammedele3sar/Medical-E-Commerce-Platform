<?php
declare(strict_types=1);
namespace App\Exceptions;

class ForbiddenException extends \RuntimeException
{
    public function __construct(string $message = 'ليس لديك صلاحية لتنفيذ هذا الإجراء')
    {
        parent::__construct($message);
    }
}
