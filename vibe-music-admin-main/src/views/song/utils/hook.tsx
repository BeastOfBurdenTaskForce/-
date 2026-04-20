import "./reset.css";
import dayjs from "dayjs";
import editForm from "../form/index.vue";
import { message } from "@/utils/message";
import songCover from "@/assets/song.jpg";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import type { FormItemProps } from "../utils/types";
import { getKeyList, deviceDetection } from "@pureadmin/utils";
import {
  addSong,
  deleteSong,
  deleteSongs,
  getAllArtists,
  getSongList,
  syncMissingSongCovers,
  syncSongCover,
  updateSong,
  updateSongCover
} from "@/api/system";
import { ElImage, ElInput } from "element-plus";
import {
  computed,
  h,
  onMounted,
  reactive,
  ref,
  toRaw,
  watch,
  type Ref
} from "vue";

const isValidImageUrl = (value: string) =>
  /^https?:\/\/\S+$/i.test(value.trim());

export function useSong(tableRef: Ref, treeRef: Ref) {
  const form = reactive({
    pageNum: 1,
    pageSize: 10,
    artistId: null,
    songName: null,
    album: null
  });
  const formRef = ref();
  const dataList = ref([]);
  const loading = ref(true);
  const treeData = ref([]);
  const treeLoading = ref(true);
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
    { label: "歌曲编号", prop: "songId", width: 90 },
    {
      label: "封面",
      prop: "cover",
      width: 90,
      cellRenderer: ({ row }) => (
        <ElImage
          fit="cover"
          preview-teleported={true}
          src={row.cover || songCover}
          preview-src-list={Array.of(row.cover || songCover)}
          class="w-[72px] h-[72px] rounded-lg align-middle"
        />
      )
    },
    { label: "歌名", prop: "songName", minWidth: 130 },
    { label: "歌手", prop: "artistName", minWidth: 160 },
    { label: "专辑", prop: "album", minWidth: 160, width: 200 },
    {
      label: "曲风",
      prop: "style",
      minWidth: 130,
      cellRenderer: ({ row }) =>
        Array.isArray(row.style)
          ? row.style.map((tag, index) => (
              <el-tag key={index} class="mr-1">
                {tag}
              </el-tag>
            ))
          : "-"
    },
    {
      label: "发行日期",
      minWidth: 130,
      width: 130,
      prop: "releaseTime",
      formatter: ({ releaseTime }) => dayjs(releaseTime).format("YYYY-MM-DD")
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
    deleteSong(row.songId).then(res => {
      if (res.code === 0) {
        message(`已删除歌曲 ${row.songName}`, { type: "success" });
        onSearch();
      } else {
        message("删除歌曲失败", { type: "error" });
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
      "songId"
    );
    deleteSongs(ids).then(res => {
      if (res.code === 0) {
        message(`已删除歌曲 ${ids.join(", ")}`, { type: "success" });
        tableRef.value.getTableRef().clearSelection();
        onSearch();
      } else {
        message("删除歌曲失败", { type: "error" });
      }
    });
  }

  async function fetchArtists() {
    const result = await getAllArtists();
    if (result.code === 0 && Array.isArray(result.data)) {
      treeData.value = result.data.map(item => ({
        label: item.artistName,
        value: item.artistId,
        children: []
      }));
    }
  }

  async function onSearch() {
    try {
      const result = await getSongList(toRaw(form));
      if (result.code === 0 && result.data?.items) {
        pagination.total = result.data.total || 0;
        dataList.value = result.data.items.map(item => ({
          songId: item.songId,
          songName: item.songName,
          artistName: item.artistName,
          album: item.album,
          cover: item.coverUrl,
          audio: item.audioUrl,
          style: item.style ? item.style.split(",") : [],
          releaseTime: item.releaseTime
        }));
      } else {
        dataList.value = [];
        pagination.total = 0;
      }
    } finally {
      loading.value = false;
    }
  }

  watch(
    () => form.artistId,
    newId => {
      if (newId) {
        onSearch();
      }
    }
  );

  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    form.artistId = "";
    treeRef.value.onTreeReset();
    onSearch();
  };

  function onTreeSelect({ artistId, selected }) {
    form.artistId = selected ? artistId : "";
    pagination.currentPage = 1;
    form.pageNum = 1;
    onSearch();
  }

  function openDialog(title = "新增", row?: FormItemProps) {
    addDialog({
      title: `${title}歌曲`,
      props: {
        formInline: {
          title,
          artistId: form.artistId ?? 0,
          artistName: row?.artistName ?? "",
          songId: row?.songId ?? 0,
          songName: row?.songName ?? "",
          album: row?.album ?? "",
          style: row?.style ?? [],
          releaseTime: row?.releaseTime ?? ""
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
          const payload = {
            ...curData,
            style: Array.isArray(curData.style) ? curData.style.join(",") : ""
          };
          const request =
            title === "新增" ? addSong(payload) : updateSong(payload);
          request.then(res => {
            if (res.code === 0) {
              message(`${title}歌曲成功`, { type: "success" });
              done();
              onSearch();
            } else {
              message(res.message || `${title}歌曲失败`, { type: "error" });
            }
          });
        });
      }
    });
  }

  async function handleUpload(row) {
    const coverUrl = ref(row.cover || "");
    addDialog({
      title: "更新歌曲封面",
      width: "40%",
      closeOnClickModal: false,
      fullscreen: deviceDetection(),
      contentRenderer: () =>
        h("div", { class: "space-y-4" }, [
          h(
            "div",
            { class: "text-sm text-gray-500" },
            "请输入歌曲封面图片链接。"
          ),
          h(ElInput, {
            modelValue: coverUrl.value,
            "onUpdate:modelValue": value => (coverUrl.value = value),
            placeholder: "https://cdn.example.com/song-cover.jpg"
          }),
          h(ElImage, {
            src: coverUrl.value || songCover,
            previewSrcList: coverUrl.value ? [coverUrl.value] : [songCover],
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
        const res = await updateSongCover(row.songId, { coverUrl: value });
        if (res.code === 0) {
          message("歌曲封面已更新", { type: "success" });
          done();
          onSearch();
          return;
        }
        message(res.message || "更新歌曲封面失败", { type: "error" });
      }
    });
  }

  async function handleAutoSyncCover(row) {
    const res = await syncSongCover(row.songId);
    if (res.code === 0) {
      message(`已自动补齐 ${row.songName} 的封面`, { type: "success" });
      onSearch();
    } else {
      message(res.message || "自动补封面失败", { type: "error" });
    }
  }

  async function handleBatchSyncCovers() {
    loading.value = true;
    try {
      const res = await syncMissingSongCovers(20);
      if (res.code === 0) {
        const summary = (res.data || {}) as {
          successCount?: number;
          failCount?: number;
        };
        message(
          `批量补图完成：成功 ${Number(summary.successCount || 0)} 首，失败 ${Number(summary.failCount || 0)} 首`,
          { type: Number(summary.failCount || 0) > 0 ? "warning" : "success" }
        );
        onSearch();
      } else {
        message(res.message || "批量补图失败", { type: "error" });
      }
    } finally {
      loading.value = false;
    }
  }

  onMounted(async () => {
    treeLoading.value = true;
    await fetchArtists();
    await onSearch();
    treeLoading.value = false;
  });

  return {
    form,
    loading,
    columns,
    dataList,
    treeData,
    treeLoading,
    selectedNum,
    pagination,
    buttonClass,
    deviceDetection,
    onSearch,
    resetForm,
    onbatchDel,
    openDialog,
    onTreeSelect,
    handleUpdate,
    handleDelete,
    handleUpload,
    handleAutoSyncCover,
    handleBatchSyncCovers,
    handleSizeChange,
    onSelectionCancel,
    handleCurrentChange,
    handleSelectionChange
  };
}
