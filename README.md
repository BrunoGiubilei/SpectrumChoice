# SpectrumChoice
Jogo plataforma 2D de puzzle e precisão, feito com Phaser 4 + TypeScript + Vite.

Você é o **Maestro**, capaz de vestir o tom de cinco espectros de personalidade. Cada zona do mundo **Sinfonia** tem um espectro dominante, e o nível muda conforme você combina (ou não) com ele.

## Como rodar

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # testes da roda de espectros
npm run build    # typecheck + build de produção
```

## Controles

| Tecla | Ação |
|---|---|
| `← →` / `A D` | mover |
| `Espaço` / `W` / `↑` | pular (segurar = pulo variável) |
| `X` / `J` | verbo do espectro |
| `1-5` | trocar de espectro |
| `Q` / `E` | girar pela roda de espectros |
| `R` | reiniciar sala |
| `M` | ligar/desligar som |

## Os cinco espectros

| Espectro | Personalidade | Verbo | Efeito |
|---|---|---|---|
| 🔵 Azul | Sereno | **Planar** | queda lenta ao segurar o pulo, mais controle no ar |
| 🔴 Vermelho | Intenso | **Ímpeto** | arranque horizontal; corre mais rápido, escorrega mais |
| 🟢 Verde | Curioso | **Olhar** | revela plataformas ocultas por 2,5 s; pulo duplo curto |
| 🟡 Amarelo | Determinado | **Impacto** | peso no ar que quebra blocos rachados |
| 🟣 Roxo | Astuto | **Vislumbre** | blink curto que atravessa paredes ilusórias |

## Regras centrais

- **Roda de espectros** (azul - verde - roxo - vermelho - amarelo): seu espectro × o espectro do ambiente define a **ressonância**:
  - *Plena* (mesmo espectro): anel enche mais rápido, perigos na velocidade normal.
  - *Parcial* (vizinho na roda): anel estagnado, perigos 15% mais rápidos.
  - *Dissonância*: anel drena, perigos 35% mais rápidos.
- **Plataformas coloridas** só ficam sólidas quando o **seu** espectro é daquela cor.
- **Itens exclusivos** (Gotas, Faíscas, Sementes, Âncoras, Máscaras) só podem ser coletados com o espectro correspondente.
- **Troca de espectro** tem afinação (~1,2 s; 0,3 s se sua afinidade com o espectro for alta). A afinidade sobe conforme suas atitudes: correr alimenta o Vermelho, esperar o Azul, explorar o Verde, quebrar o Amarelo, blinkar o Roxo.
- **Afinadores** (chips): forçam seu espectro (círculo) ou o do ambiente (anel) por 12 s - base dos puzzles temporizados.
- **Anel de ressonância**: cheio, concede 1 escudo que absorve um toque.
- A rota principal nunca some em dissonância - ela só fica mais difícil.

## Estrutura do projeto

```
src/
  main.ts                  # config do Phaser
  data/
    spectra.ts             # os 5 espectros: cores, verbos, modificadores
    levels.ts              # salas desenhadas em tiles
  entities/
    Player.ts              # controller e verbos por espectro
  systems/
    Resonance.ts           # roda, níveis de ressonância (+ testes)
    AudioFx.ts             # efeitos sonoros sintetizados (WebAudio, sem assets)
  scenes/
    BootScene.ts           # texturas procedurais
    TitleScene.ts / ZoneScene.ts / HUDScene.ts / EndScene.ts
```

Sem assets externos: texturas e sons são gerados em tempo de execução.
