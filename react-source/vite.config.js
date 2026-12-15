import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default {
  server: { watch: { ignored: ["**/work/**"] } },
  plugins: [react(), tailwind()],
};
