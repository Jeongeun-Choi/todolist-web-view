import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { v4 as generateUuidV4 } from "uuid";
import TodoInput from "../components/todo/TodoInput";
import Todo from "../components/todo/Todo";
import { useTodoBridge } from "../hooks/useTodoBridge";
import type { TodoItem } from "../types/todo";

interface ReactNativeWebViewInterface {
  postMessage(message: string): void;
}

declare global {
  interface Window {
    ReactNativeWebView?: ReactNativeWebViewInterface;
    handleMessageFromNative?: (rawMessage: string) => void;
  }
}


const STORAGE_KEY_TODO_LIST = "storage_key_todo_list";

export default function HomePage() {
  const [todoTextInput, setTodoTextInput] = useState<string>("");
  const { todos, updateTodos } = useTodoBridge();

  const reactNativeWebViewRef = useRef<ReactNativeWebViewInterface>(
    window.ReactNativeWebView ?? null
  );
  const isReactNativeWebView = useMemo(() => typeof window?.ReactNativeWebView !== "undefined", []);

  const handleMessage = useEffectEvent((event: MessageEvent) => {
    try {
      const { data } = event;
      if (data.messageType === "RN_ADD_TODO") {
        const { todoText } = data.payload as { todoText: string };
        handleAddTodo(todoText);
      }
      if (data.messageType === "RN_CLEAR_COMPLETED") {
        handleClearCompleted();
      }
    } catch (error) {
      console.error(error);
    }
  });



  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TODO_LIST, JSON.stringify(todos));
    if (isReactNativeWebView && reactNativeWebViewRef.current) {
      reactNativeWebViewRef.current.postMessage(
        JSON.stringify({
          messageType: "WEB_TODO_LIST_CHANGED",
          payload: { todos },
        })
      );
    }
  }, [todos, isReactNativeWebView]);

  useEffect(() => {
    window.addEventListener("message", handleMessage);
    // document.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
      // document.removeEventListener("message", handleMessage);
    };
  }, [handleMessage]);

  const handleAddTodo = useCallback(
    (inputText?: string) => {
      const nextText = (inputText ?? todoTextInput).trim();
      if (!nextText) return;
      const newTodo: TodoItem = {
        todoId: generateUuidV4(),
        todoText: nextText,
        isCompleted: false,
      };
      updateTodos([...todos, newTodo]);
      setTodoTextInput("");
    },
    [todoTextInput]
  );

  useEffect(() => {
    // RN에서 injectJavaScript로 이 함수를 호출하게 만들 거야.
    window.handleMessageFromNative = (rawMessage: string) => {
      try {
        console.log("WEB got message from native:", rawMessage);
        const data = JSON.parse(rawMessage) as
          | { messageType: "RN_ADD_TODO"; payload: { todoText: string } }
          | { messageType: "RN_CLEAR_COMPLETED"; payload: "" };

        if (data.messageType === "RN_ADD_TODO") {
          const { todoText } = data.payload;
          handleAddTodo(todoText);
        }
        if (data.messageType === "RN_CLEAR_COMPLETED") {
          handleClearCompleted();
        }
      } catch (error) {
        console.error("handleMessageFromNative parse error:", error);
      }
    };

    return () => {
      delete window.handleMessageFromNative;
    };
  }, [handleAddTodo]);

  const handleToggleTodo = (todoId: string) => () => {
    updateTodos(todos.map((item) =>
      item.todoId === todoId ? { ...item, isCompleted: !item.isCompleted } : item
    ));
  };

  const handleDeleteTodo = (todoId: string) => () => {
    updateTodos(todos.filter(item => item.todoId !== todoId));
  };

  function handleClearCompleted() {
    updateTodos(todos.filter(item => !item.isCompleted));
  }

  return (
    <div style={{ maxWidth: 560, margin: "24px auto", padding: 16 }}>
      <h1>Web Todo List</h1>

      <TodoInput
        todoTextInput={todoTextInput}
        onChangeTextInput={(event) => setTodoTextInput(event.target.value)}
        onAddTodo={handleAddTodo}
      />

      <div style={{ marginTop: 16 }}>
        <button onClick={handleClearCompleted}>완료 항목 일괄 삭제</button>
      </div>

      <ul style={{ marginTop: 16, padding: 0, listStyle: "none" }}>
        {todos.map((item) => (
          <Todo
            key={item.todoId}
            item={item}
            onDeleteTodo={handleDeleteTodo}
            onToggleTodo={handleToggleTodo}
          />
        ))}
      </ul>
    </div>
  );
}
