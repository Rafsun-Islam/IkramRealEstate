import { siteData, questions } from "./siteData.js";
const { contact, social } = siteData;
export const officeFields = [
  ["phone", "Phone number", 30, contact.phone],
  ["whatsapp", "WhatsApp number", 30, contact.phone],
  ["email", "Email address", 120, contact.email],
  ["facebook", "Facebook page URL", 250, social.facebook],
  ["address", "Office address", 180, contact.address],
  ["mapEmbedUrl", "Google Maps embed URL", 2048, contact.mapEmbedUrl],
  ["officeDays", "Open days", 50, contact.officeDays],
  ["officeHours", "Office hours", 50, contact.officeHours],
  ["officeClosed", "Closed on", 50, contact.officeClosed],
];
export const faqFields = questions.map(([question, answer], i) => [
  ["question" + i, "Question " + (i + 1), 95, question],
  ["answer" + i, "Answer " + (i + 1), 420, answer],
]);
export const statFields = siteData.stats.map(({ label, value }, i) => [
  "stat" + i,
  label,
  10,
  value,
]);
const fields = [...officeFields, ...statFields, ...faqFields.flat()];
export const defaults = Object.fromEntries(
  fields.map(([key, , , value]) => [key, value]),
);
defaults.featured = ["", "", ""];
function phoneNumber(value) {
  return value
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .replace(/[ ()-]/g, "")
    .replace(/^01/, "+8801")
    .replace(/^8801/, "+8801");
}
export function validateContent(input) {
  const content = {};
  for (const [key, label, max] of fields) {
    const value = input?.[key];
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.length > max ||
      /\p{Cc}/u.test(value)
    )
      return { error: "Check the " + label.toLowerCase() + " field." };
    content[key] = value.trim();
  }
  for (const key of ["phone", "whatsapp"]) {
    const number = phoneNumber(content[key]);
    if (
      !/^\+[1-9]\d{7,14}$/.test(number) ||
      (number.startsWith("+880") && !/^\+8801[3-9]\d{8}$/.test(number))
    )
      return { error: "Check the " + key + " number, including country code." };
  }
  if (!/^[^\s@?#:]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(content.email))
    return { error: "Enter a valid email address." };
  if (
    !/^https:\/\/(www\.)?facebook\.com\/[a-z0-9._-]+\/?$/i.test(
      content.facebook,
    )
  )
    return {
      error: "Use the full Facebook page URL without tracking parameters.",
    };
  if (
    !/^https:\/\/www\.google\.com\/maps\/embed\?pb=![^\s"<>]+$/.test(
      content.mapEmbedUrl,
    )
  )
    return {
      error:
        "Paste the Google Maps embed URL beginning with https://www.google.com/maps/embed?pb=!",
    };
  const ids = input.featured;
  if (
    !Array.isArray(ids) ||
    ids.length !== 3 ||
    ids.some((id) => typeof id !== "string" || !/^[\w-]{0,200}$/.test(id))
  )
    return { error: "Check your project selections." };
  if (new Set(ids.filter(Boolean)).size !== ids.filter(Boolean).length)
    return { error: "Choose a different project for each position." };
  return { content: { ...content, featured: ids } };
}

export function displayContent(data) {
  return {
    ...siteData,
    contact: {
      ...contact,
      ...Object.fromEntries(officeFields.map(([key]) => [key, data[key]])),
      phoneHref: "tel:" + phoneNumber(data.phone),
      emailHref: "mailto:" + data.email,
      whatsappHref:
        "https://wa.me/" +
        phoneNumber(data.whatsapp).slice(1) +
        "?" +
        contact.whatsappHref.split("?")[1],
    },
    social: { ...social, facebook: data.facebook },
    stats: siteData.stats.map((stat, i) => ({
      ...stat,
      value: data["stat" + i],
    })),
    questions: questions.map((_, i) => [
      data["question" + i],
      data["answer" + i],
    ]),
    featured: data.featured,
  };
}
