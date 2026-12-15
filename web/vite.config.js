import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// HashRouter + 상대 경로(base './') — GitHub Pages 저장소 이름과 상관없이 어디에 올려도 동작
export default defineConfig({
  base: './',
  plugins: [react()],
})
