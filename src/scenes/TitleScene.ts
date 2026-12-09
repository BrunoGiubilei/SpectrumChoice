import Phaser from 'phaser';
import { SPECTRA, WHEEL } from '../data/spectra';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    const cx = 240;

    // Fundo decorativo: a roda em grande, bem apagada.
    const wheelCx = 240;
    const wheelCy = 136;
    const wheelR = 108;
    WHEEL.forEach((id, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / WHEEL.length;
      const x = wheelCx + Math.cos(angle) * wheelR;
      const y = wheelCy + Math.sin(angle) * wheelR;
      this.add.circle(x, y, 34, SPECTRA[id].color, 0.08);
      this.add
        .image(x, y, `sym_${SPECTRA[id].symbol}`)
        .setTint(SPECTRA[id].color)
        .setAlpha(0.18)
        .setScale(2.4);
    });

    this.add
      .text(cx, 40, 'SPECTRUM CHOICE', {
        fontFamily: 'monospace',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 62, 'um jogo de tons e trocas', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#8a8fa8',
      })
      .setOrigin(0.5);

    WHEEL.forEach((id, i) => {
      const s = SPECTRA[id];
      const y = 96 + i * 17;
      this.add.image(146, y, `sym_${s.symbol}`).setTint(s.color).setScale(0.8);
      this.add.text(160, y - 4, `${s.name} · ${s.alias}`, {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: s.css,
      });
      this.add
        .text(330, y - 4, s.verb, { fontFamily: 'monospace', fontSize: '8px', color: '#9aa0b8' })
        .setOrigin(1, 0);
    });

    this.add
      .text(cx, 204, '← → mover · Espaço pular · X verbo do espectro', {
        fontFamily: 'monospace',
        fontSize: '7px',
        color: '#9aa0b8',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, 216, '1-5 trocar espectro · R reiniciar sala · M som', {
        fontFamily: 'monospace',
        fontSize: '7px',
        color: '#9aa0b8',
      })
      .setOrigin(0.5);

    const enter = this.add
      .text(cx, 244, 'ENTER para começar', {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: enter, alpha: 0.25, duration: 700, yoyo: true, repeat: -1 });

    this.input.keyboard!.once('keydown-ENTER', () => this.start());
    this.input.keyboard!.once('keydown-SPACE', () => this.start());
  }

  private start(): void {
    this.registry.set('collected', new Set<string>());
    this.registry.set('counts', { azul: 0, vermelho: 0, verde: 0, amarelo: 0, roxo: 0 });
    this.scene.start('Zone', { room: 0 });
  }
}
