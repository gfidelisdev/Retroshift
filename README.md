# Retroshift
Corrida arcade pseudo-3D original, em TypeScript, Vite e Canvas 2D.

## Executar
```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Controles
Setas ou WASD; Espaço/Shift para nitro, Esc para pausar. Controles touchscreen aparecem em dispositivos de toque. Cada circuito tem duas voltas e sete rivais.

## Estrutura
- `tracks.ts`: temas, perfis de curvas e elevações, geração de segmentos.
- `race.ts`: simulação em timestep fixo, IA, colisões, nitro, classificação.
- `render.ts`: projeção por segmentos, oclusão de colinas, parallax, carros e objetos procedurais.
- `input.ts`: teclado e multitoque.
- `main.ts`: fluxo de jogo, HUD, recordes locais.
- `style.css`: menu e controles responsivos.

Para adicionar circuitos, inclua uma configuração em `tracks.ts` e, para um novo tema visual, estenda o renderer. Não há dependências de execução ou recursos externos.

## Arte dos circuitos
Os arquivos originais gerados para o jogo estão em `public/art/`, otimizados em WebP.
- **Neon Sunset:** skyline costeiro synthwave e cupê esportivo magenta.
- **Brass Horizon:** panorama industrial vitoriano e carro de corrida a vapor.
- **Midnight Protocol:** megacidade neon e veículo futurista.

Cada veículo tem três sprites traseiros (reto, virando à esquerda e à direita).
O carregador `src/art.ts` cria uma textura panorâmica com transição nas bordas,
pré-calcula variações de cor dos adversários e usa a arte procedural anterior
como fallback até concluir o carregamento. A simulação física é independente
dos assets. Os backgrounds deslizam conforme as curvas e as nuvens continuam
se movendo de forma independente.
