import { useEffect, useState } from 'react';
import type { TodoItem } from '../types/todo';

// Window 객체에 ReactNativeWebView 타입 추가 (TypeScript 에러 방지)
declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

export const useTodoBridge = () => {
  const [todos, setTodos] = useState<TodoItem[]>([]);

  // 1. 초기 로딩 & 네이티브 메시지 수신 리스너
  useEffect(() => {
    const handleNativeMessage = (event: MessageEvent) => {
      try {
        // 네이티브에서 보낸 데이터 파싱 (보통 문자열로 옴)
        // Android/iOS 환경에 따라 event.data가 객체일수도 문자열일수도 있어서 확인 필요
        const message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

        if (message.type === 'INIT_DATA') {
          console.log('Web: 네이티브로부터 초기 데이터 수신 완료');
          setTodos(message.payload);
        }
      } catch (e) {
        console.error('Web: 메시지 파싱 에러', e);
      }
    };

    // 1-1. 리스너 등록 (Web 표준)
    window.addEventListener('message', handleNativeMessage);
    // Android 등 일부 환경 호환성 (document로도 수신)
    document.addEventListener('message', handleNativeMessage as any);

    // 1-2. 네이티브에게 "나 준비됐으니 데이터 줘" 요청 전송
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'REQ_INIT_DATA' }));
    }

    return () => {
      window.removeEventListener('message', handleNativeMessage);
      document.removeEventListener('message', handleNativeMessage as any);
    };
  }, []);

  // 2. 투두 업데이트 함수 (저장 요청 포함)
  const updateTodos = (newTodos: TodoItem[]) => {
    setTodos(newTodos); // UI 즉시 업데이트 (Optimistic UI)

    // 네이티브로 저장 요청 전송
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'SAVE_TODOS', payload: newTodos })
      );
    } else {
      // 웹 브라우저 테스트용 fallback
      localStorage.setItem('todos', JSON.stringify(newTodos));
    }
  };

  return { todos, updateTodos };
};