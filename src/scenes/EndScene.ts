import Phaser from 'phaser';
import { SPECTRA, SpectrumId, WHEEL } from '../data/spectra';

export class EndScene extends Phaser.Scene {
  constructor() {
    super('End');
  }

  create(): void {
    const cx = 240;
    const counts = (this.registry.get('counts') ?? {}) as Record<SpectrumId, number>;
    const total = WHEEL.reduce((acc, id) => acc + (counts[id] ?? 0), 0);

    this.add
      .text(cx, 60, 'FIM DO ACORDE', {
        fontFamily: 'monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, 86, 'o mundo Sinfonia voltou a soar', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#8a8fa8',
      })
      .setOrigin(0.5);

    WHEEL.forEach((id, i) => {
      const s = SPECTRA[id];
      const y = 122 + i * 18;
      this.add.image(190, y, `sym_${s.symbol}`).setTint(s.color).setScale(0.8);
      this.add.text(204, y - 5, `${s.name} · ${s.item}`, {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: s.css,
      });
      this.add
        .text(300, y - 5, `× ${counts[id] ?? 0}`, { fontFamily: 'monospace', fontSize: '8px', color: '#cfd3e6' })
        .setOrigin(1, 0);
    });

    this.add
      .text(cx, 222, `Luz coletada: ${total}`, {
        fontFamily: 'monospace',
        fontSize: '9px',
        color: '#ffd04a',
      })
      .setOrigin(0.5);

    const enter = this.add
      .text(cx, 248, 'ENTER para voltar ao início', {
        fontFamily: 'monospace',
        fontSize: '8px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: enter, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.input.keyboard!.once('keydown-ENTER', () => this.scene.start('Title'));
  }
}
