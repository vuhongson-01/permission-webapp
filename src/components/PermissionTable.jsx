import {
    CloseOutlined,
    HistoryOutlined,
    PlusOutlined,
} from "@ant-design/icons";
import {
    Button,
    Card,
    Col,
    Flex,
    Input,
    Layout,
    Menu,
    Row,
    Space,
    Tag,
    Typography,
} from "antd";
import { useMemo, useState } from "react";
import { AaIcon, AbIcon } from "./Icon";
import ModalCreate, {
    CREATE_CATEGORY,
    CREATE_GROUP,
    CREATE_PERMISSION,
} from "./ModalCreate";
import CreatableSelect from "react-select/creatable";
import ModalHistory from "./ModalHistory";

const { Paragraph } = Typography;
const { Content, Sider } = Layout;

const getCategory = (filteredMock) => {
    const mapCategory = {};
    const mapGroup = {};
    const mapPermission = {};

    for (let item of filteredMock) {
        mapCategory[item.categoryCode] = {
            code: item.categoryCode,
            name: item.categoryName,
        };

        mapGroup[item.groupCode] = {
            code: item.groupCode,
            name: item.groupName,
            categoryCode: item.categoryCode,
        };

        mapPermission[item.code] = {
            code: item.code,
            name: item.name,
            groupCode: item.groupCode,
        };
    }

    const category = Object.values(mapCategory).map((item, idx) => ({
        ...item,
        id: idx,
    }));

    const group = Object.values(mapGroup).map((item, idx) => ({
        ...item,
        id: idx,
    }));

    const permission = Object.values(mapPermission).map((item, idx) => ({
        ...item,
        id: idx,
    }));

    return [category, group, permission];
};

// Search function with case sensitivity and whole word matching
const filterMockData = (data, searchTerm, matchCase, matchWholeWord) => {
    if (!searchTerm.trim()) {
        return data;
    }

    const searchValue = matchCase ? searchTerm : searchTerm.toLowerCase();

    return data.filter((item) => {
        const searchableFields = [
            item.categoryName,
            item.categoryCode,
            item.groupName,
            item.groupCode,
            item.name,
            item.code,
        ];

        return searchableFields.some((field) => {
            const fieldValue = matchCase ? field : field.toLowerCase();

            if (matchWholeWord) {
                // Split by spaces and check if any word matches exactly
                const words = fieldValue.split(/\s+/);
                const searchWords = searchValue.split(/\s+/);

                return searchWords.every((searchWord) =>
                    words.some((word) => word === searchWord)
                );
            } else {
                // Simple substring matching
                return fieldValue.includes(searchValue);
            }
        });
    });
};

const selected_color = "#ffe0a7";
const PermissionTable = () => {
    const [categorySelected, setCategorySelected] = useState(null);
    const [groupSelected, setGroupSelected] = useState(null);
    const [permissionSelected, setPermissionSelected] = useState(null);
    const [matchCase, setMatchCase] = useState(false);
    const [matchWholeWord, setMatchWholeWord] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [openModalCreate, setOpenModalCreate] = useState("");
    // Filter mock data based on search criteria
    const [categoryMatched, groupMatched, permissionMatched] = useMemo(() => {
        return getCategory(
            filterMockData(mock, searchTerm, matchCase, matchWholeWord)
        );
    }, [searchTerm, matchCase, matchWholeWord]);

    const [category, group, permission] = useMemo(() => {
        const [c, g, p] = getCategory(mock);
        console.log(c, g, p);

        // Only set category selected if it exists in filtered results
        if (
            c.length > 0 &&
            (!categorySelected ||
                !c.find((cat) => cat.code === categorySelected.code))
        ) {
            setCategorySelected(c[0]);
        } else if (c.length === 0) {
            setCategorySelected(null);
        }
        return [c, g, p];
    }, [categorySelected]);

    const currentGroup = group.filter(
        (g) => g.categoryCode == categorySelected?.code
    );

    return (
        <Layout>
            <Sider
                width={260}
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    paddingTop: 60,
                    zIndex: 1,
                    overflow: "scroll",
                    background: "#fff",
                }}
            >
                <Menu
                    mode="inline"
                    defaultSelectedKeys={[categorySelected?.id + ""]}
                    style={{
                        borderInlineEnd: 0,
                        textAlign: "left",
                        fontWeight: 600,
                    }}
                    onSelect={(item) => {
                        setCategorySelected(
                            category.find((c) => c.id == item.key)
                        );
                        setGroupSelected(null);
                        setPermissionSelected(null);
                    }}
                    items={category.map((c) => {
                        return {
                            label: c.name,
                            key: c.id,
                            extra: (
                                <Button
                                    icon={<PlusOutlined />}
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenModalCreate({
                                            type: CREATE_GROUP,
                                            categoryName: c.name,
                                            categoryCode: c.code,
                                        });
                                    }}
                                />
                            ),
                        };
                    })}
                />
                <Button
                    variant="dashed"
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={() => {
                        setOpenModalCreate({ type: CREATE_CATEGORY });
                    }}
                    style={{
                        margin: "0 16px",
                        width: "-webkit-fill-available",
                    }}
                />
            </Sider>
            <Content
                style={{
                    padding: 24,
                    margin: 0,
                    minHeight: 280,
                    textAlign: "left",
                    paddingLeft: 284,
                    paddingRight: 424,
                    paddingTop: 24,
                }}
            >
                <Flex gap={4}>
                    <Input.Search
                        placeholder="Search permissions..."
                        variant="filled"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        allowClear
                    />
                    <Button
                        icon={<AaIcon />}
                        onClick={() => {
                            setMatchCase(!matchCase);
                        }}
                        color="primary"
                        variant={!matchCase ? "outlined" : "solid"}
                        title="Match case"
                    />
                    <Button
                        icon={<AbIcon />}
                        onClick={() => {
                            setMatchWholeWord(!matchWholeWord);
                        }}
                        color="primary"
                        variant={!matchWholeWord ? "outlined" : "solid"}
                        title="Match whole word"
                    />
                </Flex>
                <Space
                    direction="vertical"
                    style={{ width: "100%", marginTop: 16 }}
                    size={"middle"}
                >
                    {currentGroup.map((g, idx) => {
                        const _permission = permission.filter(
                            (p) => p.groupCode == g.code
                        );
                        return (
                            <Card
                                key={idx}
                                title={
                                    <span
                                        onClick={() => {
                                            setGroupSelected(g);
                                            setPermissionSelected(null);
                                        }}
                                        style={{ cursor: "pointer" }}
                                    >
                                        {g.name}
                                    </span>
                                }
                                extra={
                                    <Button
                                        icon={<PlusOutlined />}
                                        size="small"
                                        onClick={() => {
                                            setOpenModalCreate({
                                                type: CREATE_PERMISSION,
                                                categoryName:
                                                    categorySelected.name,
                                                categoryCode:
                                                    categorySelected.code,
                                                groupName: g.name,
                                                groupCode: g.code,
                                            });
                                        }}
                                    />
                                }
                                styles={{
                                    header: {
                                        padding: "0 16px",
                                        background:
                                            groupSelected?.code == g.code
                                                ? selected_color
                                                : "#fff",
                                        minHeight: "40px",
                                    },
                                    body: { padding: "4px 16px" },
                                }}
                                variant="borderless"
                            >
                                <Row gutter={16} style={{ margin: 0 }}>
                                    {_permission.map((p, index) => {
                                        return (
                                            <Col
                                                key={index}
                                                span={6}
                                                style={{
                                                    padding: "4px 8px",
                                                    borderRadius: 8,
                                                    background:
                                                        permissionSelected?.code ==
                                                        p.code
                                                            ? selected_color
                                                            : "#fff",
                                                    cursor: "pointer",
                                                    lineHeight: "18px",
                                                }}
                                                onClick={() => {
                                                    setPermissionSelected(p);
                                                    setGroupSelected(g);
                                                }}
                                            >
                                                {p.name}
                                            </Col>
                                        );
                                    })}
                                </Row>
                            </Card>
                        );
                    })}
                </Space>
            </Content>
            <Sider
                width={400}
                style={{
                    background: "#fff",
                    textAlign: "left",
                    color: "#212121",
                    padding: "16px",
                    position: "fixed",
                    top: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 1,
                    height: "100vh",
                    paddingTop: 60,
                    overflow: "scroll",
                }}
            >
                <Flex
                    size={"middle"}
                    vertical
                    style={{ width: "100%" }}
                    gap={12}
                >
                    {!!permissionSelected ? (
                        <Button
                            style={{ width: 100, marginLeft: "auto" }}
                            type="primary"
                        >
                            Lưu
                        </Button>
                    ) : (
                        <div style={{ height: 32 }} />
                    )}
                    <PermissionUnit
                        unit={categorySelected}
                        label={"Danh mục"}
                    />
                    <PermissionUnit unit={groupSelected} label={"Nhóm quyền"} />
                    <PermissionUnit
                        unit={permissionSelected}
                        label={"Quyền chi tiết"}
                    />
                    {!!permissionSelected && <APIUnit />}
                </Flex>
            </Sider>
            <ModalCreate
                onCancel={() => {
                    setOpenModalCreate(null);
                }}
                data={openModalCreate}
                visible={!!openModalCreate}
            />
        </Layout>
    );
};

const PermissionUnit = ({ unit, label }) => {
    const [openHistory, setOpenHistory] = useState(false);
    return (
        <div>
            <Typography.Title level={5} style={{ margin: 0 }}>
                {label}:
                <Button
                    icon={<HistoryOutlined />}
                    onClick={(e) => {
                        e.stopPropagation();
                        setOpenHistory(true);
                    }}
                    size="small"
                />
            </Typography.Title>
            <Paragraph copyable={!!unit} style={{ margin: 4, fontSize: 16 }}>
                {unit?.name}
            </Paragraph>
            <Paragraph copyable={!!unit} style={{ margin: 4, fontSize: 16 }}>
                {unit?.code}
            </Paragraph>
            <ModalHistory
                onCancel={() => {
                    setOpenHistory(false);
                }}
                visible={openHistory}
            />
        </div>
    );
};

const APIUnit = () => {
    const [optionAPIs, setOptionAPIs] = useState(
        mock_list_api.map((api, idx) => ({
            value: idx,
            label: api,
            id: idx + 1,
        }))
    );
    const loadingLoadAPI = false;
    const loadingCreateAPI = false;

    return (
        <Flex vertical>
            <Typography.Title level={5} style={{ margin: 0, marginBottom: 8 }}>
                Danh sách API:
            </Typography.Title>
            <CreatableSelect
                options={optionAPIs}
                styles={{}}
                value={null}
                isLoading={loadingCreateAPI || loadingLoadAPI}
                placeholder={"Thêm API"}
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
        </Flex>
    );
};
export default PermissionTable;

let mock = [
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_create",
        groupCode: "group_product_store_create",
        groupName: "Thêm mới sản phẩm sàn",
        id: 25297,
        name: "Thêm mới sản phẩm sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_list_draft_view",
        groupCode: "group_product_store_list_draft",
        groupName: "Lưu nháp trên UpS",
        id: 25298,
        name: "Xem danh sách lưu nháp trên UpS",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_draft_detail",
        groupCode: "group_product_store_draft_detail",
        groupName: "Chi tiết sản phẩm lưu nháp",
        id: 25299,
        name: "Xem chi tiết sản phẩm lưu nháp",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_draft_edit",
        groupCode: "group_product_store_draft_detail",
        groupName: "Chi tiết sản phẩm lưu nháp",
        id: 25300,
        name: "Cập nhật sản phẩm lưu nháp",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_list_draft_action",
        groupCode: "group_product_store_list_draft",
        groupName: "Lưu nháp trên UpS",
        id: 25301,
        name: "Các thao tác thuộc màn lưu nháp",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_stock_view",
        groupCode: "group_product_store_stock_tracking",
        groupName: "Lịch sử đẩy tồn",
        id: 25302,
        name: "Lịch sử đẩy tồn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_stock_delete",
        groupCode: "group_product_store_stock_tracking",
        groupName: "Lịch sử đẩy tồn",
        id: 25303,
        name: "Xóa lịch sử",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_view",
        groupCode: "group_product_store_list",
        groupName: "Danh sách sản phẩm sàn",
        id: 25304,
        name: "Xem danh sách sản phẩm sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_detail",
        groupCode: "group_product_store_detail",
        groupName: "Cập nhật sản phẩm sàn",
        id: 25305,
        name: "Xem chi tiết sản phẩm sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_edit",
        groupCode: "group_product_store_detail",
        groupName: "Cập nhật sản phẩm sàn",
        id: 25306,
        name: "Cập nhật sản phẩm sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_clone",
        groupCode: "group_product_store_list",
        groupName: "Danh sách sản phẩm sàn",
        id: 25307,
        name: "Sao chép sản phẩm",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_remove",
        groupCode: "group_product_store_list",
        groupName: "Danh sách sản phẩm sàn",
        id: 25308,
        name: "Xóa sản phẩm sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_action",
        groupCode: "group_product_store_list",
        groupName: "Danh sách sản phẩm sàn",
        id: 25309,
        name: "Các thao tác thuộc màn danh sách",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_create_sme_product",
        groupCode: "group_product_store_list",
        groupName: "Danh sách sản phẩm sàn",
        id: 25310,
        name: "Tạo sản phẩm kho từ sàn",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_connect",
        groupCode: "group_product_connect",
        groupName: "Liên kết",
        id: 25311,
        name: "Liên kết sản phẩm",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_variant_connect",
        groupCode: "group_product_connect",
        groupName: "Liên kết",
        id: 25312,
        name: "Liên kết hàng hóa",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_connect_view",
        groupCode: "group_product_connect",
        groupName: "Liên kết",
        id: 25313,
        name: "Xem liên kết",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_sync_view",
        groupCode: "group_product_store_sync",
        groupName: "Quản lý đồng bộ",
        id: 25314,
        name: "Xem danh sách quản lý",
    },
    {
        categoryCode: "category_product_store_service",
        categoryName: "Quản lý sàn",
        code: "product_store_sync_up",
        groupCode: "group_product_store_sync",
        groupName: "Quản lý đồng bộ",
        id: 25315,
        name: "Đồng bộ",
    },
    {
        categoryCode: "category_marketing_service",
        categoryName: "E - Marketing",
        code: "marketing_list_view",
        groupCode: "group_marketing_campaign",
        groupName: "Chương trình khuyến mãi",
        id: 25316,
        name: "Danh sách chương trình khuyến mại",
    },
    {
        categoryCode: "category_marketing_service",
        categoryName: "E - Marketing",
        code: "marketing_list_update",
        groupCode: "group_marketing_campaign",
        groupName: "Chương trình khuyến mãi",
        id: 25317,
        name: "Thao tác chương trình",
    },
    {
        categoryCode: "category_marketing_service",
        categoryName: "E - Marketing",
        code: "marketing_list_approved",
        groupCode: "group_marketing_campaign",
        groupName: "Chương trình khuyến mãi",
        id: 25318,
        name: "Duyệt chương trình",
    },
    {
        categoryCode: "category_warning_price_service",
        categoryName: "Chương trình khuyến mãi",
        code: "warning_price_view",
        groupCode: "group_warning_price",
        groupName: "Cảnh báo giá",
        id: 25319,
        name: "Xem cảnh báo",
    },
    {
        categoryCode: "category_warning_price_service",
        categoryName: "Chương trình khuyến mãi",
        code: "warning_price_config",
        groupCode: "group_warning_price",
        groupName: "Cảnh báo giá",
        id: 25320,
        name: "Thiết lập gian hàng",
    },
    {
        categoryCode: "category_warning_price_service",
        categoryName: "Chương trình khuyến mãi",
        code: "warning_price_update_final_price",
        groupCode: "group_warning_price",
        groupName: "Cảnh báo giá",
        id: 25321,
        name: "Cập nhật giá cuối",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_image_edit",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25322,
        name: "Chỉnh sửa khung ảnh sản phẩm",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_image_view",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25323,
        name: "Danh sách khung ảnh",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_image_action",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25324,
        name: "Các thao tác màn danh sách khung ảnh",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_schedule_create",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25325,
        name: "Thêm khung ảnh sản phẩm",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_schedule_view",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25326,
        name: "Lập lịch áp khung",
    },
    {
        categoryCode: "category_frame_image__service",
        categoryName: "Quản lý khung ảnh mẫu",
        code: "frame_schedule_action",
        groupCode: "group_frame_image",
        groupName: "Quản lý khung ảnh sản phẩm",
        id: 25327,
        name: "Các thao tác lịch áp khung",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_auto_reply_rating",
        groupCode: "group_customer_config_rate",
        groupName: "Cài đặt trả lời đánh giá",
        id: 25328,
        name: "Thêm/Cập nhật mẫu đánh giá",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_auto_reply_rating_setting",
        groupCode: "group_customer_config_rate",
        groupName: "Cài đặt trả lời đánh giá",
        id: 25329,
        name: "Cài đặt đánh giá tự động",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_customer_info_view",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25330,
        name: "Xem danh sách khách hàng",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_customer_info_update",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25331,
        name: "Cập nhật thông tin khách hàng",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_customer_info_create",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25332,
        name: "Thêm khách hàng",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_customer_info_export",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25333,
        name: "Xuất file khách hàng",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25334,
        name: "Xem danh sách trò chuyện",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_customer_tags_update",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25335,
        name: "Cập nhật tag hàng loạt",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_rating_view",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25336,
        name: "Xem danh sách đánh giá (bao gồm Tải lại)",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_rating_update",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25337,
        name: "Trả lời đánh giá",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_show_user_info",
        groupCode: "group_customer_info",
        groupName: "Thông tin khách hàng",
        id: 25338,
        name: "Xem thông tin khách hàng",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_action",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25339,
        name: "Các thao tác ở màn danh sách trò chuyện",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_label_create",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25340,
        name: "Thêm mới tag",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_setting",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25341,
        name: "Cài đặt tin nhắn nhanh",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_report",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25342,
        name: "Báo cáo",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_store_connect",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25343,
        name: "Xem danh sách gian hàng kết nối",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_chat_store_create",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25344,
        name: "Thêm gian hàng chat",
    },
    {
        categoryCode: "category_customer_service",
        categoryName: "Chăm sóc khách hàng",
        code: "customer_service_remider_setting",
        groupCode: "group_customer_chat",
        groupName: "Trò chuyện",
        id: 25345,
        name: "Cấu hình lời nhắc tự động",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_view",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25346,
        name: "Xem chi tiết đơn hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_add_gift",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25347,
        name: "Thêm quà tặng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_product_connect_to_order",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25348,
        name: "Liên kết đơn hàng với sản phẩm kho",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_provider_outbound_recreate",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25349,
        name: "Đẩy lại đơn (đối với gian dùng fulfillment Provider)",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_provider_outbound_cancel",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25350,
        name: "Hủy OR",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_change_warehouse",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25351,
        name: "Sửa kho vật lý",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_auto_select_sme_warehouse",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25352,
        name: "Điều phối đơn hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_create_logistic_order",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25353,
        name: "Đẩy đơn sang ĐVVC",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_edit_order",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25354,
        name: "Sửa đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_update_expiry",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25355,
        name: "Đổi hạn sử dụng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_add_tag",
        groupCode: "group_order_detail",
        groupName: "Chi tiết đơn",
        id: 25356,
        name: "Thêm, xoá tag",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_detail_edit_order_view",
        groupCode: "group_order_edit_order_from_web",
        groupName: "Sửa đơn từ sàn",
        id: 25357,
        name: "Sửa đơn từ sàn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_view",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25358,
        name: "Xem danh sách đơn xử lý hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_order_prepare_multiple",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25359,
        name: "Chuẩn bị hàng hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_ticket_print_multiple",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25360,
        name: "In các loại phiếu hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_retry_package_multiple",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25361,
        name: "Xử lý tồn hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_ready_to_ship_multiple",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25362,
        name: "Sẵn sàng giao hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_export_package_multiple",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25363,
        name: "Xuất kiện hàng hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_batch_reload_shipment",
        groupCode: "group_order_multiple",
        groupName: "Xử lý hàng loạt",
        id: 25364,
        name: "Tải thông tin lấy hàng hàng loạt",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_history_view",
        groupCode: "group_order_list_history",
        groupName: "Lịch sử",
        id: 25365,
        name: "Lịch sử",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_view_reload",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25366,
        name: "Xem danh sách đơn hàng (Bao gồm cả quyền tải lại đơn hàng)",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_export",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25367,
        name: "Xuất đơn hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_prepare",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25368,
        name: "Thao tác Chuẩn bị hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_ready_to_ship",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25369,
        name: "Thao tác Sẵn sàng giao",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_update_note",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25370,
        name: "Thêm ghi chú người bán",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_print_ticket",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25371,
        name: "In các loại phiếu",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_after_sale_order",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25372,
        name: "Tạo đơn sau bán hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_cancel",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25373,
        name: "Hủy đơn thủ công",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_ship",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25374,
        name: "Giao hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_retry_ship",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25375,
        name: "Thao tác Tìm lại tài xế",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_handle_cancel",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25376,
        name: "Xác nhận hủy",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_order_reload_shipment",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25377,
        name: "Tải thông tin lấy hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_retry_warehouse",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25378,
        name: "Đẩy lại đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_auto_link",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25379,
        name: "Tự động liên kết đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_approve_order",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25380,
        name: "Duyệt đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_edit_order",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25381,
        name: "Sửa đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_create_logistic_order",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25382,
        name: "Đẩy đơn sang ĐVVC",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_add_tag",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25383,
        name: "Thêm, xoá tag",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_list_process_warning_not_packed",
        groupCode: "group_order_list",
        groupName: "Danh sách đơn",
        id: 25384,
        name: "Xác nhận xử lý",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "refund_order_list_view",
        groupCode: "group_order_refund",
        groupName: "Xử lý trả hàng",
        id: 25385,
        name: "Xem danh sách xử lý trả hàng (Bao gồm tải lại)",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "refund_order_detail_view",
        groupCode: "group_order_refund",
        groupName: "Xử lý trả hàng",
        id: 25386,
        name: "Xem chi tiết trả hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "refund_order_import_warehouse",
        groupCode: "group_order_refund",
        groupName: "Xử lý trả hàng",
        id: 25387,
        name: "Xử lý trả hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "refund_order_export_file",
        groupCode: "group_order_refund",
        groupName: "Xử lý trả hàng",
        id: 25388,
        name: "Xuất file đơn trả hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_return_list_view",
        groupCode: "group_order_return",
        groupName: "Trả hàng/Hoàn tiền",
        id: 25389,
        name: "Xem danh sách đơn trả hàng/Hoàn tiền",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_return_list_add_note",
        groupCode: "group_order_return",
        groupName: "Trả hàng/Hoàn tiền",
        id: 25390,
        name: "Bổ sung nguyên nhân",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_return_list_export_order",
        groupCode: "group_order_return",
        groupName: "Trả hàng/Hoàn tiền",
        id: 25391,
        name: "Xuất file trả hàng hoàn tiền",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_scan_delivery_view",
        groupCode: "group_order_scan",
        groupName: "Quét đơn hàng",
        id: 25392,
        name: "Quét giao hàng",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_scan_packing_view",
        groupCode: "group_order_scan",
        groupName: "Quét đơn hàng",
        id: 25393,
        name: "Quét đóng gói",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_approved",
        groupCode: "group_order_approved",
        groupName: "Duyệt đơn",
        id: 25394,
        name: "Duyệt đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_list_view",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25395,
        name: "Xem danh sách",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_create_manual",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25396,
        name: "Tạo đơn thủ công",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_export_file",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25397,
        name: "Xuất file đơn của tôi",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_order_detail_view",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25398,
        name: "Xem chi tiết đơn của tôi",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_order_cancel",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25399,
        name: "Hủy đơn",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_sales_person_order_add_note",
        groupCode: "group_order_sales_person",
        groupName: "Đơn của tôi",
        id: 25400,
        name: "Thêm ghi chú",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_pickup_view",
        groupCode: "order_session_pickup",
        groupName: "Xử lý theo danh sách",
        id: 25401,
        name: "Xem danh sách xử lý",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_pickup_create",
        groupCode: "order_session_pickup",
        groupName: "Xử lý theo danh sách",
        id: 25402,
        name: "Tạo danh sách xử lý",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_pickup_actions",
        groupCode: "order_session_pickup",
        groupName: "Xử lý theo danh sách",
        id: 25403,
        name: "Thao tác với danh sách xử lý",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_handover_view",
        groupCode: "order_session_handover",
        groupName: "Phiên bàn giao",
        id: 25404,
        name: "Xem danh sách phiên bàn giao",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_handover_create",
        groupCode: "order_session_handover",
        groupName: "Phiên bàn giao",
        id: 25405,
        name: "Tạo phiên giao",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_handover_actions",
        groupCode: "order_session_handover",
        groupName: "Phiên bàn giao",
        id: 25406,
        name: "Thao tác với phiên giao",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_received_create",
        groupCode: "order_session_handover",
        groupName: "Phiên bàn giao",
        id: 25407,
        name: "Tạo phiên nhận",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_session_received_actions",
        groupCode: "order_session_handover",
        groupName: "Phiên bàn giao",
        id: 25408,
        name: "Thao tác với phiên nhận",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_gift_giving_rule_actions",
        groupCode: "order_gift_giving_rule",
        groupName: "Quy tắc tặng quà",
        id: 25409,
        name: "Thao tác với quy tắc tặng quà",
    },
    {
        categoryCode: "category_order_service",
        categoryName: "Quản lý đơn hàng",
        code: "order_gift_giving_rule_view",
        groupCode: "order_gift_giving_rule",
        groupName: "Quy tắc tặng quà",
        id: 25410,
        name: "Xem quy tắc tặng quà",
    },
    {
        categoryCode: "category_order_pos",
        categoryName: "Bán tại điểm",
        code: "order_pos",
        groupCode: "group_order_pos",
        groupName: "Bán tại điểm",
        id: 25411,
        name: "Bán tại điểm",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_inventory_view",
        groupCode: "group_product_inventory",
        groupName: "Kiểm kho",
        id: 25412,
        name: "Xem danh sách phiếu kiểm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_inventory_action",
        groupCode: "group_product_inventory",
        groupName: "Kiểm kho",
        id: 25413,
        name: "Thao tác kiểm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_inventory_detail",
        groupCode: "group_product_inventory",
        groupName: "Kiểm kho",
        id: 25414,
        name: "Xem chi tiết phiếu kiếm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_inventory_approve",
        groupCode: "group_product_inventory",
        groupName: "Kiểm kho",
        id: 25415,
        name: "Duyệt phiếu kiếm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_list_view",
        groupCode: "group_product_list",
        groupName: "Danh sách sản phẩm kho",
        id: 25416,
        name: "Xem danh sách sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_create_store_product",
        groupCode: "group_product_list",
        groupName: "Danh sách sản phẩm kho",
        id: 25417,
        name: "Tạo sản phẩm sàn từ sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_action",
        groupCode: "group_product_list",
        groupName: "Danh sách sản phẩm kho",
        id: 25418,
        name: "Các thao tác sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_detail",
        groupCode: "group_product_detail",
        groupName: "Chi tiết sản phẩm kho",
        id: 25419,
        name: "Xem chi tiết sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_new",
        groupCode: "group_product_list",
        groupName: "Danh sách sản phẩm kho",
        id: 25420,
        name: "Thêm sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_edit",
        groupCode: "group_product_list",
        groupName: "Danh sách sản phẩm kho",
        id: 25421,
        name: "Cập nhật sản phẩm kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_reserve_detail",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25422,
        name: "Chi tiết phiếu dự trữ",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_reserve_finish",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25423,
        name: "Kết thúc phiếu dự trữ",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_reserve_view",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25424,
        name: "Danh sách phiếu dự trữ",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_reserve_action",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25425,
        name: "Các thao tác phiếu dự trữ",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_view",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25426,
        name: "Xem danh sách tồn kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_detail",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25427,
        name: "Xem chi tiết sản phẩm phân loại",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_update_detail",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25428,
        name: "Cập nhật chi tiết sản phẩm phân loại",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_export",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25429,
        name: "Xuất file tồn kho - Lịch sử xuất file",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_warning_update",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25430,
        name: "Cập nhật cảnh báo tồn",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_price_update",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25431,
        name: "Cập nhật giá",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_stock_inventory_update",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25432,
        name: "Đẩy tồn",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "product_print_barcode",
        groupCode: "group_product_reserve",
        groupName: "Tồn kho",
        id: 25433,
        name: "In mã vạch",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_history_view",
        groupCode: "group_warehouse_bill_history",
        groupName: "Lịch sử thay đổi tồn",
        id: 25434,
        name: "Xem danh sách thay đổi",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_history_export",
        groupCode: "group_warehouse_bill_history",
        groupName: "Lịch sử thay đổi tồn",
        id: 25435,
        name: "Xuất file",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_view",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25436,
        name: "Xem phiếu xuất nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_out_action",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25437,
        name: "Thao tác với phiếu xuất kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_in_create",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25438,
        name: "Tạo phiếu nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_in_action",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25439,
        name: "Các thao tác phiếu nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_in_approve",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25440,
        name: "Duyệt phiếu nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_in_cancel",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25441,
        name: "Hoãn nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_in_confirm",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25442,
        name: "Nhập kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_view_kiotviet",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25443,
        name: "Xem danh sách Đơn đẩy sang KiotViet",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_bill_action_kiotviet",
        groupCode: "group_warehouse_bill",
        groupName: "Xuất nhập kho",
        id: 25444,
        name: "Các thao tác liên quan đến đẩy đơn sang KiotViet",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "po_bill_view",
        groupCode: "group_po_bill",
        groupName: "Đặt hàng",
        id: 25445,
        name: "Xem danh sách phiếu đặt hàng",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "po_bill_detail",
        groupCode: "group_po_bill",
        groupName: "Đặt hàng",
        id: 25446,
        name: "Xem chi tiết phiếu đặt hàng",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "po_bill_approve",
        groupCode: "group_po_bill",
        groupName: "Đặt hàng",
        id: 25447,
        name: "Duyệt phiếu đặt hàng",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "po_bill_actions",
        groupCode: "group_po_bill",
        groupName: "Đặt hàng",
        id: 25448,
        name: "Thêm/Tạo phiếu đặt hàng",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_routing_create",
        groupCode: "group_warehouse_routing",
        groupName: "Chuyển kho",
        id: 25449,
        name: "Thêm/Tạo phiếu chuyển kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_routing_action",
        groupCode: "group_warehouse_routing",
        groupName: "Chuyển kho",
        id: 25450,
        name: "Duyệt/Hủy phiếu chuyển kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_routing_view",
        groupCode: "group_warehouse_routing",
        groupName: "Chuyển kho",
        id: 25451,
        name: "Xem danh sách phiếu chuyển kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_routing_detail",
        groupCode: "group_warehouse_routing",
        groupName: "Chuyển kho",
        id: 25452,
        name: "Xem chi tiết phiếu chuyển kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_view",
        groupCode: "group_warehouse_list",
        groupName: "Danh sách kho",
        id: 25453,
        name: "Xem danh sách kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_action",
        groupCode: "group_warehouse_list",
        groupName: "Danh sách kho",
        id: 25454,
        name: "Thêm/Cập nhật danh sách kho",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_category_view",
        groupCode: "group_warehouse_category",
        groupName: "Danh mục sản phẩm kho",
        id: 25455,
        name: "Xem danh mục sản phẩm",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_category_action",
        groupCode: "group_warehouse_category",
        groupName: "Danh mục sản phẩm kho",
        id: 25456,
        name: "Thêm/Cập nhật/Xóa danh mục sản phẩm",
    },
    {
        categoryCode: "category_product_service",
        categoryName: "Quản lý kho",
        code: "warehouse_expire",
        groupCode: "group_warehouse_expire",
        groupName: "Quản lý hạn sử dụng",
        id: 25457,
        name: "Danh sách quản lý hạn sử dụng",
    },
    {
        categoryCode: "category_report",
        categoryName: "Phân tích",
        code: "report",
        groupCode: "group_report",
        groupName: "Báo cáo điều hành",
        id: 25458,
        name: "Xem báo cáo vận hành",
    },
    {
        categoryCode: "category_report",
        categoryName: "Phân tích",
        code: "report_fulfillment",
        groupCode: "group_report",
        groupName: "Báo cáo điều hành",
        id: 25459,
        name: "Theo dõi báo cáo fulfillment",
    },
    {
        categoryCode: "category_report",
        categoryName: "Phân tích",
        code: "report_management",
        groupCode: "group_report",
        groupName: "Báo cáo điều hành",
        id: 25460,
        name: "Xem báo cáo điều hành",
    },
    {
        categoryCode: "category_report",
        categoryName: "Phân tích",
        code: "report_management_action",
        groupCode: "group_report",
        groupName: "Báo cáo điều hành",
        id: 25461,
        name: "Các thao tác báo cáo điều hành",
    },
    {
        categoryCode: "category_report",
        categoryName: "Phân tích",
        code: "report_management_config",
        groupCode: "group_report",
        groupName: "Báo cáo điều hành",
        id: 25462,
        name: "Cấu hình báo cáo điều hành",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_cost_period_view",
        groupCode: "group_finance_cost",
        groupName: "Chi phí",
        id: 25463,
        name: "Xem danh sách chi phí",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_cost_period_crud",
        groupCode: "group_finance_cost",
        groupName: "Chi phí",
        id: 25464,
        name: "Thêm /Cập nhật/Sao chép chi phí",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_detail_order_view",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25465,
        name: "Xem chi tiết đơn bán hàng",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_order_manage_view",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25466,
        name: "Xem danh sách bán hàng",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_order_manage_export",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25467,
        name: "Xuất hoá đơn",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_order_update_customer",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25468,
        name: "Cập nhật thông tin khách hàng",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_order_cost_price_process",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25469,
        name: "Xem và thao tác về giá vốn tại màn đơn bán hàng",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_order_vat_rate_reload",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25470,
        name: "Màn danh sách - Cập nhật VAT",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_partner_invoice",
        groupCode: "group_finance_sell",
        groupName: "Bán hàng",
        id: 25471,
        name: "Hoá đơn đối tác",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_cost_price_manage_view",
        groupCode: "group_finance_cost_vat",
        groupName: "Giá vốn và VAT",
        id: 25472,
        name: "Xem danh sách Giá vốn",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_update_price_vat",
        groupCode: "group_finance_cost_vat",
        groupName: "Giá vốn và VAT",
        id: 25473,
        name: "Sửa giá và VAT",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_settlement_order_view",
        groupCode: "group_finance_settlement",
        groupName: "Đối soát",
        id: 25474,
        name: "Danh sách đối soát",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_settlement_order_export",
        groupCode: "group_finance_settlement",
        groupName: "Đối soát",
        id: 25475,
        name: "Xuất file",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_settlement_order_import",
        groupCode: "group_finance_settlement",
        groupName: "Đối soát",
        id: 25476,
        name: "Nhập file đối soát",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_settlement_order_confirm",
        groupCode: "group_finance_settlement",
        groupName: "Đối soát",
        id: 25477,
        name: "Quyết toán đối soát đơn thủ công",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_dialog_process",
        groupCode: "group_finance_settlement",
        groupName: "Đối soát",
        id: 25478,
        name: "Xử lý đối soát bất thường",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_money_to_wallet",
        groupCode: "group_finance_money_to_wallet",
        groupName: "Giao dịch về ví",
        id: 25479,
        name: "Xem/Xuất file giao dịch",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_trading_report_view",
        groupCode: "group_trading_report",
        groupName: "Báo cáo kinh doanh",
        id: 25480,
        name: "Báo cáo kinh doanh",
    },
    {
        categoryCode: "category_finance_service",
        categoryName: "Tài chính",
        code: "finance_trading_report_export",
        groupCode: "group_trading_report",
        groupName: "Báo cáo kinh doanh",
        id: 25481,
        name: "Xuất file báo cáo kinh doanh",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_channel_view",
        groupCode: "group_setting_channel_list",
        groupName: "Quản lý gian hàng",
        id: 25482,
        name: "Danh sách quản lý gian hàng",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_channel_action",
        groupCode: "group_setting_channel_list",
        groupName: "Quản lý gian hàng",
        id: 25483,
        name: "Các thao tác trong màn quản lý gian hàng",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_channel_detail",
        groupCode: "group_setting_channel_list",
        groupName: "Quản lý gian hàng",
        id: 25484,
        name: "Các thao tác trong màn chi tiết gian hàng",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_sync_warehouse_view",
        groupCode: "group_setting_sync_warehouse",
        groupName: "Xử lý tồn đa kênh",
        id: 25485,
        name: "Danh sách xử lý tồn đã kênh",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_sync_warehouse_action",
        groupCode: "group_setting_sync_warehouse",
        groupName: "Xử lý tồn đa kênh",
        id: 25486,
        name: "Các thao tác trong màn xử lý tồn đa kênh",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_finance_view",
        groupCode: "group_setting_finance",
        groupName: "Cài đặt tài chính",
        id: 25487,
        name: "Cài đặt tài chính",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_finance_action",
        groupCode: "group_setting_finance",
        groupName: "Cài đặt tài chính",
        id: 25488,
        name: "Cập nhật cài đặt tài chính",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_product_status_view",
        groupCode: "group_setting_product_status",
        groupName: "Cấu hình trạng thái HH",
        id: 25489,
        name: "Cấu hình trạng thái hàng hóa",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_product_status_action",
        groupCode: "group_setting_product_status",
        groupName: "Cấu hình trạng thái HH",
        id: 25490,
        name: "Cập nhật cấu hình trạng thái hàng hóa",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_third_party_view",
        groupCode: "group_setting_third_party",
        groupName: "Kết nối mở rộng",
        id: 25491,
        name: "Danh sách kết nối mở rộng",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "setting_third_party_action",
        groupCode: "group_setting_third_party",
        groupName: "Kết nối mở rộng",
        id: 25492,
        name: "Các thao tác trong màn danh sách kết nối mở rộng",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "group_setting_shipping_configuration_view",
        groupCode: "group_setting_shipping_configuration",
        groupName: "Cấu hình vận chuyển",
        id: 25493,
        name: "Thông tin cấu hình vận chuyển",
    },
    {
        categoryCode: "category_setting_service",
        categoryName: "Cài đặt",
        code: "group_setting_shipping_configuration_action",
        groupCode: "group_setting_shipping_configuration",
        groupName: "Cấu hình vận chuyển",
        id: 25494,
        name: "Các thao tác trong màn cấu hình vận chuyển",
    },
    {
        categoryCode: "auto_reconciliation_service",
        categoryName: "Đối soát dữ liệu tự động",
        code: "auto_reconciliation_view",
        groupCode: "auto_reconciliation",
        groupName: "Đối soát dữ liệu tự động",
        id: 25495,
        name: "Đối soát dữ liệu tự động",
    },
];

let mock_list_api = [
    "sc_stores",
    "op_connector_channels",
    "sc_sale_channel_categories",
    "scStatisticScProducts",
    "ScGetSmeProducts",
    "sc_store_product_sync",
    "sme_warehouses",
    "sme_catalog_product",
    "sme_catalog_product_aggregate",
    "mktGetCampaignByVariant",
    "ScTags",
    "sme_catalog_photo_frames",
    "sme_catalog_product_variant_by_pk",
    "sme_catalog_inventories",
    "sme_catalog_product_by_pk",
    "sc_product_variant",
    "sc_product",
    "scListPrefixName",
];
