import { Modal, Space } from "antd";
import React from "react";

const ModalHistory = ({ visible, onCancel }) => {
    return (
        <Modal
            title="Lịch sử thay đổi"
            open={visible}
            onCancel={onCancel}
            footer={null}
            width={500}
            destroyOnHidden
        >
            <div>lịch sử</div>
        </Modal>
    );
};

export default ModalHistory;
