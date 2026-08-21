<?php
/**
 * IQRAA — Auth Validator
 */

declare(strict_types=1);

namespace App\Validators;

use App\Exceptions\ValidationException;

class AuthValidator
{
    public static function validateRegister(array $data): void
    {
        $errors = [];

        if (empty($data['name']) || mb_strlen(trim($data['name'])) < 3) {
            $errors['name'] = ['الاسم الكامل مطلوب (3 أحرف على الأقل)'];
        }

        if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = ['يرجى إدخال بريد إلكتروني صحيح'];
        }

        if (empty($data['password']) || mb_strlen($data['password']) < 8) {
            $errors['password'] = ['كلمة المرور يجب أن تكون 8 أحرف على الأقل'];
        }

        if (!empty($data['phone']) && !preg_match('/^\+?[0-9]{9,15}$/', trim($data['phone']))) {
            $errors['phone'] = ['رقم الهاتف غير صحيح'];
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }
    }

    public static function validateLogin(array $data): void
    {
        $errors = [];

        if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = ['البريد الإلكتروني مطلوب وصحيح'];
        }

        if (empty($data['password'])) {
            $errors['password'] = ['كلمة المرور مطلوبة'];
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }
    }

    public static function validateResetPassword(array $data): void
    {
        $errors = [];

        if (empty($data['token'])) {
            $errors['token'] = ['رمز إعادة التعيين مطلوب'];
        }

        if (empty($data['password']) || mb_strlen($data['password']) < 8) {
            $errors['password'] = ['كلمة المرور يجب أن تكون 8 أحرف على الأقل'];
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }
    }

    public static function validateChangePassword(array $data): void
    {
        $errors = [];

        if (empty($data['current_password'])) {
            $errors['current_password'] = ['كلمة المرور الحالية مطلوبة'];
        }

        if (empty($data['new_password']) || mb_strlen($data['new_password']) < 8) {
            $errors['new_password'] = ['كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل'];
        }

        if (!empty($errors)) {
            throw new ValidationException($errors);
        }
    }
}
