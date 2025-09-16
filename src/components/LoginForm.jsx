import { LockOutlined, UserOutlined, GoogleOutlined } from "@ant-design/icons";
import { Button, Form, Input, message } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../services/api";

const LoginForm = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await apiService.login({
                account: values.account,
                password: values.password,
            });

            console.log("Login response:", response);

            // Store token if provided
            if (response.token) {
                localStorage.setItem("token", response.token);
            }

            message.success("Đăng nhập thành công!");

            // Navigate to permission page after successful login
            navigate("/permission");
        } catch (error) {
            console.error("Login error:", error);
            message.error(
                "Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        message.info("Tính năng đăng nhập Google sẽ được phát triển sau!");
    };

    return (
        <Form
            name="login"
            initialValues={{ remember: true }}
            style={{ maxWidth: 360, margin: "0 auto" }}
            onFinish={onFinish}
        >
            <Form.Item
                name="account"
                rules={[
                    { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                ]}
            >
                <Input prefix={<UserOutlined />} placeholder="Tên đăng nhập" />
            </Form.Item>
            <Form.Item
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
            >
                <Input
                    prefix={<LockOutlined />}
                    type="password"
                    placeholder="Mật khẩu"
                />
            </Form.Item>
            <Form.Item>
                <Button
                    block
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                >
                    Đăng nhập
                </Button>
            </Form.Item>
            <Form.Item>
                <Button
                    block
                    icon={<GoogleOutlined />}
                    iconPosition="end"
                    onClick={handleGoogleLogin}
                >
                    Đăng nhập với Google
                </Button>
            </Form.Item>
        </Form>
    );
};

export default LoginForm;
