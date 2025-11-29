import { useNavigate, useLocation } from "react-router-dom";
import styled from "@emotion/styled";
import { Calendar, Home, User } from "lucide-react";
import Tab from "./Tab";

// --- Styled Components ---

const TabBarContainer = styled.nav`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 60px; /* 탭바 높이 */
  background-color: rgba(255, 255, 255, 0.85); /* 반투명 배경 */
  backdrop-filter: blur(12px); /* 유리 질감 효과 (iOS Native 느낌) */
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.03);
  z-index: 1000;

  /* iOS 하단 Safe Area 대응 (매우 중요) */
  padding-bottom: env(safe-area-inset-bottom);
  /* safe area가 적용되면 높이가 늘어나야 하므로 box-sizing 설정 */
  box-sizing: content-box;
`;

const TabList = styled.div`
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 100%;
  padding: 0 8px;
`;

// --- Main Component ---

const TabBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { id: "calendar", label: "캘린더", icon: Calendar, path: "/calendar" },
    { id: "home", label: "홈", icon: Home, path: "/" },
    { id: "account", label: "내 계정", icon: User, path: "/account" },
  ];

  return (
    <TabBarContainer>
      <TabList>
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            isActive={location.pathname === tab.path}
            tab={tab}
            onClick={() => navigate(tab.path)}
          />
        ))}
      </TabList>
    </TabBarContainer>
  );
};

export default TabBar;
