import Phaser from 'phaser';

/** Gera todas as texturas proceduralmente - o jogo não usa assets externos. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // Pixel branco (base para retângulos tingidos).
    g.fillStyle(0xffffff).fillRect(0, 0, 2, 2);
    g.generateTexture('px', 2, 2);
    g.clear();

    // Jogador: retângulo arredondado branco 12x16.
    g.fillStyle(0xffffff).fillRoundedRect(0, 0, 12, 16, 3);
    g.generateTexture('player', 12, 16);
    g.clear();

    // Moeda: losango.
    g.fillStyle(0xffffff);
    g.beginPath();
    g.moveTo(5, 0);
    g.lineTo(10, 5);
    g.lineTo(5, 10);
    g.lineTo(0, 5);
    g.closePath();
    g.fillPath();
    g.generateTexture('coin', 10, 10);
    g.clear();

    // Espinho: triângulo 16x8.
    g.fillStyle(0xffffff);
    g.beginPath();
    g.moveTo(0, 8);
    g.lineTo(8, 0);
    g.lineTo(16, 8);
    g.closePath();
    g.fillPath();
    g.generateTexture('spike', 16, 8);
    g.clear();

    // Orbe perigosa.
    g.fillStyle(0xffffff).fillCircle(6, 6, 6);
    g.fillStyle(0x000000).fillCircle(3, 4, 1.2);
    g.fillStyle(0x000000).fillCircle(8, 4, 1.2);
    g.generateTexture('orb', 12, 12);
    g.clear();

    // Porta.
    g.lineStyle(2, 0xffffff, 1);
    g.strokeRoundedRect(1, 1, 14, 30, 3);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(3, 3, 10, 26, 2);
    g.generateTexture('door', 16, 32);
    g.clear();

    // Afinador de jogador (círculo interno) e de ambiente (anel interno).
    g.lineStyle(2, 0xffffff, 1);
    g.strokeRoundedRect(1, 1, 10, 10, 2);
    g.fillStyle(0xffffff).fillCircle(6, 6, 2.4);
    g.generateTexture('chip_player', 12, 12);
    g.clear();

    g.lineStyle(2, 0xffffff, 1);
    g.strokeRoundedRect(1, 1, 10, 10, 2);
    g.lineStyle(1.5, 0xffffff, 1);
    g.strokeCircle(6, 6, 3.2);
    g.generateTexture('chip_env', 12, 12);
    g.clear();

    // Símbolos da roda.
    g.fillStyle(0xffffff);
    g.fillCircle(5, 5, 4);
    g.generateTexture('sym_circle', 10, 10);
    g.clear();

    g.fillStyle(0xffffff);
    g.beginPath();
    g.moveTo(5, 0);
    g.lineTo(10, 9);
    g.lineTo(0, 9);
    g.closePath();
    g.fillPath();
    g.generateTexture('sym_triangle', 10, 10);
    g.clear();

    g.fillStyle(0xffffff);
    g.fillEllipse(5, 5, 8, 5);
    g.fillRect(4, 5, 2, 4);
    g.generateTexture('sym_leaf', 10, 10);
    g.clear();

    g.fillStyle(0xffffff);
    g.fillRect(1, 1, 8, 8);
    g.generateTexture('sym_square', 10, 10);
    g.clear();

    g.fillStyle(0xffffff);
    g.beginPath();
    g.moveTo(5, 0);
    g.lineTo(10, 5);
    g.lineTo(5, 10);
    g.lineTo(0, 5);
    g.closePath();
    g.fillPath();
    g.generateTexture('sym_diamond', 10, 10);
    g.clear();

    g.destroy();

    this.scene.start('Title');
  }
}
