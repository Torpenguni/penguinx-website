"""ย่อรูปที่หน้าเว็บใช้จริงให้เบาลง ชื่อไฟล์และนามสกุลเดิม หน้าเว็บไม่ต้องแก้
- ด้านยาวสุดไม่เกิน MAX px (จอใหญ่สุดที่เว็บแสดงก็ไม่ถึงนี้)
- JPEG คุณภาพ 82 แบบ progressive ตัด EXIF ทิ้ง (หมุนรูปตาม EXIF ให้ก่อน รูปจะไม่ตะแคง)
- PNG ย่อขนาดอย่างเดียว ไม่ลดสี โลโก้กับรูปโปร่งใสจะไม่เพี้ยน
- ถ้าผลลัพธ์ไม่เล็กลงอย่างน้อย 10% เก็บไฟล์เดิมไว้
ใช้: python3 optimize-images.py ไฟล์1 ไฟล์2 ...   (ไม่ใส่ = ทุกรูปในเว็บที่ใหญ่กว่า 300 KB)"""
import os, sys, io
from PIL import Image, ImageOps
MAX = 2000
MIN_BYTES = 300 * 1024
def walk():
    for root, ds, fs in os.walk('.'):
        ds[:] = [d for d in ds if not d.startswith(('.', '_'))]
        for f in fs:
            if f.lower().endswith(('.jpg', '.jpeg', '.png')):
                p = os.path.join(root, f)
                if os.path.getsize(p) > MIN_BYTES: yield p
def run(p):
    before = os.path.getsize(p)
    im = Image.open(p); fmt = im.format
    im = ImageOps.exif_transpose(im)
    if max(im.size) > MAX: im.thumbnail((MAX, MAX), Image.LANCZOS)
    buf = io.BytesIO()
    if fmt in ('JPEG', 'MPO'):
        im.convert('RGB').save(buf, 'JPEG', quality=82, optimize=True, progressive=True)
    elif fmt == 'PNG':
        im.save(buf, 'PNG', optimize=True)
    else:
        return before, before
    after = buf.tell()
    if after < before * 0.9:
        open(p, 'wb').write(buf.getvalue()); return before, after
    return before, before
if __name__ == '__main__':
    files = sys.argv[1:] or list(walk())
    tb = ta = 0
    for p in files:
        b, a = run(p); tb += b; ta += a
        if a < b: print(f'{b/1048576:6.2f} → {a/1048576:5.2f} MB  {p}')
    print(f'รวม {tb/1048576:.1f} MB → {ta/1048576:.1f} MB')
