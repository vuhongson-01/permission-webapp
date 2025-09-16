import { LogoutOutlined } from "@ant-design/icons";
import { Button, Flex, Layout, message } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import apiService from "../services/api";

const { Header: AntdHeader } = Layout;

const Header = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = async () => {
        try {
            await apiService.logout();
            logout();
            message.success("Đăng xuất thành công!");
            navigate("/login");
        } catch (error) {
            console.error("Logout error:", error);
            // Even if API call fails, clear local auth
            logout();
            navigate("/login");
        }
    };

    return (
        <AntdHeader
            style={{
                height: 40,
                lineHeight: "40px",
                position: "fixed",
                top: 0,
                zIndex: 10,
                width: "100%",
            }}
        >
            <Flex justify="space-between" align="center">
                <Flex align="center" gap={24}>
                    <strong
                        style={{ color: "#fff", cursor: "pointer" }}
                        onClick={() => navigate("/permission")}
                    >
                        Permission Management
                    </strong>
                </Flex>
                <Flex gap={16} align="center">
                    <strong
                        style={{ color: "#fff", cursor: "pointer" }}
                        onClick={() => navigate("/admin")}
                    >
                        username
                    </strong>
                    <Button
                        color="geekblue"
                        variant="filled"
                        icon={<LogoutOutlined />}
                        iconPosition="end"
                        size="small"
                        onClick={handleLogout}
                    >
                        Logout
                    </Button>
                </Flex>
            </Flex>
        </AntdHeader>
    );
};

export default Header;
