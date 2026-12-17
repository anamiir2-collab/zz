#!/usr/bin/env bash
# تشغيل المشروع محليًا للمعاينة — ثم افتح المتصفح على العنوان المطبوع
set -e
cd "$(dirname "$0")"
PORT="${1:-8080}"
echo "رحلة بطولات نادي الزمالك عبر التاريخ | ZAMALEK HISTORY"
echo "يعمل الآن على:  http://localhost:${PORT}"
echo "لإيقاف الخادم: Ctrl+C"
python3 -m http.server "${PORT}"
