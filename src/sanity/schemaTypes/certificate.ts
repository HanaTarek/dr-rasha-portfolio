import { defineArrayMember, defineField, defineType } from "sanity";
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
      name: "images",
      title: "صور الشهادة",
      description:
        "ارفع صورة واحدة أو أكثر (مثلًا وجها الشهادة أو عدة صفحات). الصورة الأولى هي الغلاف الذي يظهر في البطاقة، والباقي يُعرض بالترتيب داخل نافذة العرض. يُفضّل عرض لا يقل عن 1600 بكسل، وأي نسبة أبعاد مقبولة.",
      type: "array",
      of: [defineArrayMember({ type: "image" })],
      options: { layout: "grid" },
      validation: (rule) => rule.required().min(1),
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
      media: "images.0",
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
