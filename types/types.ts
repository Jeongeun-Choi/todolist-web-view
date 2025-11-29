// types.ts (Web/App 공통 사용 권장, 혹은 복사해서 사용)

import {  TodoItem } from "./todo";

export type WebToNativeMessage =
  | { type: 'REQ_INIT_DATA' } // 웹: "데이터 주세요" (초기 로딩용)
  | { type: 'SAVE_TODOS'; payload: TodoItem[] }; // 웹: "이거 저장해주세요"

export type NativeToWebMessage =
  | { type: 'INIT_DATA'; payload: TodoItem[] }; // 앱: "옛다 데이터"