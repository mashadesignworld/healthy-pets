export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" });
