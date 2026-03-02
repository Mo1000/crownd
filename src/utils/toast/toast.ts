import { toast } from "sonner";

interface DataNotify {
  type: "success" | "error" | "warning" | "info";
}
export const notify = (message: string, data?: DataNotify) => {
  const type = data?.type || "success";
  toast[type](message, { position: "top-left" });
};
