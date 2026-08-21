import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Address } from '../../../types/user';

export const AddressListPage: React.FC = () => {
  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: 'addr-1',
      title: 'العيادة الرئيسية - العليا',
      recipientName: 'د. أحمد محمود السعيد',
      phone: '+966501234567',
      city: 'الرياض',
      area: 'العليا',
      street: 'شارع التخصصي',
      building: 'برج الأطباء - الدور 4',
      isDefault: true,
    },
    {
      id: 'addr-2',
      title: 'مستودع الشحن الطبي - الصحافة',
      recipientName: 'قسم الاستلام والتوريد',
      phone: '+966114567890',
      city: 'الرياض',
      area: 'الصحافة',
      street: 'طريق الملك فهد',
      building: 'المبنى الرئيسي - بوابة 2',
      isDefault: false,
    }
  ]);

  return (
    <div className="space-y-6 dir-rtl text-right">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">دفتر العناوين والتوصيل</h1>
          <p className="text-xs text-slate-500">إدارة مواقع التسليم الخاصة بالمستشفيات والعيادات</p>
        </div>

        <Button variant="medical" size="sm" rightIcon={<Plus className="w-4 h-4" />}>
          إضافة عنوان توصيل جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <Card key={addr.id} className="p-5 bg-white border-slate-200 space-y-3 relative">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-brand-600" />
                {addr.title}
              </h3>
              {addr.isDefault && <Badge variant="success" size="sm">العنوان الافتراضي</Badge>}
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">{addr.recipientName} ({addr.phone})</p>
              <p>{addr.city} - {addr.area}</p>
              <p>{addr.street} - {addr.building}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
