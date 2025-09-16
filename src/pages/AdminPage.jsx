import { CloseOutlined, LoadingOutlined } from "@ant-design/icons";
import { Space, Tag, Typography } from "antd";
import CreatableSelect from "react-select/creatable";

const AdminPage = () => {
    const loadingDeleteAccount = false;
    const loadingCreateAccount = false;
    const loading = loadingCreateAccount || loadingDeleteAccount;
    return (
        <Space
            direction="vertical"
            size="small"
            style={{ width: 500, paddingTop: 64, margin: "0 auto" }}
        >
            <Typography.Title
                level={5}
                style={{
                    margin: 0,
                    marginBottom: 8,
                    textAlign: "left",
                }}
            >
                Danh sách tài khoản: {loading && <LoadingOutlined />}
            </Typography.Title>
            <CreatableSelect
                options={[]}
                value={null}
                isLoading={loadingCreateAccount}
                placeholder={"Thêm tài khoản"}
                onChange={(newValue) => {
                    console.log(newValue);
                    if (!!newValue?.__isNew__) {
                        // case thêm mới => gọi api tạo
                    }
                }}
            />
            <div
                style={{
                    borderRadius: 12,
                    border: "1px solid #ddd",
                    flex: 1,
                    padding: 8,
                    width: "100%",
                    marginTop: 8,
                    overflow: "scroll",
                }}
            >
                {mock_list_api
                    .sort((a, b) => a.localeCompare(b))
                    .map((api, idx) => {
                        return (
                            <Tag
                                style={{
                                    margin: "2px",
                                    display: "block",
                                    width: "fit-content",
                                }}
                                key={idx}
                                closeIcon={<CloseOutlined />}
                                onClose={() => {}}
                            >
                                {api}
                            </Tag>
                        );
                    })}
            </div>
        </Space>
    );
};

export default AdminPage;

let mock_list_api = [
    "sc_stores@gmail.com",
    "op_connector_channels@gmail.com",
    "sc_sale_channel_categories@gmail.com",
    "scStatisticScProducts@gmail.com",
    "ScGetSmeProducts@gmail.com",
    "sc_store_product_sync@gmail.com",
    "sme_warehouses@gmail.com",
    "sme_catalog_product@gmail.com",
    "sme_catalog_product_aggregate@gmail.com",
    "mktGetCampaignByVariant@gmail.com",
    "ScTags@gmail.com",
    "sme_catalog_photo_frames@gmail.com",
    "sme_catalog_product_variant_by_pk@gmail.com",
    "sme_catalog_inventories@gmail.com",
    "sme_catalog_product_by_pk@gmail.com",
    "sc_product_variant@gmail.com",
    "sc_product@gmail.com",
    "scListPrefixName@gmail.com",
];
