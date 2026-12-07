import { defineArrayMember, defineField, defineType } from "sanity";
import { slugify } from "./book";
import {
  GALLERY_CATEGORY_META,
  GALLERY_CATEGORY_ORDER,
} from "../../lib/gallery-meta";

export const galleryEventType = defineType({
  name: "galleryEvent",
  title: "فعالية (معرض الصور)",
  type: "document",
  groups: [
    { name: "info", title: "بيانات الفعالية", default: true },
    { name: "photos", title: "الصور" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "اسم الفعالية",
      type: "string",
      group: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      hidden: true,
      title: "رابط الفعالية",
      type: "slug",
      options: { source: "title", slugify },
      group: "info",
    }),
    defineField({
      name: "category",
      title: "النوع",
      description: "يُستخدم في أزرار التصفية",
      type: "string",
      options: {
        list: GALLERY_CATEGORY_ORDER.map((value) => ({
          value,
          title: GALLERY_CATEGORY_META[value].label,
        })),
        layout: "radio",
      },
      initialValue: "conference",
      group: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "date",
      title: "تاريخ الفعالية",
      type: "date",
      options: { dateFormat: "YYYY-MM-DD" },
      group: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      hidden: true,
      title: "المكان",
      description: "مثال: القاهرة، مصر — جامعة حلوان",
      type: "string",
      group: "info",
    }),
    defineField({
      name: "role",
      hidden: true,
      title: "دورك في الفعالية",
      description: "اختياري. مثال: متحدثة رئيسية، رئيسة اللجنة العلمية، مُكرَّمة",
      type: "string",
      group: "info",
    }),
    defineField({
      name: "summary",
      hidden: true,
      title: "نبذة قصيرة",
      description: "جملة أو جملتان تظهران في بطاقة الفعالية (حتى 160 حرفًا).",
      type: "text",
      rows: 3,
      group: "info",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "description",
      hidden: true,
      title: "ما هي الفعالية؟",
      description:
        "شرح الفعالية: موضوعها، الجهة المنظِّمة، ومشاركتك فيها. يُعرض في صفحة الفعالية. اترك سطرًا فارغًا بين الفقرات.",
      type: "text",
      rows: 8,
      group: "info",
    }),
    defineField({
      name: "highlights",
      hidden: true,
      title: "أبرز النقاط",
      description: "اختياري. نقطة في كل سطر (مثل: أبرز المحاور أو النتائج).",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      group: "info",
    }),
    defineField({
      name: "featured",
      hidden: true,
      title: "فعالية مميزة",
      description: "تظهر كبيرة في أعلى المعرض (تُعرض أول فعالية مميزة فقط).",
      type: "boolean",
      initialValue: false,
      group: "info",
    }),
    defineField({
      name: "order",
      title: "الترتيب",
      description: "الرقم الأصغر يظهر أولًا. عند التساوي تظهر الأحدث تاريخًا أولًا.",
      type: "number",
      initialValue: 100,
      group: "info",
    }),
    defineField({
      name: "cover",
      title: "صورة الغلاف",
      description:
        "صورة أفقية معبّرة عن الفعالية. حدّد نقطة التركيز (Hotspot) على الوجه أو العنصر المهم، فيُقصّ الموقع الصورة حولها تلقائيًا.",
      type: "image",
      options: { hotspot: true },
      group: "info",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photos",
      title: "صور الفعالية",
      description:
        "ارفع الصور بأي حجم؛ الموقع يصغّرها تلقائيًا ويقدّمها بصيغة WebP/AVIF خفيفة. أضف تعليقًا قصيرًا لكل صورة عند الحاجة، فيظهر عند فتحها. يُنصح بـ 8 إلى 40 صورة.",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "caption", title: "تعليق (اختياري)", type: "string" }),
          ],
        }),
      ],
      options: { layout: "grid" },
      group: "photos",
    }),
  ],
  preview: {
    select: { title: "title", date: "date", media: "cover" },
    prepare: ({ title, date, media }) => ({ title, subtitle: date, media }),
  },
});
