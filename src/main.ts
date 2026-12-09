import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { EndScene } from './scenes/EndScene';
import { HUDScene } from './scenes/HUDScene';
import { TitleScene } from './scenes/TitleScene';
import { ZoneScene } from './scenes/ZoneScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 480,
  height: 272,
  pixelArt: true,
  backgroundColor: '#0b0b14',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 950 },
      debug: false,
    },
  },
  scene: [BootScene, TitleScene, ZoneScene, HUDScene, EndScene],
});

// Exposto para depuração/QA automatizado no navegador.
(window as unknown as { game: Phaser.Game }).game = game;
