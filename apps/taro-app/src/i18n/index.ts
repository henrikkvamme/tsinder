import Taro from "@tarojs/taro";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enUS from "./locales/en-US";
import zhCN from "./locales/zh-CN";

// Get saved language or default to Chinese
const savedLanguage = Taro.getStorageSync("language") || "zh-CN";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      "en-US": { translation: enUS },
      "zh-CN": { translation: zhCN },
    },
    lng: savedLanguage,
    fallbackLng: "zh-CN",
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    react: {
      useSuspense: false, // Disable suspense for Taro compatibility
    },
  });

export default i18n;
