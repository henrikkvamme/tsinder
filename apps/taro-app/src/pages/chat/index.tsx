import { Image, Input, ScrollView, View } from "@tarojs/components";
import { Button } from "@nutui/nutui-react-taro";
import Taro from "@tarojs/taro";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { mockMatches } from "@/data/mock-matches";
import type { Message } from "@/types";

import "./index.scss";

export default function Chat() {
  const { t } = useTranslation();
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // Get match info from route params
  const params = Taro.getCurrentInstance().router?.params;
  const matchId = params?.matchId || "";
  const match = mockMatches.find((m) => m.id === matchId);

  if (!match) {
    Taro.showToast({
      title: "Match not found",
      icon: "none",
    });
    Taro.navigateBack();
    return null;
  }

  // Initialize with existing messages if any
  React.useEffect(() => {
    if (match.lastMessage) {
      setMessages([match.lastMessage]);
    }
  }, []);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      senderId: "currentUser",
      receiverId: match.user.id,
      sentAt: new Date(),
      read: false,
    };

    setMessages([...messages, newMessage]);
    setInputValue("");
  };

  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View className="chat-page">
      {/* Header */}
      <View className="chat-header">
        <View className="back-button" onClick={handleBack}>
          ←
        </View>
        <View className="header-info">
          <Image
            src={match.user.photos[0]}
            className="header-avatar"
            mode="aspectFill"
          />
          <View className="header-name">{match.user.name}</View>
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        className="messages-container"
        scrollY
        scrollWithAnimation
        scrollIntoView={`msg-${messages.length - 1}`}
      >
        {messages.length === 0 ? (
          <View className="empty-chat">
            <View className="match-info-card">
              <Image
                src={match.user.photos[0]}
                className="match-avatar"
                mode="aspectFill"
              />
              <View className="match-name">{match.user.name}</View>
              <View className="match-date">
                {t("chat.matchedOn")} {match.matchedAt.toLocaleDateString()}
              </View>
              <View className="match-hint">{t("chat.sayHi")}</View>
            </View>
          </View>
        ) : (
          <View className="messages-list">
            {messages.map((message, index) => {
              const showTimestamp = index === 0 ||
                (messages[index - 1] &&
                 new Date(message.sentAt).getTime() - new Date(messages[index - 1].sentAt).getTime() > 300000); // 5 minutes

              return (
                <View key={message.id} id={`msg-${index}`}>
                  {showTimestamp && (
                    <View className="timestamp-divider">
                      {new Date(message.sentAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </View>
                  )}
                  <View
                    className={`message-wrapper ${message.senderId === "currentUser" ? "sent" : "received"}`}
                  >
                    {message.senderId !== "currentUser" && (
                      <Image
                        src={match.user.photos[0]}
                        className="message-avatar"
                        mode="aspectFill"
                      />
                    )}
                    <View
                      className={`message-bubble ${message.senderId === "currentUser" ? "sent" : "received"}`}
                    >
                      <View className="message-text">{message.content}</View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Input */}
      <View className="chat-input-container">
        <Input
          className="chat-input"
          type="text"
          placeholder={t("chat.typeMessage")}
          value={inputValue}
          onInput={(e) => setInputValue(e.detail.value)}
          confirmType="send"
          onConfirm={handleSend}
        />
        <Button
          type="primary"
          className="send-button"
          onClick={handleSend}
          disabled={!inputValue.trim()}
        >
          {t("chat.send")}
        </Button>
      </View>
    </View>
  );
}
