export const limits = {
  name: 100,
  phone: 30,
  email: 254,
  subject: 180,
  message: 3000,
};

export function prepareEnquiry(values) {
  const data = Object.fromEntries(
    Object.keys(limits).map((key) => [key, values[key].trim()]),
  );
  data.phone = data.phone
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x09e6))
    .replace(/[\s()-]/g, "");
  if (/^8801/.test(data.phone)) data.phone = "+" + data.phone;
  data.subject ||= "Project Inquiry";
  if (!data.name || !data.message)
    return { error: "Please enter your name and message." };
  if (
    !/^(01[3-9]\d{8}|\+[1-9]\d{7,14})$/.test(data.phone) ||
    (data.phone.startsWith("+880") && !/^\+8801[3-9]\d{8}$/.test(data.phone))
  )
    return {
      error:
        "Enter a Bangladesh mobile number or an international number with its country code.",
    };
  if (data.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email))
    return { error: "Enter a valid email address or leave it blank." };
  if (Object.keys(limits).some((key) => data[key].length > limits[key]))
    return { error: "Please shorten the information you entered." };
  return { data: { ...data, source: "website-contact-form" } };
}
