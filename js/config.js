/* إعدادات التطبيق — عدّل القيم هنا فقط */
window.GL_CONFIG = {
  name: "مغسلة الخط الأخضر لخدمة السيارات",
  short: "مغسلة الخط الأخضر",
  tagline: "لخدمات السيارات",
  location: "محافظة المخواة",
  // رقم المغسلة بالصيغة الدولية بدون + أو أصفار، مثال: 9665XXXXXXXX
  phone: "966558544362",       // للاتصال (0558544362)
  whatsapp: "966558544362",    // لاستقبال الطلبات عبر واتساب
  cardUrl: "https://blackcards.app/ar/c/mohemmd112-428f4270/card-374f9853",
  mapsQuery: "مغسلة الخط الأخضر المخواة",
  display: "0558544362",
  currency: "ريال",
  cats: [
    { id: "wash",   name: "مغسلة السيارات",   icon: "wash",   img: "foam-suv.jpg" },
    { id: "tires",  name: "بنشر متكامل",      icon: "tire",   img: "hall.jpg" },
    { id: "polish", name: "تلميع وتجليد",     icon: "polish", img: "foam-fj.jpg" },
    { id: "acc",    name: "زينة وإكسسوارات",  icon: "wheel",  img: "sign.jpg" }
  ],
  // price: null = يحدد السعر بعد المعاينة. الأسعار الحالية مقترحة من التصميم، عدّلها حسب أسعارك.
  items: [
    { id: "w1", cat: "wash",   name: "غسيل خارجي",         desc: "غسيل الهيكل الخارجي للسيارة",         price: 15 },
    { id: "w2", cat: "wash",   name: "غسيل شامل للسيارة",  desc: "غسيل داخلي وخارجي",                    price: 25 },
    { id: "w3", cat: "wash",   name: "غسيل داخلي",         desc: "تنظيف مقصورة السيارة من الداخل",       price: null },
    { id: "t1", cat: "tires",  name: "تغيير الإطارات",     desc: "فك وتركيب الإطارات",                   price: 60 },
    { id: "t2", cat: "tires",  name: "تصليح الإطارات",     desc: "بنشر وإصلاح الثقوب",                   price: 30 },
    { id: "t3", cat: "tires",  name: "موازنة وترييط",      desc: "موازنة الإطارات وضبط الاستقامة",       price: 40 },
    { id: "p1", cat: "polish", name: "تلميع خارجي",        desc: "إعادة اللمعان لطلاء السيارة",          price: null },
    { id: "p2", cat: "polish", name: "تجليد وحماية",       desc: "طبقة حماية للهيكل الخارجي",            price: null },
    { id: "a1", cat: "acc",    name: "زينة السيارة",       desc: "زينة وتجميل داخلي وخارجي",             price: null },
    { id: "a2", cat: "acc",    name: "إكسسوارات السيارات", desc: "إكسسوارات متنوعة لجميع الفئات",        price: null }
  ],
  gallery: [
    { src: "sign.jpg",     cap: "لوحة المغسلة" },
    { src: "facade.jpg",   cap: "مدخل الساحة" },
    { src: "hall.jpg",     cap: "ساحة الغسيل" },
    { src: "foam-suv.jpg", cap: "رغوة التنظيف" },
    { src: "foam-fj.jpg",  cap: "عناية بالسيارات الكلاسيكية" }
  ]
};
