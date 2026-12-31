Fonte do visualizador 3D (`lobo3d.js`). `anchors.json` guarda, por região, a posição na superfície do modelo e a direção para fora
(gerado por `anchors.py`). Para recompilar:

    npm i three@0.170.0 esbuild@0.24.0
    npx esbuild v3d.js --bundle --minify --format=iife --global-name=Lobo3D --target=es2020 --legal-comments=inline --outfile=../lobo3d.js

Depois de mudar `lobo3d.js` ou `lobo_guara.glb`, aumente `CACHE_3D` no `sw.js`.
