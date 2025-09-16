import { Button, Form, Input, Modal, Space, message } from "antd";
import { useCallback, useState } from "react";
import apiService from "../services/api";

export const CREATE_CATEGORY = "CREATE_CATEGORY";
export const CREATE_GROUP = "CREATE_GROUP";
export const CREATE_PERMISSION = "CREATE_PERMISSION";

const ModalCreate = ({ visible, onCancel, data, onSuccess }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            let response;

            switch (data?.type) {
                case CREATE_CATEGORY:
                    response = await apiService.createCategory({
                        categoryName: values.categoryName,
                        categoryCode: values.categoryCode,
                    });
                    message.success("Tạo danh mục quyền thành công!");
                    break;

                case CREATE_GROUP:
                    response = await apiService.createGroup({
                        categoryCode: data.categoryCode,
                        categoryName: data.categoryName,
                        groupName: values.groupName,
                        groupCode: values.groupCode,
                    });
                    message.success("Tạo nhóm quyền thành công!");
                    break;

                case CREATE_PERMISSION:
                    response = await apiService.createPermission({
                        categoryCode: data.categoryCode,
                        categoryName: data.categoryName,
                        groupCode: data.groupCode,
                        groupName: data.groupName,
                        name: values.permissionName,
                        code: values.permissionCode,
                    });
                    message.success("Tạo quyền thành công!");
                    break;

                default:
                    throw new Error("Unknown form type");
            }

            console.log("API Response:", response);
            form.resetFields();
            onCancel();

            // Call onSuccess callback to refresh data
            if (onSuccess) {
                onSuccess();
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            message.error("Có lỗi xảy ra khi tạo dữ liệu!");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        onCancel();
    };

    const renderCategoryForm = useCallback(
        () => (
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item
                    label="Tên danh mục"
                    name="categoryName"
                    rules={[
                        {
                            required: true,
                            message: "Vui lòng nhập tên danh mục!",
                        },
                    ]}
                >
                    <Input placeholder="Nhập tên danh mục" />
                </Form.Item>
                <Form.Item
                    label="Code danh mục"
                    name="categoryCode"
                    rules={[
                        {
                            required: true,
                            message: "Vui lòng nhập code danh mục!",
                        },
                    ]}
                >
                    <Input placeholder="Nhập code danh mục" />
                </Form.Item>
            </Form>
        ),
        []
    );

    const renderGroupForm = useCallback(
        () => (
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item label="Tên danh mục">
                    <Input value={data?.categoryName} disabled />
                </Form.Item>
                <Form.Item label="Code danh mục">
                    <Input value={data?.categoryCode} disabled />
                </Form.Item>
                <Form.Item
                    label="Tên nhóm quyền"
                    name="groupName"
                    rules={[
                        {
                            required: true,
                            message: "Vui lòng nhập tên nhóm quyền!",
                        },
                    ]}
                >
                    <Input placeholder="Nhập tên nhóm quyền" />
                </Form.Item>
                <Form.Item
                    label="Code nhóm quyền"
                    name="groupCode"
                    rules={[
                        {
                            required: true,
                            message: "Vui lòng nhập code nhóm quyền!",
                        },
                    ]}
                >
                    <Input placeholder="Nhập code nhóm quyền" />
                </Form.Item>
            </Form>
        ),
        [data]
    );

    const renderPermissionForm = useCallback(
        () => (
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Form.Item label="Tên danh mục">
                    <Input value={data?.categoryName} disabled />
                </Form.Item>
                <Form.Item label="Code danh mục">
                    <Input value={data?.categoryCode} disabled />
                </Form.Item>
                <Form.Item label="Tên nhóm quyền">
                    <Input value={data?.groupName} disabled />
                </Form.Item>
                <Form.Item label="Code nhóm quyền">
                    <Input value={data?.groupCode} disabled />
                </Form.Item>
                <Form.Item
                    label="Tên quyền"
                    name="permissionName"
                    rules={[
                        { required: true, message: "Vui lòng nhập tên quyền!" },
                    ]}
                >
                    <Input placeholder="Nhập tên quyền" />
                </Form.Item>
                <Form.Item
                    label="Code quyền"
                    name="permissionCode"
                    rules={[
                        {
                            required: true,
                            message: "Vui lòng nhập code quyền!",
                        },
                    ]}
                >
                    <Input placeholder="Nhập code quyền" />
                </Form.Item>
            </Form>
        ),
        [data]
    );

    const getModalConfig = () => {
        switch (data?.type) {
            case CREATE_CATEGORY:
                return {
                    title: "Thêm danh mục quyền",
                    content: renderCategoryForm(),
                    width: 500,
                };
            case CREATE_GROUP:
                return {
                    title: "Thêm nhóm quyền",
                    content: renderGroupForm(),
                    width: 500,
                };
            case CREATE_PERMISSION:
                return {
                    title: "Thêm quyền",
                    content: renderPermissionForm(),
                    width: 500,
                };
            default:
                return {
                    title: "Thêm danh mục quyền",
                    content: renderCategoryForm(),
                    width: 500,
                };
        }
    };

    const modalConfig = getModalConfig();

    return (
        <Modal
            title={modalConfig.title}
            open={visible}
            onCancel={handleCancel}
            footer={null}
            width={modalConfig.width}
            destroyOnHidden
        >
            {modalConfig.content}
            <div style={{ textAlign: "right", marginTop: 24 }}>
                <Space>
                    <Button onClick={handleCancel}>Huỷ</Button>
                    <Button
                        type="primary"
                        loading={loading}
                        onClick={() => form.submit()}
                    >
                        Lưu
                    </Button>
                </Space>
            </div>
        </Modal>
    );
};

export default ModalCreate;
