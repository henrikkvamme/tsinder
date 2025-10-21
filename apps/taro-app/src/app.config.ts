export default {
  pages: [
    "pages/discover/index",
    "pages/messages/index",
    "pages/profile/index",
  ],
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "Tsinder",
    navigationBarTextStyle: "black",
  },
  tabBar: {
    color: "#6B7280",
    selectedColor: "#53237D",
    backgroundColor: "#ffffff",
    borderStyle: "black",
    list: [
      {
        pagePath: "pages/discover/index",
        text: "🔥 发现",
      },
      {
        pagePath: "pages/messages/index",
        text: "💬 消息",
      },
      {
        pagePath: "pages/profile/index",
        text: "👤 我的",
      },
    ],
  },
};
