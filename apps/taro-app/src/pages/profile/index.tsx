import { Image, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { Button } from "@nutui/nutui-react-taro";
import { useTranslation } from "react-i18next";

import { mockCurrentUser } from "@/data/mock-matches";

import "./index.scss";

export default function Profile() {
  const { t, i18n } = useTranslation();

  const handleLanguageSwitch = () => {
    const newLang = i18n.language === "zh-CN" ? "en-US" : "zh-CN";
    i18n.changeLanguage(newLang);
    Taro.setStorageSync("language", newLang);
  };

  const currentLanguage = i18n.language === "zh-CN" ? "中文" : "English";

  return (
    <View className="profile-page">
      <View className="profile-header">
        <View className="title">{t("profile.myProfile")}</View>
      </View>

      <View className="profile-content">
        {/* Profile Card */}
        <View className="profile-card-preview">
          <View className="avatar-container">
            <Image
              src={mockCurrentUser.photos[0]}
              className="avatar"
              mode="aspectFill"
            />
          </View>
          <View className="profile-info">
            <View className="name">{mockCurrentUser.name}</View>
            <View className="details">
              {mockCurrentUser.age} · {mockCurrentUser.major}
            </View>
            <View className="bio">{mockCurrentUser.bio}</View>
          </View>
          <Button
            type="primary"
            className="edit-button"
            onClick={() => {
              Taro.showToast({
                title: "Edit profile coming soon",
                icon: "none",
              });
            }}
          >
            {t("profile.editProfile")}
          </Button>
        </View>

        {/* Settings Section */}
        <View className="settings-section">
          <View className="section-title">{t("settings.title")}</View>

          <View className="setting-item" onClick={handleLanguageSwitch}>
            <View className="setting-label">{t("settings.language")}</View>
            <View className="setting-value">{currentLanguage}</View>
          </View>

          <View className="setting-item">
            <View className="setting-label">{t("settings.version")}</View>
            <View className="setting-value">1.0.0</View>
          </View>
        </View>
      </View>
    </View>
  );
}
