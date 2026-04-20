import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const root = path.resolve(__dirname, "..");

export const pathResolve = (dir: string, metaUrl = import.meta.url) =>
  path.resolve(path.dirname(fileURLToPath(metaUrl)), dir);

export const alias = {
  "@": pathResolve("../src", import.meta.url)
};

const truthy = ["true", "1", "yes", "on"];
const falsy = ["false", "0", "no", "off"];

const normalizeValue = (value: string) =>
  value.trim().replace(/^['"]|['"]$/g, "");

const parseEnvValue = (value: string) => {
  const normalized = normalizeValue(value);
  const lowered = normalized.toLowerCase();

  if (truthy.includes(lowered)) return true;
  if (falsy.includes(lowered)) return false;
  if (/^-?\d+(\.\d+)?$/.test(normalized)) return Number(normalized);

  return normalized;
};

export const wrapperEnv = <T extends Record<string, string>>(envConf: T) => {
  return Object.fromEntries(
    Object.entries(envConf).map(([key, value]) => [key, parseEnvValue(value)])
  ) as {
    [K in keyof T]: string | number | boolean;
  };
};

export const __APP_INFO__ = {
  pkg: {
    name: "vibe-music-admin",
    version: "1.0.0"
  },
  lastBuildTime: new Date().toISOString()
};
