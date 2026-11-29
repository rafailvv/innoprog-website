import fs from "node:fs";
import assert from "node:assert/strict";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const app = read("src/app/App.tsx");
const leadApplication = read("src/app/leadApplication.ts");
const route = read("src/app/api/application/request/route.ts");
const publicRoute = read("src/app/application/request/route.ts");
const standaloneApplication = read("src/app/application/LeadApplicationPage.tsx");
const importRoot = new URL("../src/imports/", import.meta.url);
const generatedFormFiles = fs
  .readdirSync(importRoot, { recursive: true })
  .filter((file) => String(file).endsWith(".tsx"))
  .map((file) => `src/imports/${file}`)
  .filter((file) => /import \{ (?:InlineLeadForm|HomeLeadSection|DesktopCourseLeadSection) \}/.test(read(file)));

assert.match(
  leadApplication,
  /const APPLICATION_REQUEST_URL = "\/application\/request";/,
  "website forms must post to same-origin /application/request",
);
assert.match(
  app,
  /YandexSmartCaptcha/,
  "website forms must use the Yandex SmartCaptcha component",
);
assert.match(
  app,
  /smartCaptchaRef\.current\?\.requestToken\(\)/,
  "website forms must request a Yandex SmartCaptcha token before submission",
);
assert.match(
  leadApplication,
  /captcha_token: captchaToken/,
  "website forms must send the Yandex SmartCaptcha token",
);
assert.match(
  route,
  /process\.env\.APPLICATION_REQUEST_PROXY_URL \|\| "https:\/\/bot\.innoprog\.ru\/application\/request";/,
  "application request API route must proxy to bot.innoprog.ru bot_api endpoint",
);
assert.match(
  route,
  /fetch\(BOT_APPLICATION_URL,\s*\{/s,
  "application request API route must forward requests server-side",
);
assert.match(
  route,
  /headers\.Authorization = `Bearer \$\{normalizedToken\}`;/,
  "application request API route should attach a configured bot_api service token server-side",
);
assert.match(
  route,
  /https:\/\/smartcaptcha\.cloud\.yandex\.ru\/validate/,
  "application request API route must validate Yandex SmartCaptcha server-side",
);
assert.match(
  route,
  /process\.env\.SMARTCAPTCHA_SERVER_KEY/,
  "application request API route must load the SmartCaptcha secret only from server environment",
);
assert.match(
  route,
  /String\(body\.captcha_token \|\| ""\)\.trim\(\)/,
  "application request API route must require the Yandex SmartCaptcha token",
);
assert.doesNotMatch(
  `${app}\n${standaloneApplication}\n${route}`,
  /@vkid\/captcha|checkCaptchaError|success_token/,
  "VK CAPTCHA integration must be removed",
);
assert.match(
  publicRoute,
  /export \{ OPTIONS, POST \} from "\.\.\/\.\.\/api\/application\/request\/route";/,
  "public /application/request route must reuse the protected API route implementation",
);
assert.match(
  route,
  /personal_data_consent: body\.personal_data_consent === true/,
  "application request API must accept only an explicit personal-data consent flag",
);
assert.match(
  route,
  /!payload\.personal_data_consent/,
  "application request API must reject submissions without personal-data consent",
);
assert.match(
  app,
  /\.\.\.getLeadPayload\(source\),\s*personal_data_consent: true,/,
  "interactive forms must read the form payload and send explicit personal-data consent",
);
assert.match(
  leadApplication,
  /input\[name="advertising_consent"\][\s\S]*\?\.checked \?\? false/,
  "advertising consent must come from its own checkbox",
);
assert.match(
  standaloneApplication,
  /href="\/consent"[\s\S]*<\/button>\s*<CaptchaNotice \/>/,
  "standalone application must place personal-data consent before submit and the captcha notice after it",
);
assert.match(standaloneApplication, /<AdvertisingConsent /, "standalone application must expose optional advertising consent");
assert.match(standaloneApplication, /advertising_consent: formData\.get\("advertising_consent"\) === "on"/, "standalone application must send the visitor's choice");
assert.doesNotMatch(
  standaloneApplication,
  /Нажимая на кнопку, вы даете/,
  "standalone application must not infer consent from submitting the form",
);
assert.equal(generatedFormFiles.length, 20, "all generated desktop and mobile forms must be checked");
for (const file of generatedFormFiles) {
  assert.match(read(file), /<(?:InlineLeadForm course \/>|HomeLeadSection \/>|DesktopCourseLeadSection )/, `${file} must use the shared inline form`);
}
const inlineForm = read("src/app/components/InlineLeadForm.tsx");
assert.match(inlineForm, /data-consent-toggle/, "shared form must expose personal consent");
assert.match(inlineForm, /<AdvertisingConsent /, "shared form must expose optional advertising consent");
assert.match(inlineForm, /href="\/consent"/, "shared form must link personal consent");
const advertisingConsent = read("src/app/components/AdvertisingConsent.tsx");
assert.match(advertisingConsent, /name="advertising_consent" type="checkbox" defaultChecked=\{checked \?\? false\}/, "optional advertising consent must start unchecked");
assert.match(advertisingConsent, /href="\/advertising-consent"/, "advertising checkbox must link to its consent terms");
assert.match(inlineForm, /<CallbackTimeReveal phone=\{phone\}>/, "callback choice must follow a filled phone");
assert.match(inlineForm, /<\/button>\s*\{!separateCaptchaNotice && <CaptchaNotice \/>/, "captcha notice must follow submit");

const desktopLead = read("src/app/components/DesktopCourseLeadSection.tsx");
assert.match(desktopLead, /<InlineLeadForm course separateCaptchaNotice submitId=\{submitId\} \/>\s*<CaptchaNotice \/>/, "desktop captcha notice must follow the form");

assert.match(read("src/app/components/CaptchaNotice.tsx"), /Форма защищена Yandex SmartCaptcha/, "shared captcha notice must keep its vendor attribution");

console.log("innoprog-website proxy contracts ok");
