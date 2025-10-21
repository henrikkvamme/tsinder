import React, { useEffect } from "react";
import { useDidShow, useDidHide } from "@tarojs/taro";
import "./i18n";
import "./app.scss";

function App(props) {
  useEffect(() => {
    // App initialization logic
  }, []);

  useDidShow(() => {
    // Handle app show event
  });

  useDidHide(() => {
    // Handle app hide event
  });

  return props.children;
}

export default App;
