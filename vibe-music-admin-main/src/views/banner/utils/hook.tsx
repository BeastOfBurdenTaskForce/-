import "./reset.css";
import bannerCover from "@/assets/cover.png";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { usePublicHooks } from "../hooks";
import type { PaginationProps } from "@pureadmin/table";
import { getKeyList, deviceDetection } from "@pureadmin/utils";
import { ElImage, ElInput, ElMessageBox, ElSwitch } from "element-plus";
import { computed, h, onMounted, reactive, ref, type Ref } from "vue";
import {
  addBanner,
  deleteBanner,
  deleteBanners,
  getBannerList,
  updateBanner,
  updateBannerStatus
} from "@/api/system";

const isValidImageUrl = (value: string) =>
  /^https?:\/\/\S+$/i.test(value.trim());
const thumbnailClass = "w-[72px] h-[72px] rounded-lg align-middle";

export function useBanner(formData: any, tableRef: Ref) {
  const dataList = ref([]);
  const loading = ref(true);
  const selectionList = ref([]);
  const switchLoadMap = ref({});
  const { switchStyle } = usePublicHooks();
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 5,
    currentPage: 1,
    background: true
  });

  const columns: TableColumnList = [
    {
      label: "勾选列",
      type: "selection",
      fixed: "left",
      reserveSelection: true
    },
    { label: "轮播图编号", prop: "bannerId", minWidth: 100 },
    {
      label: "轮播图",
      prop: "bannerUrl",
      width: 90,
      cellRenderer: ({ row }) => (
        <ElImage
          fit="cover"
          preview-teleported={true}
          src={row.bannerUrl}
          preview-src-list={[row.bannerUrl]}
          class={thumbnailClass}
        />
      )
    },
    {
      label: "状态",
      prop: "bannerStatus",
      minWidth: 200,
      cellRenderer: scope => (
        <ElSwitch
          v-model={scope.row.bannerStatus}
          activeValue={0}
          inactiveValue={1}
          style={switchStyle.value}
          loading={switchLoadMap.value[scope.$index]?.loading}
          onChange={val => onChange(scope.row, scope.$index, val)}
        />
      )
    },
    { label: "操作", fixed: "right", width: 180, slot: "operation" }
  ];

  function onChange(row, index, newValue) {
    ElMessageBox.confirm(
      `确认要${newValue === 1 ? "禁用" : "启用"}编号为 ${row.bannerId} 的轮播图吗？`,
      "系统提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        draggable: true
      }
    )
      .then(() => {
        switchLoadMap.value[index] = { loading: true };
        updateBannerStatus(row.bannerId, newValue)
          .then(res => {
            if (res.code === 0) {
              row.bannerStatus = newValue;
              message("轮播图状态已更新", { type: "success" });
              onSearch();
            } else {
              row.bannerStatus = row.bannerStatus === 1 ? 0 : 1;
              message(res.message || "修改轮播图状态失败", { type: "error" });
            }
          })
          .catch(() => {
            row.bannerStatus = row.bannerStatus === 1 ? 0 : 1;
            message("修改轮播图状态失败", { type: "error" });
          })
          .finally(() => {
            switchLoadMap.value[index] = { loading: false };
          });
      })
      .catch(() => {
        row.bannerStatus = row.bannerStatus === 1 ? 0 : 1;
      });
  }

  function handleDelete(row) {
    deleteBanner(row.bannerId).then(res => {
      if (res.code === 0) {
        message(`已删除编号为 ${row.bannerId} 的轮播图`, { type: "success" });
        onSearch();
      } else {
        message(`删除失败: ${res.message}`, { type: "error" });
      }
    });
  }

  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    onSearch();
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    onSearch();
  }

  function handleSelectionChange(val) {
    selectionList.value = val;
  }

  function onSelectionCancel() {
    selectionList.value = [];
    tableRef.value?.getTableRef()?.clearSelection();
  }

  function onBatchDelete() {
    if (selectionList.value.length === 0) {
      message("请先选择需要删除的数据", { type: "warning" });
      return;
    }

    ElMessageBox.confirm(
      `确认删除选中的 ${selectionList.value.length} 条轮播图吗？`,
      "系统提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        draggable: true
      }
    ).then(() => {
      const ids = getKeyList(selectionList.value, "bannerId");
      loading.value = true;
      deleteBanners(ids)
        .then(res => {
          if (res.code === 0) {
            message(`成功删除 ${ids.length} 条轮播图`, { type: "success" });
            onSelectionCancel();
            onSearch();
          } else {
            message(`批量删除失败: ${res.message}`, { type: "error" });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    });
  }

  async function onSearch() {
    loading.value = true;
    const params = {
      ...formData,
      ...pagination,
      pageNum: pagination.currentPage
    };
    delete params.currentPage;
    delete params.total;

    try {
      const result = await getBannerList(params);
      if (result.code === 0 && result.data?.items) {
        pagination.total = result.data.total || 0;
        dataList.value = result.data.items.map(item => ({
          ...item,
          bannerStatus: item.bannerStatus === "ENABLE" ? 0 : 1
        }));
      } else {
        pagination.total = 0;
        dataList.value = [];
      }
    } finally {
      loading.value = false;
    }
  }

  function handleUpload(row?: any) {
    const isEdit = Boolean(row?.bannerId);
    const imageUrl = ref(isEdit ? row.bannerUrl : "");

    addDialog({
      title: isEdit ? "编辑轮播图" : "新增轮播图",
      width: "50%",
      draggable: true,
      fullscreen: deviceDetection(),
      closeOnClickModal: false,
      contentRenderer: () =>
        h("div", { class: "space-y-4" }, [
          h(
            "div",
            { class: "text-sm text-gray-500" },
            "请输入 CDN 图片链接，保存后将直接展示该地址。"
          ),
          h(ElInput, {
            modelValue: imageUrl.value,
            "onUpdate:modelValue": value => (imageUrl.value = value),
            placeholder: "https://cdn.example.com/banner.png"
          }),
          h(ElImage, {
            src: imageUrl.value || bannerCover,
            previewSrcList: imageUrl.value ? [imageUrl.value] : [bannerCover],
            fit: "cover",
            class:
              "w-full h-[220px] rounded-lg border border-[var(--el-border-color)]"
          })
        ]),
      beforeSure: async done => {
        const bannerUrl = imageUrl.value.trim();
        if (!isValidImageUrl(bannerUrl)) {
          message("请输入有效的 http/https 图片链接", { type: "warning" });
          return;
        }

        const request = isEdit
          ? updateBanner(row.bannerId, { bannerUrl })
          : addBanner({ bannerUrl });
        const res = await request;
        if (res.code === 0) {
          message(isEdit ? "轮播图已更新" : "轮播图已新增", {
            type: "success"
          });
          onSearch();
          done();
          return;
        }
        message(res.message || "保存失败", { type: "error" });
      }
    });
  }

  onMounted(() => {
    onSearch();
  });

  return {
    loading,
    columns,
    dataList,
    pagination,
    selectionList,
    selectedNum: computed(() => selectionList.value.length),
    onSearch,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    handleDelete,
    onBatchDelete,
    handleUpload
  };
}
