import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import svgLoader from "vite-svg-loader";

export const getPluginsList = (_cdn?: unknown, _compression?: unknown) => {
  return [vue(), vueJsx(), svgLoader()];
};
