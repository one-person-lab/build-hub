import type { Metadata } from "next";
import { PathsIndex } from "@/components/PathsView";

export const metadata: Metadata = {
  title: "项目路径｜BuildHub",
  description: "按步骤完成第一个产品官网或 AI 应用。每一步都附参考材料和完成标准。",
};

export default function PathsPage() {
  return <PathsIndex />;
}
