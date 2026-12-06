/**
 * SISTEMA UNIFICADO DE LUCHADOR - EL CRÍPTIDO (4 FORMAS)
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Incluye: Perro (Base), Cabra, Zorro y Dragón + Metamorfosis Críptica Aleatoria.
 * Sin Final Smash (versión optimizada y completa).
 */

import { ProyectilCriptido, EfectoMistico } from './Proyectiles_Criptido_Cryptid.js';

export const FORMAS_CRIPTIDO = {
    DOG: {
        id: 'DOG',
        nombre: 'El Críptido - Perro (Base)',
        peso: 6.5,
        velocidad: 7.5,
        fuerza: 6.8,
        saltosMax: 2,
        escala: { w: 48, h: 48 },
        spriteSheet: 'Criptido_Perro_Sheet.png',
        offset: { x: 8, y: 12 },
        ataques: {
            jab: { nombre: 'Combo Básico', daño: 3.5, alcance: 40, knockback: 2.2, frames: 4 },
            forwardStrong: { nombre: 'Ataque Fuerte Adelante', daño: 11, alcance: 55, knockback: 8.0, delay: 12 },
            upTilt: { nombre: 'Ataque Antiaéreo', daño: 7, alcance: 46, knockback: 6.5, frames: 3 },
            downAir: { nombre: 'Ataque Aéreo hacia Abajo', daño: 9, alcance: 44, knockback: 7.5, frames: 4 },
            espNeutral: { nombre: 'Orbe Críptico', tipoProyectil: 'ORBE', daño: 6, velocidadBala: 10, cooldown: 45 },
            espLateral: { nombre: 'Torbellino de Pelaje', daño: 8.5, velocidadDash: 14, duracion: 24 },
            espArriba: { nombre: 'Salto Espiral Místico', impulsoY: -13.5, daño: 6, duracion: 20 }
        }
    },
    GOAT: {
        id: 'GOAT',
        nombre: 'La Cabra Críptida',
        peso: 7.2,
        velocidad: 7.2,
        fuerza: 8.2,
        saltosMax: 2,
        escala: { w: 52, h: 52 },
        spriteSheet: 'Criptido_Cabra_Sheet.png',
        offset: { x: 10, y: 14 },
        ataques: {
            jab: { nombre: 'Cornada de Cabra', daño: 4.5, alcance: 42, knockback: 3.0, frames: 4 },
            forwardStrong: { nombre: 'Embestida de Ariete', daño: 13.5, alcance: 60, knockback: 10.0, delay: 16 },
            upTilt: { nombre: 'Cornada Ascendente', daño: 8.5, alcance: 48, knockback: 7.5, frames: 3 },
            downAir: { nombre: 'Pisotón Meteoro', daño: 11, alcance: 46, knockback: 9.0, frames: 4 },
            espNeutral: { nombre: 'Tiro de Calabaza', tipoProyectil: 'CALABAZA', daño: 7.5, rebotes: 3, cooldown: 50 },
            espLateral: { nombre: 'Carga Montés', daño: 9.5, velocidadDash: 13, duracion: 22 },
            espArriba: { nombre: 'Salto Escalonado', impulsoY: -15.0, daño: 6.5, duracion: 18 }
        }
    },
    FOX: {
        id: 'FOX',
        nombre: 'El Zorro Críptido',
        peso: 5.0,
        velocidad: 9.5,
        fuerza: 7.2,
        saltosMax: 2,
        escala: { w: 44, h: 44 },
        spriteSheet: 'Criptido_Zorro_Sheet.png',
        offset: { x: 6, y: 10 },
        ataques: {
            jab: { nombre: 'Latigazo de Cola Críptica', daño: 3.0, alcance: 40, knockback: 1.8, frames: 4 },
            forwardStrong: { nombre: 'Estocada Veloz de Zorro', daño: 9.5, alcance: 52, knockback: 6.8, delay: 8 },
            upTilt: { nombre: 'Barrido de Cola', daño: 6.5, alcance: 45, knockback: 5.8, frames: 3 },
            downAir: { nombre: 'Taladro Espiritual', daño: 8.5, alcance: 40, knockback: 7.0, frames: 4 },
            espNeutral: { nombre: 'Fuego Fatuo', tipoProyectil: 'FUEGO_FATUO', daño: 5.5, cantidad: 2, cooldown: 40 },
            espLateral: { nombre: 'Destello Ilusorio', daño: 7.5, velocidadDash: 18, invulnerable: 12, duracion: 16 },
            espArriba: { nombre: 'Ascenso Espiritual', impulsoY: -14.2, impulsoX: 6, daño: 7, duracion: 18 }
        }
    },
    DRAGON: {
        id: 'DRAGON',
        nombre: 'El Dragón Críptido',
        peso: 8.2,
        velocidad: 6.4,
        fuerza: 9.2,
        saltosMax: 3, // Puede aletear un salto extra en el aire
        escala: { w: 60, h: 60 },
        spriteSheet: 'Criptido_Dragon_Sheet.png',
        offset: { x: 12, y: 16 },
        ataques: {
            jab: { nombre: 'Zarpazo Dracónico', daño: 5.0, alcance: 48, knockback: 4.0, frames: 4 },
            forwardStrong: { nombre: 'Impacto de Cuernos', daño: 15.0, alcance: 68, knockback: 11.5, delay: 20 },
            upTilt: { nombre: 'Coletazo Antiaéreo', daño: 9.5, alcance: 54, knockback: 8.2, frames: 3 },
            downAir: { nombre: 'Caída Meteoro Dracónica', daño: 12.5, alcance: 52, knockback: 10.0, frames: 4 },
            espNeutral: { nombre: 'Aliento Místico', tipoProyectil: 'ALIENTO_DRAGON', daño: 8.5, duracion: 30, cooldown: 55 },
            espLateral: { nombre: 'Embestida Aérea', daño: 10.5, velocidadDash: 13.5, duracion: 24 },
            espArriba: { nombre: 'Vuelo Espiral', impulsoY: -14.8, daño: 7.5, duracion: 22 }
        }
    }
};

export class CryptidFighter {
    constructor(x, y, controllerId = 0) {
        // Posición y Velocidad Persistentes
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.controllerId = controllerId;
        this.facing = 1; // 1 = Derecha, -1 = Izquierda

        // Estado de Combate Compartido
        this.damagePercent = 0;
        this.stocks = 3;
        this.isGrounded = false;
        this.jumpsUsed = 0;
        this.shieldHealth = 100;
        this.isShielding = false;
        this.isInvulnerable = false;
        this.invulnerableTimer = 0;
        this.hitstunTimer = 0;

        // Forma Activa (Inicia siempre como Perro Base)
        this.currentFormKey = 'DOG';
        this.formaActual = FORMAS_CRIPTIDO.DOG;
        this.transformLock = false;
        this.transformCooldown = 0;

        // Control de Animación y Combate
        this.estadoAnim = 'IDLE';
        this.ataqueActivo = null;
        this.attackTimer = 0;
        this.specialCooldown = 0;
        this.frameActual = 0;
        this.frameTimer = 0;
        this.offset = { ...this.formaActual.offset };

        // Entidades Activas
        this.proyectilesActivos = [];
        this.efectosActivos = [];

        this.recalcularDatosFisicos();
    }

    recalcularDatosFisicos() {
        this.gravedadAdaptada = 0.42 + (this.formaActual.peso * 0.045);
        this.velocidadSalto = -11.5 - (3.5 / this.formaActual.peso);
    }

    actualizar(inputs, mapa, oponentes = []) {
        // Actualizar temporizadores
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer === 0 && !this.isShielding) {
                this.isInvulnerable = false;
            }
        }
        if (this.transformCooldown > 0) this.transformCooldown--;
        if (this.specialCooldown > 0) this.specialCooldown--;
        if (this.hitstunTimer > 0) {
            this.hitstunTimer--;
            this.aplicarGravedad();
            this.moverYColisionar(mapa);
            return;
        }

        // 1. Especial Abajo: Metamorfosis Críptica Aleatoria (DOWN_SPECIAL)
        if (inputs.special && inputs.down && !this.transformLock && this.transformCooldown === 0 && this.attackTimer === 0) {
            this.ejecutarMetamorfosis();
        }

        // 2. Gestión de Ataques y Especiales por Forma
        if (this.attackTimer > 0) {
            this.attackTimer--;
            if (this.attackTimer === 0) {
                this.ataqueActivo = null;
                this.estadoAnim = this.isGrounded ? 'IDLE' : 'FALL';
            }
        } else if (!this.transformLock) {
            this.procesarInputsCombate(inputs);
        }

        // 3. Movimiento, Escudo y Físicas
        this.procesarMovimiento(inputs);
        this.aplicarGravedad();
        this.moverYColisionar(mapa);

        // 4. Proyectiles, Efectos y Hitboxes
        this.actualizarProyectiles(mapa, oponentes);
        this.actualizarEfectos();
        this.verificarGolpesCuerpoACuerpo(oponentes);
        this.animar();
    }

    ejecutarMetamorfosis() {
        this.transformLock = true;
        this.isInvulnerable = true;
        this.invulnerableTimer = 24;
        this.estadoAnim = 'TRANSFORMACION';
        this.frameActual = 0;
        this.vx = 0;

        // Vórtice místico violeta y dorado
        this.efectosActivos.push(
            EfectoMistico.crearVortice(
                this.x + this.formaActual.escala.w / 2,
                this.y + this.formaActual.escala.h / 2
            )
        );

        // Elegir aleatoriamente entre las otras 3 formas
        const otrasFormas = Object.keys(FORMAS_CRIPTIDO).filter(k => k !== this.currentFormKey);
        const siguienteKey = otrasFormas[Math.floor(Math.random() * otrasFormas.length)];

        setTimeout(() => {
            this.cambiarForma(siguienteKey);
            this.transformLock = false;
            this.transformCooldown = 90; // 1.5s de enfriamiento
        }, 200);
    }

    cambiarForma(nuevaKey) {
        if (!FORMAS_CRIPTIDO[nuevaKey]) return;
        const alturaAnterior = this.formaActual.escala.h;
        this.currentFormKey = nuevaKey;
        this.formaActual = FORMAS_CRIPTIDO[nuevaKey];
        this.offset = { ...this.formaActual.offset };

        // Ajustar Y para que no se hunda ni flote al cambiar de tamaño
        this.y += (alturaAnterior - this.formaActual.escala.h);
        this.recalcularDatosFisicos();
    }

    procesarInputsCombate(inputs) {
        if (this.isShielding) return;

        // Especiales (Neutral, Lateral, Arriba)
        if (inputs.special && !inputs.down && this.specialCooldown === 0) {
            if (inputs.up) {
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', 22);
                this.vy = this.formaActual.ataques.espArriba.impulsoY;
                if (this.formaActual.ataques.espArriba.impulsoX) {
                    this.vx = this.formaActual.ataques.espArriba.impulsoX * this.facing;
                }
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.formaActual.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion || 22);
                this.vx = data.velocidadDash * this.facing;
                if (data.invulnerable) {
                    this.isInvulnerable = true;
                    this.invulnerableTimer = data.invulnerable;
                }
            } else {
                // Especial Neutral (Orbe / Calabaza / Fuego Fatuo / Aliento)
                const data = this.formaActual.ataques.espNeutral;
                this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 18);
                this.specialCooldown = data.cooldown;
                this.dispararEspecialNeutral(data);
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                this.iniciarAtaque('downAir', 'DOWN_AIR', 20);
                this.vy = 12; // Caída meteoro rápida
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 15);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.formaActual.ataques.forwardStrong;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 6 * this.facing;
            } else {
                this.iniciarAtaque('jab', 'JAB', 14);
            }
            return;
        }

        // Burla (Taunt)
        if (inputs.taunt && this.isGrounded) {
            this.estadoAnim = 'TAUNT';
            this.attackTimer = 30;
        }
    }

    iniciarAtaque(claveAtaque, animName, duracionFrames) {
        this.ataqueActivo = {
            clave: claveAtaque,
            datos: this.formaActual.ataques[claveAtaque],
            golpeados: new Set()
        };
        this.estadoAnim = animName;
        this.attackTimer = duracionFrames;
        this.frameActual = 0;
    }

    dispararEspecialNeutral(data) {
        const spawnX = this.x + (this.facing === 1 ? this.formaActual.escala.w : -12);
        const spawnY = this.y + (this.formaActual.escala.h * 0.45);

        if (data.tipoProyectil === 'FUEGO_FATUO') {
            // El Zorro dispara 2 fuegos fatuos escalonados
            this.proyectilesActivos.push(new ProyectilCriptido('FUEGO_FATUO', spawnX, spawnY - 8, this.facing, 0));
            this.proyectilesActivos.push(new ProyectilCriptido('FUEGO_FATUO', spawnX - 10 * this.facing, spawnY + 8, this.facing, Math.PI));
        } else {
            this.proyectilesActivos.push(new ProyectilCriptido(data.tipoProyectil, spawnX, spawnY, this.facing));
        }
    }

    procesarMovimiento(inputs) {
        if (this.transformLock) {
            this.vx = 0;
            return;
        }

        // Escudo (En el Dragón activa la Envoltura de Alas)
        if (inputs.shield && this.isGrounded && this.shieldHealth > 0 && this.attackTimer === 0) {
            this.isShielding = true;
            this.isInvulnerable = true;
            this.shieldHealth = Math.max(0, this.shieldHealth - 0.35);
            this.vx *= 0.6;
            this.estadoAnim = (this.currentFormKey === 'DRAGON') ? 'ESCUDO_ALAS' : 'ESCUDO';
            return;
        } else {
            if (this.isShielding) {
                this.isShielding = false;
                if (this.invulnerableTimer === 0) this.isInvulnerable = false;
            }
            this.shieldHealth = Math.min(100, this.shieldHealth + 0.15);
        }

        // Desplazamiento horizontal
        if (this.attackTimer === 0) {
            const velocidadMov = this.formaActual.velocidad * 0.72;
            if (inputs.left) {
                this.vx = -velocidadMov;
                this.facing = -1;
                if (this.isGrounded) this.estadoAnim = 'RUN';
            } else if (inputs.right) {
                this.vx = velocidadMov;
                this.facing = 1;
                if (this.isGrounded) this.estadoAnim = 'RUN';
            } else {
                this.vx *= this.isGrounded ? 0.80 : 0.92;
                if (this.isGrounded && this.estadoAnim !== 'TAUNT') {
                    this.estadoAnim = inputs.down ? 'CROUCH' : 'IDLE';
                }
            }
        }

        // Salto y doble/triple salto (Dragón tiene 3 saltos)
        if (inputs.jumpPressed && this.jumpsUsed < this.formaActual.saltosMax) {
            this.vy = this.velocidadSalto;
            this.isGrounded = false;
            this.jumpsUsed++;
            if (this.attackTimer === 0) this.estadoAnim = 'JUMP';
        }
    }

    aplicarGravedad() {
        if (!this.isGrounded) {
            this.vy = Math.min(16, this.vy + this.gravedadAdaptada);
        }
    }

    moverYColisionar(mapa) {
        this.x += this.vx;
        this.y += this.vy;

        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.formaActual.escala.h >= sueloY && this.vy >= 0) {
            this.y = sueloY - this.formaActual.escala.h;
            this.vy = 0;
            this.isGrounded = true;
            this.jumpsUsed = 0;
        } else {
            this.isGrounded = false;
        }
    }

    verificarGolpesCuerpoACuerpo(oponentes) {
        if (!this.ataqueActivo || !this.ataqueActivo.datos.alcance) return;

        const alcance = this.ataqueActivo.datos.alcance;
        const hitbox = {
            x: this.facing === 1 ? this.x + this.formaActual.escala.w * 0.5 : this.x - alcance,
            y: this.y,
            w: alcance + this.formaActual.escala.w * 0.5,
            h: this.formaActual.escala.h
        };

        for (const rival of oponentes) {
            if (rival === this || rival.isInvulnerable || this.ataqueActivo.golpeados.has(rival)) continue;

            if (this.colisionaRect(hitbox, { x: rival.x, y: rival.y, w: rival.formaActual?.escala.w || 48, h: rival.formaActual?.escala.h || 48 })) {
                this.ataqueActivo.golpeados.add(rival);
                const d = this.ataqueActivo.datos;
                rival.damagePercent += d.daño;
                const factorEmpuje = 1 + (rival.damagePercent / 100);
                rival.vx = d.knockback * factorEmpuje * this.facing;
                rival.vy = -d.knockback * 0.65 * factorEmpuje;
                rival.hitstunTimer = Math.min(35, Math.floor(8 + factorEmpuje * 5));
            }
        }
    }

    actualizarProyectiles(mapa, oponentes) {
        this.proyectilesActivos = this.proyectilesActivos.filter(p => {
            p.actualizar(mapa, oponentes, this);
            return p.vivo;
        });
    }

    actualizarEfectos() {
        this.efectosActivos = this.efectosActivos.filter(e => {
            e.actualizar();
            return e.vivo;
        });
    }

    colisionaRect(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    respawn(spawnX, spawnY) {
        this.x = spawnX;
        this.y = spawnY;
        this.vx = 0;
        this.vy = 0;
        this.damagePercent = 0;
        this.cambiarForma('DOG'); // Al reaparecer vuelve a su forma base Perro
        this.isInvulnerable = true;
        this.invulnerableTimer = 120;
    }

    animar() {
        this.frameTimer++;
        if (this.frameTimer >= 6) {
            this.frameTimer = 0;
            this.frameActual = (this.frameActual + 1) % 4;
        }
    }
}
