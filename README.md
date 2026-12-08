# QUADCAR

Plataforma de venda de carros — landing page estática.

## Estrutura

```
index.html
README.md
.gitignore
assets/
  css/    estilos
  js/     scripts
  img/    imagens (logomarca, fotos)
  fonts/  fontes
  video/  vídeos
  icons/  ícones e favicon
```

Status: apenas estrutura criada, LP ainda não construída.

## Estoque

Os carros ficam em `assets/js/estoque-data.js` (um objeto por carro). Preencha marca, modelo, versao, ano, km, cambio, combustivel, cor, preco, descricao e o numero de WhatsApp em `QUADCAR_CONTATO`. Campos vazios simplesmente nao aparecem; preco vazio mostra "Consulte".

Fotos: coloque o original em `assets/carros/_originais/` (ignorado pelo git) e gere duas versoes webp 4:3 em `assets/carros/`:

```
ffmpeg -i car-x.jpeg -vf "scale=800:600:force_original_aspect_ratio=increase,crop=800:600" -q:v 74 car-x-800.webp
ffmpeg -i car-x.jpeg -vf "scale=1600:1200:force_original_aspect_ratio=increase,crop=1600:1200" -q:v 78 car-x-1600.webp
```

Em `fotos`, informe so o nome base (`assets/carros/car-x`); o site acrescenta `-800.webp` e `-1600.webp`.

Para visualizar a grade e os filtros com varios carros de exemplo, abra `index.html?exemplos`.
