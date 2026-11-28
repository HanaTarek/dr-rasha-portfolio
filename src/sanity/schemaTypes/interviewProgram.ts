import { defineArrayMember, defineField, defineType } from "sanity";
import { parseVideo } from "@/lib/interviews";

// Arabic-friendly slug (Sanity's default slugify removes Arabic letters).
// If you already have your own slugify helper, you can import it instead.
// Arabic -> Latin letters, so the slug can be generated from the Arabic title.
const AR: Record<string, string> = {
  ا: "a",
  أ: "a",
  إ: "i",
  آ: "a",
  ٱ: "a",
  ء: "",
  ب: "b",
  ت: "t",
  ث: "th",
  ج: "j",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "th",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "d",
  ط: "t",
  ظ: "z",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  ة: "a",
  و: "w",
  ى: "a",
  ي: "y",
  ئ: "y",
  ؤ: "w",
};

const slugify = (input: string) =>
  input
    .replace(/[\u064B-\u065F\u0640]/g, "") // Arabic diacritics and tatweel
    .split("")
    .map((c) => AR[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);


export const interviewProgram = defineType({
  name: "interviewProgram",
  title: "برنامج / سلسلة لقاءات",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "اسم البرنامج",
      type: "string",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "الرابط المختصر",
      type: "slug",
      description: "يُستخدم في رابط الصفحة. اضغطي «Generate» لإنشائه من الاسم.",
      options: { source: "title", slugify },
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
      name: "layout",
      title: "طريقة العرض",
      type: "string",
      initialValue: "episodes",
      options: {
        layout: "radio",
        list: [
          { title: "حلقات (فيديو كبير بجانب الوصف)", value: "episodes" },
          { title: "مقاطع قصيرة (شبكة بطاقات)", value: "clips" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "description",
      title: "وصف البرنامج",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "order",
      title: "الترتيب في الصفحة",
      type: "number",
      description: "الأصغر يظهر أولًا.",
      initialValue: 100,
    }),
    defineField({
      name: "videos",
      title: "الفيديوهات",
      type: "array",
      description:
        "رتّبي الفيديوهات بالسحب. في عرض «حلقات» يكون ترتيبها هنا هو رقم الحلقة في الموقع.",
      validation: (r) => r.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "interviewVideo",
          fields: [
            defineField({
              name: "title",
              title: "عنوان الفيديو",
              type: "string",
              validation: (r) => r.required(),
            }),
      defineField({
        name: "url",
        title: "رابط الفيديو أو كود التضمين",
        type: "text",
        rows: 3,
        description:
          "يوتيوب: الصقي رابط الفيديو. فيسبوك: الصقي الرابط الكامل من شريط العنوان، أو كود التضمين (iframe) من القائمة ⋯ ← تضمين. يجب أن يكون الفيديو عامًا (Public) وليس قائمة تشغيل أو صفحة.",
        validation: (r) =>
          r.required().custom((v) =>
            parseVideo(v as string | undefined)
              ? true
              : "غير مدعوم: استخدمي رابط فيديو واحد من يوتيوب أو فيسبوك، أو كود التضمين الخاص به.",
          ),
      }),
            defineField({
              name: "description",
              title: "وصف الفيديو",
              type: "text",
              rows: 3,
            }),
            defineField({
              name: "thumbnail",
              title: "صورة الغلاف (اختياري)",
              type: "image",
              options: { hotspot: true },
              description:
                "يوتيوب يوفّر صورة تلقائيًا. أما فيسبوك فلا يوفّر، فيُنصح برفع صورة لمقاطع فيسبوك.",
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "url", media: "thumbnail" },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "title", videos: "videos" },
    prepare: ({ title, videos }) => ({
      title,
      subtitle: `${videos?.length ?? 0} فيديو`,
    }),
  },
});
