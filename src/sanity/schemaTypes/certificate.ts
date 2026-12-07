import { defineField, defineType } from "sanity";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
} from "../../lib/certificate-meta";

export const certificateType = defineType({
  name: "certificate",
  title: "شهادة",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "عنوان الشهادة",
      description: "مثال: شهادة تقدير – الإعداد النفسي للرياضيين",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      title: "صورة الشهادة",
      description:
        "ارفع الشهادة كاملة بجودة واضحة (يُفضّل عرض لا يقل عن 1600 بكسل). أي نسبة أبعاد مقبولة: أفقية أو رأسية.",
      type: "image",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "النوع",
      description: "يُستخدم في أزرار التصفية أعلى الصفحة",
      type: "string",
      options: {
        list: CATEGORY_ORDER.map((value) => ({
          value,
          title: CATEGORY_META[value].label,
        })),
        layout: "radio",
      },
      initialValue: "appreciation",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "issuer",
      title: "الجهة المانحة",
      description: "مثال: الجمعية العربية لعلم النفس الرياضي – مكتب لبنان",
      type: "string",
    }),
    defineField({
      name: "date",
      title: "تاريخ الشهادة",
      type: "date",
      options: { dateFormat: "YYYY-MM-DD" },
    }),
    defineField({
      name: "description",
      title: "وصف الشهادة",
      description:
        "جملتان إلى ثلاث: ما هذه الشهادة ولماذا مُنحت. يظهر مختصرًا في البطاقة وكاملًا عند فتح الشهادة.",
      type: "text",
      rows: 5,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "order",
      title: "الترتيب",
      description:
        "الرقم الأصغر يظهر أولًا. عند التساوي تظهر الأحدث تاريخًا أولًا.",
      type: "number",
      initialValue: 100,
    }),
  ],
  orderings: [
    {
      title: "الترتيب",
      name: "orderAsc",
      by: [
        { field: "order", direction: "asc" },
        { field: "date", direction: "desc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "title",
      issuer: "issuer",
      category: "category",
      media: "image",
    },
    prepare: ({ title, issuer, category, media }) => ({
      title,
      subtitle: [
        category && CATEGORY_META[category as keyof typeof CATEGORY_META]?.label,
        issuer,
      ]
        .filter(Boolean)
        .join(" • "),
      media,
    }),
  },
});
