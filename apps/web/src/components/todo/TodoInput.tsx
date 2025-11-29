import styled from "@emotion/styled";
import type { ChangeEventHandler } from "react";

interface TodoInputProps {
  todoTextInput: string;
  onChangeTextInput: ChangeEventHandler<HTMLInputElement>;
  onAddTodo: (inputText?: string) => void;
}

const StyledTodoInput = styled.div`
  display: flex;
  gap: 8px;
`;

export default function TodoInput({ todoTextInput, onChangeTextInput, onAddTodo }: TodoInputProps) {
  return (
    <StyledTodoInput>
      <input
        aria-label="todo-text-input"
        value={todoTextInput}
        onChange={onChangeTextInput}
        placeholder="할 일을 입력하세요"
        style={{ flex: 1, padding: 8 }}
      />
      <button onClick={() => onAddTodo()}>추가</button>
    </StyledTodoInput>
  );
}
