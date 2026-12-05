import { prisma } from "@/lib/db";

export async function settingValue(key: string, fallback: string) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function wordEnabled() {
  return (await settingValue("wordEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, wordFlag] = await Promise.all([
    settingValue("companyName", "Same Interest"),
    settingValue("supportEmail", "desk@sameinterest.test"),
    wordEnabled(),
  ]);
  return { companyName, supportEmail, wordEnabled: wordFlag };
}

export async function saveSetting(key: string, value: string) {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
