import { http } from "@/utils/http";
import { getToken } from "@/utils/auth";

export type Result = {
  code: number;
  message: string;
  data?: Array<any> | number | string | object;
};

export type ResultTable = {
  code: number;
  message: string;
  data?: {
    items: Array<any>;
    total?: number;
    pageSize?: number;
    currentPage?: number;
  };
};

const authHeaders = (json = false) => {
  const userData = getToken();
  return {
    ...(json ? { "Content-Type": "application/json" } : {}),
    Authorization: userData.accessToken
  };
};

export const getUserList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllUsers", {
    headers: authHeaders(true),
    data
  });

export const addUser = (data: object) =>
  http.request<Result>("post", "/admin/addUser", {
    headers: authHeaders(true),
    data
  });

export const updateUser = (data: object) =>
  http.request<Result>("put", "/admin/updateUser", {
    headers: authHeaders(true),
    data
  });

export const updateUserStatus = (id: number, status: number) =>
  http.request<Result>("patch", `/admin/updateUserStatus/${id}/${status}`, {
    headers: authHeaders()
  });

export const deleteUser = (id: number) =>
  http.request<Result>("delete", `/admin/deleteUser/${id}`, {
    headers: authHeaders()
  });

export const deleteUsers = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deleteUsers", {
    headers: authHeaders(true),
    data: ids
  });

export const getArtistList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllArtists", {
    headers: authHeaders(true),
    data
  });

export const addArtist = (data: object) =>
  http.request<Result>("post", "/admin/addArtist", {
    headers: authHeaders(true),
    data
  });

export const updateArtist = (data: object) =>
  http.request<Result>("put", "/admin/updateArtist", {
    headers: authHeaders(true),
    data
  });

export const updateArtistAvatar = (id: number, data: object) =>
  http.request<Result>("patch", `/admin/updateArtistAvatar/${id}`, {
    headers: authHeaders(),
    params: data
  });

export const deleteArtist = (id: number) =>
  http.request<Result>("delete", `/admin/deleteArtist/${id}`, {
    headers: authHeaders()
  });

export const deleteArtists = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deleteArtists", {
    headers: authHeaders(true),
    data: ids
  });

export const getAllArtists = () =>
  http.request<Result>("get", "/admin/getAllArtistNames", {
    headers: authHeaders(true)
  });

export const getSongList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllSongsByArtist", {
    headers: authHeaders(true),
    data
  });

export const addSong = (data: object) =>
  http.request<Result>("post", "/admin/addSong", {
    headers: authHeaders(true),
    data
  });

export const updateSong = (data: object) =>
  http.request<Result>("put", "/admin/updateSong", {
    headers: authHeaders(true),
    data
  });

export const updateSongCover = (id: number, data: object) =>
  http.request<Result>("patch", `/admin/updateSongCover/${id}`, {
    headers: authHeaders(),
    params: data
  });

export const syncSongCover = (id: number) =>
  http.request<Result>("post", `/admin/syncSongCover/${id}`, {
    headers: authHeaders()
  });

export const syncMissingSongCovers = (limit = 20) =>
  http.request<Result>("post", "/admin/syncMissingSongCovers", {
    headers: authHeaders(),
    params: { limit }
  });

export const updateSongAudio = (id: number, data: FormData) =>
  http.request<Result>("patch", `/admin/updateSongAudio/${id}`, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: getToken().accessToken
    },
    data,
    responseType: "json"
  });

export const deleteSong = (id: number) =>
  http.request<Result>("delete", `/admin/deleteSong/${id}`, {
    headers: authHeaders()
  });

export const deleteSongs = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deleteSongs", {
    headers: authHeaders(true),
    data: ids
  });

export const getPlaylistList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllPlaylists", {
    headers: authHeaders(true),
    data
  });

export const addPlaylist = (data: object) =>
  http.request<Result>("post", "/admin/addPlaylist", {
    headers: authHeaders(true),
    data
  });

export const updatePlaylist = (data: object) =>
  http.request<Result>("put", "/admin/updatePlaylist", {
    headers: authHeaders(true),
    data
  });

export const updatePlaylistCover = (id: number, data: object) =>
  http.request<Result>("patch", `/admin/updatePlaylistCover/${id}`, {
    headers: authHeaders(),
    params: data
  });

export const deletePlaylist = (id: number) =>
  http.request<Result>("delete", `/admin/deletePlaylist/${id}`, {
    headers: authHeaders()
  });

export const deletePlaylists = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deletePlaylists", {
    headers: authHeaders(true),
    data: ids
  });

export const getFeedbackList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllFeedbacks", {
    headers: authHeaders(true),
    data
  });

export const deleteFeedback = (id: number) =>
  http.request<Result>("delete", `/admin/deleteFeedback/${id}`, {
    headers: authHeaders()
  });

export const deleteFeedbacks = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deleteFeedbacks", {
    headers: authHeaders(true),
    data: ids
  });

export const getBannerList = (data: object) =>
  http.request<ResultTable>("post", "/admin/getAllBanners", {
    headers: authHeaders(true),
    data
  });

export const addBanner = (data: object) =>
  http.request<Result>("post", "/admin/addBanner", {
    headers: authHeaders(),
    params: data
  });

export const updateBanner = (id: number, data: object) =>
  http.request<Result>("patch", `/admin/updateBanner/${id}`, {
    headers: authHeaders(),
    params: data
  });

export const updateBannerStatus = (id: number, status: number) =>
  http.request<Result>("patch", `/admin/updateBannerStatus/${id}`, {
    headers: authHeaders(),
    params: { status }
  });

export const deleteBanner = (id: number) =>
  http.request<Result>("delete", `/admin/deleteBanner/${id}`, {
    headers: authHeaders()
  });

export const deleteBanners = (ids: Array<number>) =>
  http.request<Result>("delete", "/admin/deleteBanners", {
    headers: authHeaders(true),
    data: ids
  });
