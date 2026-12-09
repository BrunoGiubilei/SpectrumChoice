import Phaser from 'phaser';
import { SPECTRA, SpectrumId, WHEEL } from '../data/spectra';
import { ResonanceLevel } from '../systems/Resonance';

export interface HudState {
  player: SpectrumId;
  env: SpectrumId;
  resonance: ResonanceLevel;
  affinity: Record<SpectrumId, number>;
  playerChip?: { spectrum: SpectrumId; remaining: number; duration: number };
  envChip?: { spectrum: SpectrumId; remaining: number; duration: number };
  ring: number;
  shield: number;
  roomName: string;
  hint?: string;
  hintAt: number;
  counts: Record<SpectrumId, number>;
}

const WHEEL_CENTER = { x: 40, y: 220 };
const WHEEL_RADIUS = 24;
const RESONANCE_LABELS = ['RESSONÂNCIA', 'PARCIAL', 'DISSONÂNCIA'];
const RESONANCE_COLORS = ['#9ef0b0', '#e8d98a', '#ff8a8a'];

interface Slot {
  id: SpectrumId;
  x: number;
  y: number;
}

export class HUDScene extends Phaser.Scene {
  private g!: Phaser.GameObjects.Graphics;
  private slots: Slot[] = [];
  private symbols: Map<SpectrumId, Phaser.GameObjects.Image> = new Map();
  private chipIcons: { player?: Phaser.GameObjects.Image; env?: Phaser.GameObjects.Image } = {};
  private coinIcons: Phaser.GameObjects.Image[] = [];
  private countTexts: Phaser.GameObjects.Text[] = [];
  private roomText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private resonanceText!: Phaser.GameObjects.Text;
  private lastCounts = '';
  private lastRoom = '';
  private lastResonance = -1;

  constructor() {
    super('HUD');
  }

  create(): void {
    this.g = this.add.graphics().setDepth(1);

    WHEEL.forEach((id, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / WHEEL.length;
      const slot: Slot = {
        id,
        x: WHEEL_CENTER.x + Math.cos(angle) * WHEEL_RADIUS,
        y: WHEEL_CENTER.y + Math.sin(angle) * WHEEL_RADIUS,
      };
      this.slots.push(slot);
      const sym = this.add
        .image(slot.x, slot.y, `sym_${SPECTRA[id].symbol}`)
        .setDepth(2)
        .setTint(0x0b0b14)
        .setScale(0.7);
      this.symbols.set(id, sym);
    });

    this.resonanceText = this.add
      .text(WHEEL_CENTER.x, WHEEL_CENTER.y + WHEEL_RADIUS + 18, '', {
        fontFamily: 'monospace',
        fontSize: '6px',
        color: '#9ef0b0',
      })
      .setOrigin(0.5)
      .setDepth(2);

    this.chipIcons.player = this.add
      .image(190, 14, 'chip_player')
      .setDepth(2)
      .setVisible(false);
    this.chipIcons.env = this.add
      .image(250, 14, 'chip_env')
      .setDepth(2)
      .setVisible(false);

    for (let i = 0; i < 5; i++) {
      const x = 346 + i * 27;
      this.coinIcons.push(this.add.image(x, 12, 'coin').setTint(SPECTRA[WHEEL[i]].color).setDepth(2).setScale(0.8));
      this.countTexts.push(
        this.add
          .text(x + 6, 12, '0', { fontFamily: 'monospace', fontSize: '7px', color: '#cfd3e6' })
          .setOrigin(0, 0.5)
          .setDepth(2),
      );
    }

    this.roomText = this.add
      .text(8, 6, '', { fontFamily: 'monospace', fontSize: '7px', color: '#cfd3e6' })
      .setDepth(2);

    this.hintText = this.add
      .text(240, 262, '', {
        fontFamily: 'monospace',
        fontSize: '7px',
        color: '#9aa0b8',
        align: 'center',
        wordWrap: { width: 420 },
      })
      .setOrigin(0.5)
      .setDepth(2);
  }

  update(): void {
    const hud = this.registry.get('hud') as HudState | undefined;
    if (!hud) return;

    const g = this.g;
    g.clear();

    // Roda de espectros.
    for (const slot of this.slots) {
      const s = SPECTRA[slot.id];
      const isPlayer = slot.id === hud.player;
      const isEnv = slot.id === hud.env;
      g.fillStyle(s.color, isPlayer ? 0.95 : 0.3);
      g.fillCircle(slot.x, slot.y, 8);
      if (isPlayer) {
        g.lineStyle(1.5, 0xffffff, 0.95);
        g.strokeCircle(slot.x, slot.y, 10);
      }
      if (isEnv) {
        g.lineStyle(1, s.color, 1);
        g.strokeCircle(slot.x, slot.y, 12);
        g.fillStyle(s.color, 1);
        g.fillCircle(slot.x, slot.y - 13, 1.5);
      }
      // Arco de afinidade.
      const aff = hud.affinity[slot.id] ?? 0;
      if (aff > 0) {
        g.lineStyle(1, 0xffffff, 0.55);
        g.beginPath();
        g.arc(slot.x, slot.y, 13.5, -Math.PI / 2, -Math.PI / 2 + (aff / 100) * Math.PI * 2);
        g.strokePath();
      }
      this.symbols.get(slot.id)?.setAlpha(isPlayer ? 0.95 : 0.45);
    }

    // Escudo.
    if (hud.shield > 0) {
      g.fillStyle(0xffffff, 0.9).fillCircle(WHEEL_CENTER.x + 34, WHEEL_CENTER.y, 2.5);
    }

    // Timers de afinador.
    this.chipIcons.player?.setVisible(!!hud.playerChip).setTint(hud.playerChip ? SPECTRA[hud.playerChip.spectrum].color : 0xffffff);
    this.chipIcons.env?.setVisible(!!hud.envChip).setTint(hud.envChip ? SPECTRA[hud.envChip.spectrum].color : 0xffffff);
    if (hud.playerChip) {
      const ratio = hud.playerChip.remaining / hud.playerChip.duration;
      g.fillStyle(SPECTRA[hud.playerChip.spectrum].color, 0.9).fillRect(184, 22, 44 * ratio, 2);
    }
    if (hud.envChip) {
      const ratio = hud.envChip.remaining / hud.envChip.duration;
      g.fillStyle(SPECTRA[hud.envChip.spectrum].color, 0.9).fillRect(244, 22, 44 * ratio, 2);
    }

    // Contadores.
    const countsKey = WHEEL.map((id) => hud.counts[id]).join(',');
    if (countsKey !== this.lastCounts) {
      this.lastCounts = countsKey;
      WHEEL.forEach((id, i) => this.countTexts[i].setText(String(hud.counts[id] ?? 0)));
    }

    if (hud.roomName !== this.lastRoom) {
      this.lastRoom = hud.roomName;
      this.roomText.setText(hud.roomName);
      this.roomText.setAlpha(1);
      this.tweens.killTweensOf(this.roomText);
      this.tweens.add({ targets: this.roomText, alpha: 0, delay: 3200, duration: 600 });
    }

    if (hud.resonance !== this.lastResonance) {
      this.lastResonance = hud.resonance;
      this.resonanceText.setText(RESONANCE_LABELS[hud.resonance]);
      this.resonanceText.setColor(RESONANCE_COLORS[hud.resonance]);
    }

    if (hud.hint && hud.hint !== this.hintText.text) {
      this.hintText.setText(hud.hint);
      this.hintText.setAlpha(1);
    }
    const hintAge = this.time.now - hud.hintAt;
    this.hintText.setAlpha(Phaser.Math.Clamp(1 - (hintAge - 6000) / 1000, 0, 1) * 0.9);
  }
}
