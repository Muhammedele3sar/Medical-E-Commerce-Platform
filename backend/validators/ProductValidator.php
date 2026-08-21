<?php
declare(strict_types=1);

namespace App\Validators;

use App\Exceptions\ValidationException;

class ProductValidator
{
    public static function validateCreate(array $data): void
    {
        $errors = [];
        if (empty($data['name']))        $errors['name']        = ['اسم المنتج مطلوب'];
        if (empty($data['sku']))         $errors['sku']         = ['رمز SKU مطلوب'];
        if (empty($data['category_id'])) $errors['category_id'] = ['التصنيف مطلوب'];
        if (!isset($data['price']) || (float)$data['price'] <= 0)
                                         $errors['price']       = ['السعر يجب أن يكون أكبر من صفر'];
        if (!empty($errors)) throw new ValidationException($errors);
    }
}
