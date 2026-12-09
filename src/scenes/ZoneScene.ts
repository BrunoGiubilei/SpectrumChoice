import Phaser from 'phaser';
import { ChipDef, CoinDef, OrbDef, PlatformDef, ROOM_H, ROOM_W, ROOMS, Rect, RoomDef, TILE } from '../data/levels';
import { SPECTRA, SpectrumId, SPECTRUM_IDS, WHEEL } from '../data/spectra';
import { Player } from '../entities/Player';
import { audio } from '../systems/AudioFx';
import { resonanceLevel, ResonanceLevel, RESONANCE_EFFECTS } from '../systems/Resonance';
import type { HudState } from './HUDScene';

interface ZoneData {
  room?: number;
}

interface PlatformEntry {
  def: PlatformDef;
  sprite: Phaser.Physics.Arcade.Image;
  broken: boolean;
}

interface ChipState {
  spectrum: SpectrumId;
  endsAt: number;
  duration: number;
  restore?: SpectrumId;
}

interface CoinEntry {
  def: CoinDef;
  img: Phaser.GameObjects.Image;
  id: string;
}

interface ChipEntry {
  def: ChipDef;
  img: Phaser.GameObjects.Image;
}

interface OrbEntry {
  def: OrbDef;
  img: Phaser.GameObjects.Image;
  tween: Phaser.Tweens.Tween;
}

const playerBox = (p: Player): Rect => ({ x: p.x - 5, y: p.y - 6, w: 10, h: 14 });

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class ZoneScene extends Phaser.Scene {
  private roomIndex = 0;
  private room!: RoomDef;
  private player!: Player;
  private platformGroup!: Phaser.Physics.Arcade.StaticGroup;
  private platforms: PlatformEntry[] = [];
  private coinSprites: CoinEntry[] = [];
  private chipSprites: ChipEntry[] = [];
  private orbSprites: OrbEntry[] = [];
  private aura!: Phaser.GameObjects.Graphics;
  private ringGfx!: Phaser.GameObjects.Graphics;
  private tintRect!: Phaser.GameObjects.Rectangle;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private playerChip?: ChipState;
  private envChip?: ChipState;
  private ringCharge = 0;
  private dying = false;
  private transitioning = false;
  private hintAt = 0;
  private lastLevel: ResonanceLevel = -1 as ResonanceLevel;

  constructor() {
    super('Zone');
  }

  create(data: ZoneData): void {
    this.roomIndex = data.room ?? 0;
    this.room = ROOMS[this.roomIndex];
    this.dying = false;
    this.transitioning = false;
    this.ringCharge = 0;
    this.playerChip = undefined;
    this.envChip = undefined;
    this.platforms = [];
    this.coinSprites = [];
    this.chipSprites = [];
    this.orbSprites = [];
    this.lastLevel = -1 as ResonanceLevel;

    if (!this.registry.has('collected')) this.registry.set('collected', new Set<string>());
    if (!this.registry.has('counts')) {
      this.registry.set('counts', { azul: 0, vermelho: 0, verde: 0, amarelo: 0, roxo: 0 });
    }

    this.physics.world.setBounds(0, 0, ROOM_W, 600);
    this.cameras.main.setBackgroundColor('#0d0e18');
    this.cameras.main.fadeIn(220);

    this.buildBackground();
    this.buildPlatforms();
    this.buildSpikes();
    this.buildOrbs();
    this.buildCoins();
    this.buildChips();
    this.buildGoal();

    this.player = new Player(this, this.room.spawn.x, this.room.spawn.y);
    this.physics.add.collider(this.player, this.platformGroup);

    this.aura = this.add.graphics().setDepth(19);
    this.ringGfx = this.add.graphics().setDepth(21);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys({
      A: 'A',
      D: 'D',
      W: 'W',
      S: 'S',
      X: 'X',
      J: 'J',
      Q: 'Q',
      E: 'E',
      R: 'R',
      M: 'M',
      one: 'ONE',
      two: 'TWO',
      three: 'THREE',
      four: 'FOUR',
      five: 'FIVE',
    }) as Record<string, Phaser.Input.Keyboard.Key>;

    if (!this.scene.isActive('HUD')) this.scene.launch('HUD');
    this.hintAt = this.time.now;
  }

  // ---------- construção da sala ----------

  private buildBackground(): void {
    this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, 0x0d0e18).setDepth(0);
    const rng = new Phaser.Math.RandomDataGenerator([this.room.id]);
    for (let i = 0; i < 46; i++) {
      this.add
        .circle(rng.between(8, ROOM_W - 8), rng.between(8, ROOM_H - 8), rng.realInRange(0.4, 1.5), 0xffffff, rng.realInRange(0.05, 0.2))
        .setDepth(0);
    }
    this.tintRect = this.add.rectangle(ROOM_W / 2, ROOM_H / 2, ROOM_W, ROOM_H, SPECTRA[this.room.env].color, 0.08).setDepth(1);
  }

  private buildPlatforms(): void {
    this.platformGroup = this.physics.add.staticGroup();
    for (const def of this.room.platforms) {
      const cx = def.x + def.w / 2;
      const cy = def.y + def.h / 2;
      const img = this.platformGroup.create(cx, cy, 'px') as Phaser.Physics.Arcade.Image;
      img.setDisplaySize(def.w, def.h).setDepth(5);
      img.refreshBody();
      this.platforms.push({ def, sprite: img, broken: false });
    }
  }

  private buildSpikes(): void {
    for (const sp of this.room.spikes) {
      const cols = Math.max(1, Math.round(sp.w / TILE));
      const tw = sp.w / cols;
      for (let i = 0; i < cols; i++) {
        this.add
          .image(sp.x + i * tw + tw / 2, sp.y + 4, 'spike')
          .setDisplaySize(tw, 8)
          .setTint(0xff6a8a)
          .setDepth(6)
          .setAlpha(0.95);
      }
    }
  }

  private buildOrbs(): void {
    for (const o of this.room.orbs) {
      const img = this.add.image(o.x + o.w / 2, o.y + o.h / 2, 'orb').setTint(0xff6a8a).setDepth(6);
      const target = o.axis === 'x' ? o.x + o.range : o.y + o.range;
      const tween = this.tweens.add({
        targets: img,
        ...(o.axis === 'x' ? { x: target } : { y: target }),
        duration: (o.range / o.speed) * 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.orbSprites.push({ def: o, img, tween });
    }
  }

  private buildCoins(): void {
    const collected = this.registry.get('collected') as Set<string>;
    this.room.coins.forEach((c, i) => {
      const id = `${this.room.id}:${i}`;
      if (collected.has(id)) return;
      const img = this.add.image(c.x, c.y, 'coin').setTint(SPECTRA[c.spectrum].color).setDepth(12);
      this.tweens.add({
        targets: img,
        y: c.y - 2,
        duration: 800 + i * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.coinSprites.push({ def: c, img, id });
    });
  }

  private buildChips(): void {
    for (const c of this.room.chips) {
      const img = this.add
        .image(c.x, c.y, c.target === 'player' ? 'chip_player' : 'chip_env')
        .setTint(SPECTRA[c.spectrum].color)
        .setDepth(12);
      this.tweens.add({ targets: img, alpha: 0.45, duration: 500, yoyo: true, repeat: -1 });
      this.chipSprites.push({ def: c, img });
    }
  }

  private buildGoal(): void {
    const g = this.room.goal;
    this.add
      .image(g.x + g.w / 2, g.y + g.h / 2, 'door')
      .setTint(SPECTRA[this.room.env].color)
      .setDepth(7)
      .setAlpha(0.95);
    this.add
      .rectangle(g.x + g.w / 2, g.y + g.h / 2, g.w + 6, g.h + 6, SPECTRA[this.room.env].color, 0.08)
      .setDepth(4);
  }

  // ---------- loop ----------

  update(time: number, delta: number): void {
    if (this.dying || this.transitioning) return;
    const dt = Math.min(delta, 50);
    const now = time;

    // ---- input ----
    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const dir: -1 | 0 | 1 = left === right ? 0 : left ? -1 : 1;
    this.player.move(dir, dt);

    const jumpKeys = [this.cursors.space, this.keys.W, this.cursors.up];
    const jumpDown = jumpKeys.some((k) => Phaser.Input.Keyboard.JustDown(k));
    const jumpUp = jumpKeys.some((k) => Phaser.Input.Keyboard.JustUp(k));
    const jumpHeld = jumpKeys.some((k) => k.isDown);
    if (jumpDown) {
      const wasAirborne = !this.player.bodyArcade.blocked.down;
      this.player.jump(jumpHeld);
      audio.jump();
      if (wasAirborne && this.player.spectrum === 'verde') audio.doubleJump();
    }
    if (jumpUp) this.player.cutJump();

    if (Phaser.Input.Keyboard.JustDown(this.keys.X) || Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      this.handleVerb();
    }

    const digitKeys = [this.keys.one, this.keys.two, this.keys.three, this.keys.four, this.keys.five];
    digitKeys.forEach((key, i) => {
      if (Phaser.Input.Keyboard.JustDown(key)) this.requestSwitch(SPECTRUM_IDS[i]);
    });
    if (Phaser.Input.Keyboard.JustDown(this.keys.Q)) this.cycle(-1);
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.cycle(1);

    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart({ room: this.roomIndex });
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.M)) audio.muted = !audio.muted;

    // ---- troca de espectro ----
    const tuned = this.player.tickTune(now);
    if (tuned) audio.switchTo(tuned);

    if (this.playerChip && now >= this.playerChip.endsAt) {
      this.player.applySpectrum(this.playerChip.restore ?? this.player.spectrum);
      this.playerChip = undefined;
    }
    if (this.envChip && now >= this.envChip.endsAt) this.envChip = undefined;

    // ---- física ----
    this.player.tick(dt, jumpHeld);

    const env = this.effectiveEnv();
    const level = resonanceLevel(this.player.spectrum, env);

    // ---- mundo ----
    this.updatePlatforms(now);
    this.checkPoundBreak();
    this.updateCoins();
    this.checkChips(now);
    this.checkHazards();
    this.checkGoal();
    this.updateRing(level, dt);
    this.updateOrbs(level);
    this.updateVisuals(env, level, now);
    this.publishHud(env, level, now);

    if (this.player.y > ROOM_H + 24) this.die();
  }

  private effectiveEnv(): SpectrumId {
    return this.envChip?.spectrum ?? this.room.env;
  }

  // ---- troca ----

  private requestSwitch(target: SpectrumId): void {
    if (this.playerChip) {
      audio.deny();
      return;
    }
    if (!this.player.startTune(target)) {
      if (!this.player.isTuning && target !== this.player.spectrum) audio.deny();
    }
  }

  private cycle(step: number): void {
    const idx = WHEEL.indexOf(this.player.spectrum);
    const next = WHEEL[(idx + step + WHEEL.length) % WHEEL.length];
    this.requestSwitch(next);
  }

  // ---- verbos ----

  private handleVerb(): void {
    const result = this.player.verb();
    switch (result) {
      case 'pound':
        audio.pound();
        break;
      case 'dash':
        audio.dash();
        this.trail(SPECTRA.vermelho.color);
        break;
      case 'blink':
        this.doBlink();
        break;
      case 'reveal':
        audio.reveal();
        this.revealPulse();
        break;
      default:
        break;
    }
  }

  private doBlink(): void {
    const p = this.player;
    const step = 4;
    const maxDist = 80;
    let target = p.x;
    for (let d = step; d <= maxDist; d += step) {
      const nx = p.x + p.facing * d;
      if (this.blockedAt(nx, p.y)) break;
      target = nx;
    }
    if (target !== p.x) {
      this.trail(SPECTRA.roxo.color);
      p.setPosition(Phaser.Math.Clamp(target, 8, ROOM_W - 8), p.y);
      p.affinity.roxo = Math.min(100, p.affinity.roxo + 18);
      audio.blink();
    } else {
      audio.deny();
    }
  }

  private blockedAt(x: number, y: number): boolean {
    const box: Rect = { x: x - 5, y: y - 6, w: 10, h: 14 };
    for (const p of this.platforms) {
      if (p.broken || p.def.illusion) continue;
      if (p.def.kind === 'structural' && overlaps(box, p.def)) return true;
    }
    return false;
  }

  private trail(color: number): void {
    const rect = this.add.rectangle(this.player.x, this.player.y, 10, 14, color, 0.5).setDepth(18);
    this.tweens.add({
      targets: rect,
      alpha: 0,
      scaleX: 2.2,
      duration: 220,
      onComplete: () => rect.destroy(),
    });
  }

  private revealPulse(): void {
    const c = this.add.circle(this.player.x, this.player.y, 8, 0x5ad46a, 0.3).setDepth(18);
    this.tweens.add({
      targets: c,
      scale: 11,
      alpha: 0,
      duration: 500,
      onComplete: () => c.destroy(),
    });
  }

  // ---- plataformas ----

  private updatePlatforms(now: number): void {
    const reveal = now < this.player.revealUntil;
    for (const p of this.platforms) {
      if (p.broken) continue;
      const d = p.def;
      let solid = true;
      let alpha = 1;
      let tint = 0x2e3348;
      if (d.illusion) {
        tint = 0x7a5aa8;
        alpha = 0.5;
      } else if (d.cracked) {
        tint = 0x9c7a44;
      } else if (d.kind === 'extra' && d.spectrum) {
        tint = SPECTRA[d.spectrum].color;
        if (d.hidden) {
          solid = reveal;
          alpha = solid ? 0.9 : 0.06;
        } else {
          solid = this.player.spectrum === d.spectrum;
          alpha = solid ? 0.9 : 0.16;
        }
      }
      const body = p.sprite.body as Phaser.Physics.Arcade.StaticBody;
      body.enable = solid;
      p.sprite.setTint(tint).setAlpha(alpha);
    }
  }

  private checkPoundBreak(): void {
    if (!this.player.pounding && !this.player.poundImpact) return;
    const box = playerBox(this.player);
    for (const p of this.platforms) {
      if (p.broken || !p.def.cracked) continue;
      // Margem de 3px: o corpo nunca "invade" um bloco sólido, então o toque exato conta.
      const margin = 3;
      const hit = { x: p.def.x - margin, y: p.def.y - margin, w: p.def.w + margin * 2, h: p.def.h + margin * 2 };
      if (overlaps(box, hit)) this.breakCracked(p);
    }
    this.player.poundImpact = false;
  }

  private breakCracked(entry: PlatformEntry): void {
    entry.broken = true;
    const { x, y, w, h } = entry.def;
    entry.sprite.destroy();
    audio.pound();
    this.player.affinity.amarelo = Math.min(100, this.player.affinity.amarelo + 25);
    this.cameras.main.shake(90, 0.006);
    for (let i = 0; i < 10; i++) {
      const piece = this.add
        .rectangle(x + Math.random() * w, y + Math.random() * h, 4, 4, 0x9c7a44)
        .setDepth(15);
      this.tweens.add({
        targets: piece,
        x: piece.x + Phaser.Math.Between(-34, 34),
        y: piece.y + Phaser.Math.Between(-28, 22),
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: 500,
        onComplete: () => piece.destroy(),
      });
    }
  }

  // ---- coletáveis ----

  private updateCoins(): void {
    for (const c of this.coinSprites) {
      const match = this.player.spectrum === c.def.spectrum;
      c.img.setAlpha(match ? 1 : 0.3);
      if (match && Phaser.Math.Distance.Between(this.player.x, this.player.y, c.def.x, c.def.y) < 13) {
        this.collectCoin(c);
      }
    }
  }

  private collectCoin(entry: CoinEntry): void {
    const collected = this.registry.get('collected') as Set<string>;
    collected.add(entry.id);
    const counts = { ...(this.registry.get('counts') as Record<SpectrumId, number>) };
    counts[entry.def.spectrum] = (counts[entry.def.spectrum] ?? 0) + 1;
    this.registry.set('counts', counts);
    this.player.affinity.verde = Math.min(100, this.player.affinity.verde + 10);
    audio.collect(entry.def.spectrum);
    this.spawnBurst(entry.def.x, entry.def.y, SPECTRA[entry.def.spectrum].color);
    entry.img.destroy();
    this.coinSprites = this.coinSprites.filter((c) => c !== entry);
  }

  private checkChips(now: number): void {
    for (const c of [...this.chipSprites]) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, c.def.x, c.def.y) < 13) {
        audio.chip();
        this.spawnBurst(c.def.x, c.def.y, SPECTRA[c.def.spectrum].color);
        if (c.def.target === 'player') {
          this.player.pending = null;
          this.playerChip = {
            spectrum: c.def.spectrum,
            endsAt: now + c.def.duration,
            duration: c.def.duration,
            restore: this.player.spectrum,
          };
          this.player.applySpectrum(c.def.spectrum);
        } else {
          this.envChip = { spectrum: c.def.spectrum, endsAt: now + c.def.duration, duration: c.def.duration };
        }
        c.img.destroy();
        this.chipSprites = this.chipSprites.filter((e) => e !== c);
      }
    }
  }

  private spawnBurst(x: number, y: number, color: number): void {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const c = this.add.circle(x, y, 1.6, color, 0.9).setDepth(18);
      this.tweens.add({
        targets: c,
        x: x + Math.cos(angle) * 18,
        y: y + Math.sin(angle) * 18,
        alpha: 0,
        duration: 350,
        onComplete: () => c.destroy(),
      });
    }
  }

  // ---- perigos e objetivo ----

  private checkHazards(): void {
    const box = playerBox(this.player);
    for (const sp of this.room.spikes) {
      if (overlaps(box, { x: sp.x + 2, y: sp.y - 2, w: sp.w - 4, h: 12 })) {
        this.die();
        return;
      }
    }
    for (const o of this.orbSprites) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, o.img.x, o.img.y) < 11) {
        this.die();
        return;
      }
    }
  }

  private checkGoal(): void {
    if (overlaps(playerBox(this.player), this.room.goal)) {
      this.transitioning = true;
      if (this.roomIndex >= ROOMS.length - 1) {
        audio.win();
        this.scene.stop('HUD');
        this.scene.start('End');
      } else {
        audio.roomClear();
        this.cameras.main.fadeOut(220);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.restart({ room: this.roomIndex + 1 });
        });
      }
    }
  }

  private die(): void {
    if (this.dying) return;
    const now = this.time.now;
    if (now < this.player.invulnUntil) return;
    if (this.player.shield > 0) {
      this.player.shield = 0;
      this.player.invulnUntil = now + 900;
      this.cameras.main.shake(80, 0.004);
      audio.deny();
      return;
    }
    this.dying = true;
    audio.death();
    this.cameras.main.shake(160, 0.012);
    this.cameras.main.flash(120, 255, 90, 90);
    this.player.bodyArcade.enable = false;
    this.player.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.tweens.add({
      targets: this.player,
      alpha: 0,
      scale: 0.4,
      duration: 260,
      ease: 'Quad.easeIn',
      onComplete: () => this.scene.restart({ room: this.roomIndex }),
    });
  }

  // ---- anel e visuais ----

  private updateRing(level: ResonanceLevel, dt: number): void {
    const rate = RESONANCE_EFFECTS[level].ringRate;
    this.ringCharge = Phaser.Math.Clamp(this.ringCharge + (rate * dt) / 1000, 0, 100);
    if (this.ringCharge >= 100) {
      this.ringCharge = 0;
      if (this.player.shield < 1) {
        this.player.shield = 1;
        audio.shield();
      }
    }
  }

  private updateOrbs(level: ResonanceLevel): void {
    if (level === this.lastLevel) return;
    this.lastLevel = level;
    const speed = RESONANCE_EFFECTS[level].hazardSpeed;
    for (const o of this.orbSprites) o.tween.timeScale = speed;
  }

  private updateVisuals(env: SpectrumId, level: ResonanceLevel, now: number): void {
    this.tintRect.setFillStyle(SPECTRA[env].color, RESONANCE_EFFECTS[level].tintAlpha);

    const p = this.player;
    const color = SPECTRA[p.spectrum].color;
    const pulse = Math.sin(now / 180) * 1.5;

    this.aura.clear();
    this.aura.lineStyle(1, color, 0.7);
    this.aura.strokeCircle(p.x, p.y, 10 + pulse);
    this.aura.fillStyle(color, 0.07);
    this.aura.fillCircle(p.x, p.y, 13);

    this.ringGfx.clear();
    this.ringGfx.lineStyle(1.5, 0xffffff, 0.12);
    this.ringGfx.strokeCircle(p.x, p.y, 16);
    if (this.ringCharge > 0) {
      this.ringGfx.lineStyle(1.5, color, 0.9);
      this.ringGfx.beginPath();
      this.ringGfx.arc(p.x, p.y, 16, -Math.PI / 2, -Math.PI / 2 + (this.ringCharge / 100) * Math.PI * 2);
      this.ringGfx.strokePath();
    }
    if (p.shield > 0) {
      this.ringGfx.lineStyle(1, 0xffffff, 0.6);
      this.ringGfx.strokeCircle(p.x, p.y, 19);
    }
  }

  private publishHud(env: SpectrumId, level: ResonanceLevel, now: number): void {
    const hud: HudState = {
      player: this.player.spectrum,
      env,
      resonance: level,
      affinity: { ...this.player.affinity },
      playerChip: this.playerChip
        ? {
            spectrum: this.playerChip.spectrum,
            remaining: Math.max(0, this.playerChip.endsAt - now),
            duration: this.playerChip.duration,
          }
        : undefined,
      envChip: this.envChip
        ? {
            spectrum: this.envChip.spectrum,
            remaining: Math.max(0, this.envChip.endsAt - now),
            duration: this.envChip.duration,
          }
        : undefined,
      ring: this.ringCharge,
      shield: this.player.shield,
      roomName: `${this.roomIndex + 1}/${ROOMS.length} · ${this.room.name}`,
      hint: this.room.hint,
      hintAt: this.hintAt,
      counts: this.registry.get('counts') as Record<SpectrumId, number>,
    };
    this.registry.set('hud', hud);
  }
}
