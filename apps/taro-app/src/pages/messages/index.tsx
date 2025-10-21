import { View } from "@tarojs/components";
import { useTranslation } from "react-i18next";
import "./index.scss";

export default function Messages() {
  const { t } = useTranslation();

  return (
    <View className="messages-page">
      <View className="messages-header">
        <View className="title">{t("messages.title")}</View>
      </View>
      <View className="messages-content">
        <View className="placeholder">{t("messages.noMatches")}</View>
      </View>
    </View>
  );
}
