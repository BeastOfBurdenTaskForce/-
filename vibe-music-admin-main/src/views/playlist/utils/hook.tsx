import "./reset.css";
import editForm from "../form/index.vue";
import { message } from "@/utils/message";
import playlistCover from "@/assets/song.jpg";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import type { FormItemProps } from "../utils/types";
import { getKeyList, deviceDetection } from "@pureadmin/utils";
import {
  addPlaylist,
  deletePlaylist,
  deletePlaylists,
  getPlaylistList,
  updatePlaylist,
  updatePlaylistCover
} from "@/api/system";
import { ElImage, ElInput } from "element-plus";
import { computed, h, onMounted, reactive, ref, toRaw, type Ref } from "vue";

const isValidImageUrl = (value: string) =>
  /^https?:\/\/\S+$/i.test(value.trim());
const thumbnailClass = "w-[72px] h-[72px] rounded-lg align-middle";

export function usePlaylist(tableRef: Ref) {
  const form = reactive({
    pageNum: 1,
    pageSize: 10,
    title: null,
    style: null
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
    { label: "歌单编号", prop: "playlistId", width: 90 },
    {
      label: "封面",
      prop: "cover",
      width: 90,
      cellRenderer: ({ row }) => (
        <ElImage
          fit="cover"
          preview-teleported={true}
          src={row.cover || playlistCover}
          preview-src-list={Array.of(row.cover || playlistCover)}
          class={thumbnailClass}
        />
      )
    },
    { label: "歌单", prop: "title", minWidth: 300 },
    {
      label: "风格",
      prop: "style",
      minWidth: 180,
      cellRenderer: ({ row }) => (row.style ? <el-tag>{row.style}</el-tag> : "")
    },
    {
      label: "简介",
      prop: "introduction",
      minWidth: 300,
      width: 420,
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
    deletePlaylist(row.playlistId).then(res => {
      if (res.code === 0) {
        message(`已删除歌单 ${row.title}`, { type: "success" });
        onSearch();
      } else {
        message("删除歌单失败", { type: "error" });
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
      "playlistId"
    );
    deletePlaylists(ids).then(res => {
      if (res.code === 0) {
        message(`已删除歌单 ${ids.join(", ")}`, { type: "success" });
        tableRef.value.getTableRef().clearSelection();
        onSearch();
      } else {
        message("删除歌单失败", { type: "error" });
      }
    });
  }

  async function onSearch() {
    try {
      const result = await getPlaylistList(toRaw(form));
      if (result.code === 0 && result.data?.items) {
        pagination.total = result.data.total || 0;
        dataList.value = result.data.items.map(item => ({
          playlistId: item.playlistId,
          title: item.title,
          cover: item.coverUrl,
          style: item.style,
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

  function openDialog(formTitle = "新增", row?: FormItemProps) {
    addDialog({
      title: `${formTitle}歌单`,
      props: {
        formInline: {
          formTitle,
          playlistId: row?.playlistId ?? "",
          title: row?.title ?? "",
          style: row?.style ?? "",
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
            formTitle === "新增"
              ? addPlaylist(curData)
              : updatePlaylist(curData);
          request.then(res => {
            if (res.code === 0) {
              message(`${formTitle}歌单成功`, { type: "success" });
              done();
              onSearch();
            } else {
              message(res.message || `${formTitle}歌单失败`, { type: "error" });
            }
          });
        });
      }
    });
  }

  async function handleUpload(row) {
    const coverUrl = ref(row.cover || "");
    addDialog({
      title: "更新歌单封面",
      width: "40%",
      closeOnClickModal: false,
      fullscreen: deviceDetection(),
      contentRenderer: () =>
        h("div", { class: "space-y-4" }, [
          h(
            "div",
            { class: "text-sm text-gray-500" },
            "请输入歌单封面图片链接。"
          ),
          h(ElInput, {
            modelValue: coverUrl.value,
            "onUpdate:modelValue": value => (coverUrl.value = value),
            placeholder: "https://cdn.example.com/playlist-cover.jpg"
          }),
          h(ElImage, {
            src: coverUrl.value || playlistCover,
            previewSrcList: coverUrl.value ? [coverUrl.value] : [playlistCover],
            fit: "cover",
            class:
              "w-[220px] h-[220px] rounded-lg border border-[var(--el-border-color)] mx-auto"
          })
        ]),
      beforeSure: async done => {
        const value = coverUrl.value.trim();
        if (!isValidImageUrl(value)) {
          message("请输入有效的 http/https 图片链接", { type: "warning" });
          return;
        }
        const res = await updatePlaylistCover(row.playlistId, {
          coverUrl: value
        });
        if (res.code === 0) {
          message("歌单封面已更新", { type: "success" });
          done();
          onSearch();
          return;
        }
        message(res.message || "更新歌单封面失败", { type: "error" });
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
