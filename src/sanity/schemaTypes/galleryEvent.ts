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
      title: "رابط الفعالية",
      description:
        'اضغط "Generate" ليُنشأ تلقائيًا من العنوان. حروف إنجليزية فقط، ويظهر في الرابط /gallery/...',
      type: "slug",
      options: { source: "title", slugify },
      group: "info",
      validation: (rule) =>
        rule.required().custom((value) => {
          const s = value?.current;
          if (!s) return true;
          return (
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) ||
            "حروف إنجليزية صغيرة وأرقام وشرطات (-) فقط"
          );
        }),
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
      title: "المكان",
      description: "مثال: القاهرة، مصر — جامعة حلوان",
      type: "string",
      group: "info",
    }),
    defineField({
      name: "role",
      title: "دورك في الفعالية",
      description: "اختياري. مثال: متحدثة رئيسية، رئيسة اللجنة العلمية، مُكرَّمة",
      type: "string",
      group: "info",
    }),
    defineField({
      name: "summary",
      title: "نبذة قصيرة",
      description: "جملة أو جملتان تظهران في بطاقة الفعالية (حتى 160 حرفًا).",
      type: "text",
      rows: 3,
      group: "info",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "description",
      title: "ما هي الفعالية؟",
      description:
        "شرح الفعالية: موضوعها، الجهة المنظِّمة، ومشاركتك فيها. يُعرض في صفحة الفعالية. اترك سطرًا فارغًا بين الفقرات.",
      type: "text",
      rows: 8,
      group: "info",
    }),
    defineField({
      name: "highlights",
      title: "أبرز النقاط",
      description: "اختياري. نقطة في كل سطر (مثل: أبرز المحاور أو النتائج).",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      group: "info",
    }),
    defineField({
      name: "featured",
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
    select: {
      title: "title",
      date: "date",
      location: "location",
      media: "cover",
    },
    prepare: ({ title, date, location, media }) => ({
      title,
      subtitle: [date, location].filter(Boolean).join(" • "),
      media,
    }),
  },
});
