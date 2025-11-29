import { type ElementType } from "react";
import styled from "@emotion/styled";
import { keyframes } from "@emotion/react";

interface TabProps {
  tab: { id: string; label: string; icon: ElementType };
  isActive?: boolean;
  onClick: () => void;
}

const clickAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(0.9); }
  100% { transform: scale(1); }
`;

const TabButton = styled.button`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px 0;
  position: relative;

  /* 모바일 터치 딜레이 제거 */
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  /* 클릭 시 애니메이션 */
  &:active {
    animation: ${clickAnimation} 0.2s ease-in-out;
  }
`;

const IconWrapper = styled.div`
  position: relative;
  padding: 6px;
  border-radius: 12px;
  transition: all 0.3s ease;

  /* 활성화 상태에 따른 스타일 변경 */
  &[data-active="true"] {
    background-color: rgba(99, 102, 241, 0.1);
    color: #6366f1;
    transform: translateY(-2px);
  }

  background-color: transparent;
  color: #9ca3af;
  transform: translateY(0);
`;

const Label = styled.span`
  font-size: 10px;
  font-weight: 600;
  margin-top: 4px;
  transition: color 0.3s ease;

  &[data-active="true"] {
    color: #6366f1;
  }

  color: #9ca3af;
`;

const ActiveDot = styled.div`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 6px;
  height: 6px;
  background-color: #ef4444; /* Red-500 */
  border-radius: 50%;
  border: 1px solid white;
`;

// --- Main Component ---

export default function Tab({ tab, isActive, onClick }: TabProps) {
  const IconComponent = tab.icon;

  return (
    <TabButton key={tab.id} onClick={onClick} aria-label={tab.label}>
      <IconWrapper data-active={isActive}>
        <IconComponent size={24} strokeWidth={isActive ? 2.5 : 2} />
        {/* 캘린더 등에 알림이 있을 경우 점 표시 (예시) */}
        {tab.id === "calendar" && isActive && <ActiveDot />}
      </IconWrapper>

      <Label data-active={isActive}>{tab.label}</Label>
    </TabButton>
  );
}
