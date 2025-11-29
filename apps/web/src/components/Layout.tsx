import { Outlet } from "react-router-dom";
import TabBar from "./bottom-tab-bar/BottomTabBar";

const Layout = () => {
  return (
    <>
      <Outlet />
      <TabBar />
    </>
  );
};

export default Layout;
