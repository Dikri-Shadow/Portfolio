import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({base:'./',plugins:[react()],server:{host:'127.0.0.1',port:5173,proxy:{'/api':'http://127.0.0.1:3000'}},resolve:{alias:{react:'preact/compat','react-dom':'preact/compat','react-dom/client':'preact/compat/client'}},build:{sourcemap:false,cssCodeSplit:true}});
