import { StatusBar, StyleSheet, View, Text, TextInput, Button, Platform, BackHandler } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { WebViewErrorEvent, WebViewHttpErrorEvent, WebViewNavigation } from "react-native-webview/lib/WebViewTypes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = "TODOS";

type WebTodoItem = {
  todoId: string;
  todoText: string;
  isCompleted: boolean;
};

type WebMessage =
  | {
      messageType: "WEB_TODO_LIST_CHANGED";
      payload: { todoList: WebTodoItem[] };
    }
  | { messageType: string; payload?: unknown };

type WebToNativeMessage = 
  | { type: 'REQ_INIT_DATA' }
  | { type: 'SAVE_TODOS'; payload: any[] };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { paddingHorizontal: 16, paddingTop: Platform.OS === "android" ? 16 : 0, gap: 8 },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { flex: 1, borderWidth: 1, borderColor: "#ddd", padding: 8, borderRadius: 8 },
  webview: { flex: 1 },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 8 },
  info: { color: "#666", fontSize: 12 },
});

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [nativeTodoTextInput, setNativeTodoTextInput] = useState<string>("");
  const webApplicationUrl = useMemo(() => {
    return process.env.EXPO_OUTSIDE_WEB_APPLICATION_URL ?? "";
  }, []);

// 메시지 핸들러
  const handleWebMessage = async (event: WebViewMessageEvent) => {
    try {
      const { data } = event.nativeEvent;
      const parsedData: WebToNativeMessage = JSON.parse(data);

      switch (parsedData.type) {
        case 'REQ_INIT_DATA':
          // 1. 웹이 켜지고 데이터를 요청하면, 저장된거 꺼내서 보내줌
          const savedTodos = await AsyncStorage.getItem(STORAGE_KEY);
          const initData = savedTodos ? JSON.parse(savedTodos) : [];
          
          const responseMessage = {
            type: 'INIT_DATA',
            payload: initData,
          };
          
          console.log(responseMessage);
          // 웹뷰로 데이터 전송 (postMessage)
          webViewRef.current?.postMessage(JSON.stringify(responseMessage));
          break;

        case 'SAVE_TODOS':
          // 2. 웹에서 데이터가 오면, 폰에 저장함
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(parsedData.payload));
          console.log('Native: 데이터 저장 완료');
          break;
      }
    } catch (e) {
      console.error('Native: 메시지 처리 실패', e);
    }
  };

  const sendMessageToWeb = useCallback((messageObject: unknown) => {
    if (!webViewRef.current) return;

    const raw = JSON.stringify(messageObject);
    // JS 문자열로 주입할 코드
    const jsCode = `
    if (window.handleMessageFromNative) {
      window.handleMessageFromNative(${JSON.stringify(raw)});
    }
    true;
  `;
    webViewRef.current.injectJavaScript(jsCode);
  }, []);

  const postAddTodoToWeb = useCallback(() => {
    if (!nativeTodoTextInput.trim()) return;

    sendMessageToWeb({
      messageType: "RN_ADD_TODO",
      payload: { todoText: nativeTodoTextInput.trim() },
    });
    setNativeTodoTextInput("");
  }, [nativeTodoTextInput, sendMessageToWeb]);

  const postClearCompletedToWeb = useCallback(() => {
    sendMessageToWeb({
      messageType: "RN_CLEAR_COMPLETED",
      payload: {},
    });
  }, [sendMessageToWeb]);
const [canGoBack, setCanGoBack] = useState(false);

  // 안드로이드 뒤로 가기 버튼 핸들링
  useEffect(() => {
    // iOS는 물리 버튼이 없으므로 로직 불필요
    if (Platform.OS === 'ios') return;

    const handleBackButton = () => {
      // 웹뷰가 뒤로 갈 페이지가 있다면?
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack(); // 웹뷰의 이전 페이지로 이동 (React Router가 감지함)
        return true; // 이벤트 버블링 막음 (앱 종료 방지)
      }
      // 뒤로 갈 페이지가 없다면 false를 반환하여 기본 동작(앱 종료) 수행
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackButton);

    return () => {
      subscription.remove();
    };
  }, [canGoBack]);
  if (!webApplicationUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ padding: 16 }}>
          <Text>환경변수 EXPO_PUBLIC_WEB_APPLICATION_URL 이 설정되지 않았습니다.</Text>
          <Text style={styles.info}>예) https://192.168.1.8:5173</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webViewRef}
        style={styles.webview}
        source={{ uri: webApplicationUrl }}
        onMessage={handleWebMessage}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        allowsBackForwardNavigationGestures
        setSupportMultipleWindows={false}
        onError={(event: WebViewErrorEvent) => {
          console.log("WebView onError:", event.nativeEvent);
          // 필요하면 Alert로도 띄우기
          // Alert.alert("WebView error", JSON.stringify(event.nativeEvent, null, 2));
        }}
        onHttpError={(event: WebViewHttpErrorEvent) => {
          console.log("WebView onHttpError:", event.nativeEvent);
        }}
        injectedJavaScriptBeforeContentLoaded={`(function(){})();true;`}
        onNavigationStateChange={(navState: WebViewNavigation) => {
          setCanGoBack(navState.canGoBack);
        }}
      />
    </SafeAreaView>
  );
}
