import styled from "@emotion/styled";
import type { TodoItem } from "../../types/todo";

interface TodoProps {
  item: TodoItem;
  onToggleTodo: (todoId: string) => () => void;
  onDeleteTodo: (todoId: string) => () => void;
}

const StyledTodo = styled.li`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
`;

export default function Todo({ item, onToggleTodo, onDeleteTodo }: TodoProps) {
  return (
    <StyledTodo>
      <input type="checkbox" checked={item.isCompleted} onChange={onToggleTodo(item.todoId)} />
      <span
        style={{
          textDecoration: item.isCompleted ? "line-through" : "none",
          opacity: item.isCompleted ? 0.6 : 1,
          flex: 1,
        }}
      >
        {item.todoText}
      </span>
      <button onClick={onDeleteTodo(item.todoId)}>삭제</button>
    </StyledTodo>
  );
}
