import Phaser from 'phaser';
import { SPECTRA, SpectrumId } from '../data/spectra';

export const BASE_GRAVITY = 950;

export class Player extends Phaser.Physics.Arcade.Sprite {
  spectrum: SpectrumId = 'azul';
  pending: SpectrumId | null = null;
  tuneEndsAt = 0;
  cooldownUntil = 0;
  affinity: Record<SpectrumId, number> = {
    azul: 0,
    vermelho: 0,
    verde: 0,
    amarelo: 0,
    roxo: 0,
  };
  shield = 0;
  invulnUntil = 0;
  revealUntil = 0;
  blinkReadyAt = 0;
  dashReadyAt = 0;
  pounding = false;
  /** Marca o frame em que o Impacto pousou - a cena consome para quebrar blocos. */
  poundImpact = false;
  facing: 1 | -1 = 1;

  private doubleJumpLeft = 0;
  private wasOnFloor = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(10, 14).setOffset(1, 2);
    body.setMaxVelocity(300, 620);
    body.setCollideWorldBounds(false);
    this.setDepth(20);
    this.applySpectrum('azul');
  }

  get bodyArcade(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  get stats() {
    return SPECTRA[this.spectrum];
  }

  get isTuning(): boolean {
    return this.pending !== null;
  }

  get tuneProgress(): number {
    if (!this.pending) return 1;
    return Phaser.Math.Clamp(1 - (this.tuneEndsAt - this.scene.time.now) / 1200, 0, 1);
  }

  applySpectrum(id: SpectrumId): void {
    this.spectrum = id;
    this.setTint(SPECTRA[id].color);
    this.pounding = false;
  }

  /** Inicia troca. Retorna false se não pode trocar agora. */
  startTune(target: SpectrumId): boolean {
    const now = this.scene.time.now;
    if (this.isTuning || now < this.cooldownUntil || target === this.spectrum) return false;
    this.pending = target;
    const fast = this.affinity[target] >= 70;
    this.tuneEndsAt = now + (fast ? 320 : 1200);
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 1, to: 0.35 },
      duration: 90,
      yoyo: true,
      repeat: fast ? 1 : 5,
      onComplete: () => this.setAlpha(1),
    });
    return true;
  }

  /** Chamado a cada frame: conclui a troca quando o tempo acaba. */
  tickTune(now: number): SpectrumId | null {
    if (this.pending && now >= this.tuneEndsAt) {
      const done = this.pending;
      this.pending = null;
      this.cooldownUntil = now + 400;
      this.applySpectrum(done);
      return done;
    }
    return null;
  }

  move(dir: -1 | 0 | 1, dtMs: number): void {
    const body = this.bodyArcade;
    const s = this.stats;
    if (dir !== 0) {
      this.facing = dir;
      this.setFlipX(dir < 0);
      const target = 150 * s.speed * dir;
      body.velocity.x = Phaser.Math.Linear(body.velocity.x, target, 1 - Math.exp(-dtMs / 55));
    } else {
      body.velocity.x *= Math.exp((-dtMs / 110) * s.drag);
    }
  }

  jump(held: boolean): void {
    const body = this.bodyArcade;
    if (body.blocked.down) {
      body.velocity.y = -345 * this.stats.jump;
      this.doubleJumpLeft = this.spectrum === 'verde' ? 1 : 0;
      this.pounding = false;
      this.squash(1.15, 0.85);
    } else if (this.doubleJumpLeft > 0) {
      this.doubleJumpLeft--;
      body.velocity.y = -300;
      this.squash(1.1, 0.9);
    }
    if (!held && body.velocity.y < -140) body.velocity.y = -140;
  }

  cutJump(): void {
    const body = this.bodyArcade;
    if (body.velocity.y < -140) body.velocity.y = -140;
  }

  /** Verbo do espectro atual. O retorno indica o que aconteceu. */
  verb(): 'pound' | 'dash' | 'reveal' | 'blink' | 'glide' | 'none' {
    const now = this.scene.time.now;
    const body = this.bodyArcade;
    switch (this.spectrum) {
      case 'amarelo':
        if (!body.blocked.down) {
          this.pounding = true;
          body.velocity.x = 0;
          body.velocity.y = 640;
          return 'pound';
        }
        return 'none';
      case 'vermelho':
        if (now >= this.dashReadyAt) {
          this.dashReadyAt = now + 1200;
          body.velocity.x = this.facing * 340;
          return 'dash';
        }
        return 'none';
      case 'verde':
        this.revealUntil = now + 2500;
        this.affinity.verde = Math.min(100, this.affinity.verde + 12);
        return 'reveal';
      case 'roxo':
        if (now >= this.blinkReadyAt) {
          this.blinkReadyAt = now + 1500;
          return 'blink';
        }
        return 'none';
      case 'azul':
        return 'glide';
    }
  }

  tick(dtMs: number, jumpHeld: boolean): void {
    const body = this.bodyArcade;
    const s = this.stats;
    body.setGravityY(BASE_GRAVITY * (s.gravity - 1));

    // Planar (azul): segurar pulo limita a queda.
    if (this.spectrum === 'azul' && jumpHeld && !body.blocked.down && body.velocity.y > 90) {
      body.velocity.y = 90;
    }

    if (this.pounding) {
      body.velocity.x *= Math.exp(-dtMs / 60);
    }

    if (body.velocity.y > 600) body.velocity.y = 600;

    const onFloor = body.blocked.down;
    if (onFloor && !this.wasOnFloor) {
      this.squash(0.85, 1.15);
      if (this.pounding) {
        this.pounding = false;
        this.poundImpact = true;
      }
    }
    if (onFloor) this.doubleJumpLeft = this.spectrum === 'verde' ? 1 : 0;
    this.wasOnFloor = onFloor;

    // Afinidade passiva por atitude.
    const dt = dtMs / 1000;
    if (onFloor && Math.abs(body.velocity.x) > 40) {
      this.affinity.vermelho = Math.min(100, this.affinity.vermelho + 7 * dt);
    } else if (onFloor && Math.abs(body.velocity.x) <= 5) {
      this.affinity.azul = Math.min(100, this.affinity.azul + 5 * dt);
    }
    if (this.revealUntil > this.scene.time.now) {
      this.affinity.verde = Math.min(100, this.affinity.verde + 4 * dt);
    }

    // Piscar quando invulnerável.
    if (this.scene.time.now < this.invulnUntil) {
      this.setAlpha(Math.sin(this.scene.time.now / 40) > 0 ? 1 : 0.35);
    } else if (!this.isTuning) {
      this.setAlpha(1);
    }
  }

  private squash(sx: number, sy: number): void {
    this.scene.tweens.add({
      targets: this,
      scaleX: sx,
      scaleY: sy,
      duration: 70,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.setScale(1, 1);
      },
    });
  }
}
