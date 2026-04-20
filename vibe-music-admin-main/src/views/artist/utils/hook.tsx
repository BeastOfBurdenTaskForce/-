import "./reset.css";
import dayjs from "dayjs";
import editForm from "../form/index.vue";
import { message } from "@/utils/message";
import userAvatar from "@/assets/user.jpg";
import { resolveMediaUrl } from "@/utils/http/media";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import type { FormItemProps } from "../utils/types";
import { getKeyList, deviceDetection } from "@pureadmin/utils";
import {
  addArtist,
  deleteArtist,
  deleteArtists,
  getArtistList,
  updateArtist,
  updateArtistAvatar
} from "@/api/system";
import { ElImage, ElInput } from "element-plus";
import { computed, h, onMounted, reactive, ref, toRaw, type Ref } from "vue";

const isValidImageUrl = (value: string) =>
  /^https?:\/\/\S+$/i.test(value.trim());

const artistFallbackImages = [
  "/uploads/songCovers/12ce5319-697d-4e09-89c4-77100f75dee2-Born-To-Be-Yours-Kygo-qq.webp",
  "/uploads/songCovers/0c10ab42-534b-4b69-9d9f-2a3a50dabb3f-Perfect-Ed-Sheeran-qq.webp",
  "/uploads/songCovers/128c7612-f5c8-4535-ace0-5ed67f18e2df-Maps-Maroon-5-qq.webp",
  "/uploads/songCovers/17fc4a93-86da-4552-b531-1d60581cd8fe-Night-Life-in-Shanghai-周璇-kugou.webp",
  "/uploads/songCovers/32af7a81-7e85-4e50-a4f7-3c43604466f6-I-Ain't-Worried-OneRepublic-qq.webp",
  "/uploads/songCovers/4baeb7e5-a471-41b3-9386-2b8e023cde69-Girls-Like-You-Maroon-5-qq.webp"
].map(resolveMediaUrl);

const isPlaceholderArtistAvatar = (value?: string | null) => {
  if (!value) {
    return true;
  }

  const normalized = value.trim().toLowerCase();
  return (
    !normalized ||
    normalized.includes("artist-pulse.svg") ||
    normalized.includes("artist-aurora.svg")
  );
};

const getArtistDisplayAvatar = (avatar: string | null | undefined, artistId: number) =>
  isPlaceholderArtistAvatar(avatar)
    ? artistFallbackImages[artistId % artistFallbackImages.length]
    : resolveMediaUrl(avatar);

export function useArtist(tableRef: Ref) {
  const form = reactive({
    pageNum: 1,
    pageSize: 10,
    artistName: null,
    area: null,
    gender: null
  });
  const formRef = ref();
  const dataList = ref([]);
  const loading = ref(true);
  const selectedNum = ref(0);
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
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
    { label: "歌手编号", prop: "artistId", width: 90 },
    {
      label: "歌手头像",
      prop: "avatar",
      width: 90,
      cellRenderer: ({ row }) => (
        <ElImage
          fit="cover"
          preview-teleported={true}
          src={getArtistDisplayAvatar(row.avatar, row.artistId)}
          preview-src-list={Array.of(
            getArtistDisplayAvatar(row.avatar, row.artistId)
          )}
          class="w-[64px] h-[64px] rounded-full align-middle"
        />
      )
    },
    { label: "歌手", prop: "artistName", minWidth: 130, width: 200 },
    {
      label: "类型",
      prop: "gender",
      width: 90,
      cellRenderer: ({ row, props }) => (
        <el-tag
          size={props.size}
          type={
            row.gender === 0
              ? "primary"
              : row.gender === 1
                ? "danger"
                : row.gender === 2
                  ? "warning"
                  : "info"
          }
          effect="plain"
        >
          {row.gender === 0
            ? "男歌手"
            : row.gender === 1
              ? "女歌手"
              : row.gender === 2
                ? "组合/乐队"
                : "未知"}
        </el-tag>
      )
    },
    {
      label: "生日",
      minWidth: 130,
      width: 130,
      prop: "birth",
      formatter: ({ birth }) => (birth ? dayjs(birth).format("YYYY-MM-DD") : "")
    },
    { label: "国籍", prop: "area", minWidth: 100 },
    {
      label: "简介",
      prop: "introduction",
      width: 460,
      formatter: ({ introduction }) =>
        typeof introduction === "string" && introduction.length > 60
          ? `${introduction.slice(0, 60)}...`
          : introduction || ""
    },
    { label: "操作", fixed: "right", width: 180, slot: "operation" }
  ];

  const buttonClass = computed(() => [
    "!h-[20px]",
    "reset-margin",
    "!text-gray-500",
    "dark:!text-white",
    "dark:hover:!text-primary"
  ]);

  function handleUpdate(row) {
    console.log(row);
  }

  function handleDelete(row) {
    deleteArtist(row.artistId).then(res => {
      if (res.code === 0) {
        message(`已删除歌手 ${row.artistName}`, { type: "success" });
        onSearch();
      } else {
        message("删除歌手失败", { type: "error" });
      }
    });
  }

  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    form.pageSize = val;
    onSearch();
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    form.pageNum = val;
    onSearch();
  }

  function handleSelectionChange(val) {
    selectedNum.value = val.length;
    tableRef.value.setAdaptive();
  }

  function onSelectionCancel() {
    selectedNum.value = 0;
    tableRef.value.getTableRef().clearSelection();
  }

  function onbatchDel() {
    const ids = getKeyList(
      tableRef.value.getTableRef().getSelectionRows(),
      "artistId"
    );
    deleteArtists(ids).then(res => {
      if (res.code === 0) {
        message(`已删除歌手 ${ids.join(", ")}`, { type: "success" });
        tableRef.value.getTableRef().clearSelection();
        onSearch();
      } else {
        message("删除歌手失败", { type: "error" });
      }
    });
  }

  async function onSearch() {
    try {
      const result = await getArtistList(toRaw(form));
      if (result.code === 0 && result.data?.items) {
        pagination.total = result.data.total || 0;
        dataList.value = result.data.items.map(item => ({
          artistId: item.artistId,
          artistName: item.artistName,
          gender: item.gender,
          avatar: item.avatar,
          birth: item.birth,
          area: item.area,
          introduction: item.introduction
        }));
      } else {
        dataList.value = [];
        pagination.total = 0;
      }
    } finally {
      loading.value = false;
    }
  }

  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  function openDialog(title = "新增", row?: FormItemProps) {
    addDialog({
      title: `${title}歌手`,
      props: {
        formInline: {
          title,
          artistId: row?.artistId ?? "",
          artistName: row?.artistName ?? "",
          gender: row?.gender ?? "",
          birth: row?.birth ?? "",
          area: row?.area ?? "",
          introduction: row?.introduction ?? ""
        }
      },
      width: "46%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        FormRef.validate(valid => {
          if (!valid) return;
          const request =
            title === "新增" ? addArtist(curData) : updateArtist(curData);
          request.then(res => {
            if (res.code === 0) {
              message(`${title}歌手成功`, { type: "success" });
              done();
              onSearch();
            } else {
              message(res.message || `${title}歌手失败`, { type: "error" });
            }
          });
        });
      }
    });
  }

  async function handleUpload(row) {
    const avatarUrl = ref(row.avatar || "");
    addDialog({
      title: "更新歌手头像",
      width: "40%",
      closeOnClickModal: false,
      fullscreen: deviceDetection(),
      contentRenderer: () =>
        h("div", { class: "space-y-4" }, [
          h("div", { class: "text-sm text-gray-500" }, "请输入头像图片链接。"),
          h(ElInput, {
            modelValue: avatarUrl.value,
            "onUpdate:modelValue": value => (avatarUrl.value = value),
            placeholder: "https://cdn.example.com/avatar.jpg"
          }),
          h(ElImage, {
            src: avatarUrl.value || userAvatar,
            previewSrcList: avatarUrl.value ? [avatarUrl.value] : [userAvatar],
            fit: "cover",
            class:
              "w-[180px] h-[180px] rounded-full border border-[var(--el-border-color)] mx-auto"
          })
        ]),
      beforeSure: async done => {
        const value = avatarUrl.value.trim();
        if (!isValidImageUrl(value)) {
          message("请输入有效的 http/https 图片链接", { type: "warning" });
          return;
        }
        const res = await updateArtistAvatar(row.artistId, {
          avatarUrl: value
        });
        if (res.code === 0) {
          message("歌手头像已更新", { type: "success" });
          done();
          onSearch();
          return;
        }
        message(res.message || "更新歌手头像失败", { type: "error" });
      }
    });
  }

  onMounted(() => {
    onSearch();
  });

  return {
    form,
    loading,
    columns,
    dataList,
    selectedNum,
    pagination,
    buttonClass,
    deviceDetection,
    onSearch,
    resetForm,
    onbatchDel,
    openDialog,
    handleUpdate,
    handleDelete,
    handleUpload,
    handleSizeChange,
    onSelectionCancel,
    handleCurrentChange,
    handleSelectionChange
  };
}
