/**
 * SISTEMA UNIFICADO DE LUCHADOR - LA ALPACA (THE ALPACA)
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Todo en un solo archivo: Físicas equilibradas con 3 saltos de rebote de lana,
 * Combo de cabezazos con patada doble trasera, Escupitajo de Alpaca cargable,
 * Galope Embestidor, Salto de Rebote de Lana, Sacudida de Lana (trampa ralentizadora)
 * y efectos visuales (sin Final Smash).
 */

export const DATOS_ALPACA = {
    id: 'ALPACA',
    nombre: 'La Alpaca',
    peso: 6.8,
    velocidad: 7.5,
    fuerza: 7.8,
    saltosMax: 3, // Impulso natural de rebote con 3 saltos
    escala: { w: 48, h: 56 },
    spriteSheet: 'Alpaca_Sheet.png',
    offset: { x: 8, y: 12 },
    ataques: {
        jab: { nombre: 'Combo Básico (Cabezazos y Patada Doble Trasera)', daño: 4.0, alcance: 48, knockback: 3.0, frames: 4 },
        forwardStrong: { nombre: 'Cabezazo Embestidor Esponjoso', daño: 13.0, alcance: 62, knockback: 9.8, delay: 14 },
        upTilt: { nombre: 'Testarazo Antiaéreo de Cuello Largo', daño: 8.2, alcance: 54, knockback: 7.5, frames: 3 },
        downAir: { nombre: 'Pisotón de 4 Pezuñas', daño: 10.5, alcance: 46, knockback: 8.8, frames: 4 },
        espNeutral: { nombre: 'Escupitajo de Alpaca', tipoProyectil: 'ESCUPITAJO_ALPACA', daño: 6.5, velocidadBala: 11.5, cooldown: 38 },
        espLateral: { nombre: 'Galope Embestidor', daño: 9.5, velocidadDash: 14.8, duracion: 24 },
        espArriba: { nombre: 'Salto de Rebote de Lana', impulsoY: -14.4, daño: 7.0, duracion: 22 },
        espAbajo: { nombre: 'Sacudida de Lana (Nube Ralentizadora)', tipoProyectil: 'MOTA_LANA_TRAMPA', daño: 4.5, cooldown: 56 }
    }
};

export class ProyectilAlpaca {
    constructor(tipo, x, y, direccion, cargado = false) {
        this.tipo = tipo; // 'ESCUPITAJO_ALPACA' o 'MOTA_LANA_TRAMPA'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.cargado = cargado;
        this.vx = 11.5 * direccion;
        this.vy = 0;
        this.daño = 6.5;
        this.knockback = 5.0;
        this.escala = 18;
        this.vivo = true;
        this.vidaUtil = 100;
        this.gravedad = 0;
        this.timer = 0;

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'ESCUPITAJO_ALPACA':
                this.daño = this.cargado ? 9.5 : 6.5;
                this.knockback = this.cargado ? 7.2 : 4.8;
                this.escala = this.cargado ? 24 : 18;
                this.vx = (this.cargado ? 13.0 : 11.5) * this.direccion;
                this.gravedad = 0.04; // Trayectoria recta y veloz
                this.vidaUtil = 95;
                break;

            case 'MOTA_LANA_TRAMPA':
                this.daño = 4.5;
                this.knockback = 2.5;
                this.escala = 24;
                this.vx = 0;
                this.vy = 0;
                this.gravedad = 0.12;
                this.vidaUtil = 240; // Dura 4 segundos flotando cerca del suelo
                break;
        }
    }

    actualizar(mapa, oponentes = [], lanzador = null) {
        this.timer++;
        this.vidaUtil--;
        if (this.vidaUtil <= 0) {
            this.vivo = false;
            return;
        }

        if (this.gravedad > 0) {
            this.vy += this.gravedad;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Contacto con el suelo
        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.escala >= sueloY && this.vy >= 0) {
            if (this.tipo === 'MOTA_LANA_TRAMPA') {
                this.y = sueloY - this.escala;
                this.vy = 0;
                this.vx *= 0.85;
            } else {
                this.vivo = false;
                return;
            }
        }

        // Colisión contra oponentes
        for (const rival of oponentes) {
            if (rival === lanzador || rival.isInvulnerable) continue;
            const rw = rival.formaActual?.escala.w || rival.datos?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || rival.datos?.escala.h || 48;

            if (
                this.x < rival.x + rw &&
                this.x + this.escala > rival.x &&
                this.y < rival.y + rh &&
                this.y + this.escala > rival.y
            ) {
                rival.damagePercent += this.daño;
                const mult = 1 + (rival.damagePercent / 100);

                if (this.tipo === 'MOTA_LANA_TRAMPA') {
                    // Enreda y frena al rival brevemente
                    rival.vx *= 0.35;
                    rival.vy = -3.5;
                    rival.hitstunTimer = 24;
                } else {
                    rival.vx = this.knockback * mult * this.direccion;
                    rival.vy = -this.knockback * 0.42 * mult;
                    rival.hitstunTimer = this.cargado ? 28 : Math.min(22, Math.floor(6 + mult * 3));
                }

                this.vivo = false;
                break;
            }
        }
    }
}

export class EfectoAlpaca {
    constructor(tipo, x, y, direccion = 1) {
        this.tipo = tipo; // 'SALPICADURA_AGUA', 'ESPIRAL_HOJAS' o 'NUBE_LANA'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.radio = 10;
        this.duracion = 20;
        this.vivo = true;
    }

    static crearSalpicaduraAgua(x, y, direccion) {
        return new EfectoAlpaca('SALPICADURA_AGUA', x, y, direccion);
    }

    static crearEspiralHojas(x, y) {
        return new EfectoAlpaca('ESPIRAL_HOJAS', x, y, 1);
    }

    static crearNubeLana(x, y) {
        return new EfectoAlpaca('NUBE_LANA', x, y, 1);
    }

    actualizar() {
        this.radio += 2.1;
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}

export class AlpacaFighter {
    constructor(x, y, controllerId = 0) {
        // Posición y Velocidad
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.controllerId = controllerId;
        this.facing = 1; // 1 = Derecha, -1 = Izquierda

        // Estado de Combate
        this.damagePercent = 0;
        this.stocks = 3;
        this.isGrounded = false;
        this.jumpsUsed = 0;
        this.shieldHealth = 100;
        this.isShielding = false;
        this.isInvulnerable = false;
        this.invulnerableTimer = 0;
        this.hitstunTimer = 0;

        // Datos y Animación
        this.datos = DATOS_ALPACA;
        this.estadoAnim = 'IDLE';
        this.ataqueActivo = null;
        this.attackTimer = 0;
        this.specialCooldown = 0;
        this.frameActual = 0;
        this.frameTimer = 0;
        this.offset = { ...this.datos.offset };

        // Proyectiles y Efectos Activos
        this.proyectilesActivos = [];
        this.efectosActivos = [];

        this.recalcularDatosFisicos();
    }

    recalcularDatosFisicos() {
        this.gravedadAdaptada = 0.41 + (this.datos.peso * 0.042);
        this.velocidadSalto = -11.8 - (3.3 / this.datos.peso);
    }

    actualizar(inputs, mapa, oponentes = []) {
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer === 0 && !this.isShielding) {
                this.isInvulnerable = false;
            }
        }
        if (this.specialCooldown > 0) this.specialCooldown--;
        if (this.hitstunTimer > 0) {
            this.hitstunTimer--;
            this.aplicarGravedad();
            this.moverYColisionar(mapa);
            return;
        }

        // Gestión de Ataques y Especiales
        if (this.attackTimer > 0) {
            this.attackTimer--;
            if (this.ataqueActivo?.clave === 'espLateral') {
                this.vx = this.datos.ataques.espLateral.velocidadDash * this.facing;
            }
            if (this.attackTimer === 0) {
                this.ataqueActivo = null;
                this.estadoAnim = this.isGrounded ? 'IDLE' : 'FALL';
            }
        } else {
            this.procesarInputsCombate(inputs);
        }

        // Movimiento, Escudo y Físicas
        this.procesarMovimiento(inputs);
        this.aplicarGravedad();
        this.moverYColisionar(mapa);

        // Proyectiles, Efectos y Hitboxes
        this.actualizarProyectiles(mapa, oponentes);
        this.actualizarEfectos();
        this.verificarGolpesCuerpoACuerpo(oponentes);
        this.animar();
    }

    procesarInputsCombate(inputs) {
        if (this.isShielding) return;

        // Especiales (Neutral: Escupitajo, Lateral: Galope Embestidor, Arriba: Salto de Rebote de Lana, Abajo: Sacudida de Lana)
        if (inputs.special && this.specialCooldown === 0) {
            if (inputs.down) {
                const data = this.datos.ataques.espAbajo;
                this.iniciarAtaque('espAbajo', 'ESP_ABAJO', 20);
                this.specialCooldown = data.cooldown;
                this.soltarMotasDeLana();
            } else if (inputs.up) {
                const data = this.datos.ataques.espArriba;
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', data.duracion);
                this.vy = data.impulsoY;
                this.efectosActivos.push(EfectoAlpaca.crearEspiralHojas(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h));
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.datos.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion);
                this.vx = data.velocidadDash * this.facing;
            } else {
                // Especial Neutral: Escupitajo de Alpaca (más grande y con aturdimiento si se mantiene presionado)
                const data = this.datos.ataques.espNeutral;
                this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 18);
                this.specialCooldown = data.cooldown;
                this.lanzarEscupitajo(Boolean(inputs.holdSpecial));
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                this.iniciarAtaque('downAir', 'DOWN_AIR', 22);
                this.vy = 12.8; // Pisotón de 4 Pezuñas
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 15);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 6.8 * this.facing;
            } else {
                this.iniciarAtaque('jab', 'JAB', 15);
            }
            return;
        }

        // Burla (Taunt - Brinco alegre con notas musicales y motas de lana)
        if (inputs.taunt && this.isGrounded) {
            this.estadoAnim = 'TAUNT';
            this.attackTimer = 32;
        }
    }

    iniciarAtaque(claveAtaque, animName, duracionFrames) {
        this.ataqueActivo = {
            clave: claveAtaque,
            datos: this.datos.ataques[claveAtaque],
            golpeados: new Set()
        };
        this.estadoAnim = animName;
        this.attackTimer = duracionFrames;
        this.frameActual = 0;
    }

    lanzarEscupitajo(cargado = false) {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w : -18);
        const spawnY = this.y + 12; // Sale desde su boca en lo alto del cuello largo
        this.proyectilesActivos.push(new ProyectilAlpaca('ESCUPITAJO_ALPACA', spawnX, spawnY, this.facing, cargado));
        this.efectosActivos.push(EfectoAlpaca.crearSalpicaduraAgua(spawnX, spawnY, this.facing));
    }

    soltarMotasDeLana() {
        const izqX = this.x - 22;
        const derX = this.x + this.datos.escala.w + 2;
        const spawnY = this.y + this.datos.escala.h - 24;

        // Libera 2 motas de lana ralentizadoras a ambos lados en el suelo
        const motaIzq = new ProyectilAlpaca('MOTA_LANA_TRAMPA', izqX, spawnY, -1, false);
        motaIzq.vx = -2.2;
        const motaDer = new ProyectilAlpaca('MOTA_LANA_TRAMPA', derX, spawnY, 1, false);
        motaDer.vx = 2.2;

        this.proyectilesActivos.push(motaIzq, motaDer);
        this.efectosActivos.push(EfectoAlpaca.crearNubeLana(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h / 2));
    }

    procesarMovimiento(inputs) {
        // Esfera de Lana Protectora (Escudo y Esquive)
        if (inputs.shield && this.isGrounded && this.shieldHealth > 0 && this.attackTimer === 0) {
            this.isShielding = true;
            this.isInvulnerable = true;
            this.shieldHealth = Math.max(0, this.shieldHealth - 0.32);
            this.vx *= 0.6;
            this.estadoAnim = 'ESCUDO';
            return;
        } else {
            if (this.isShielding) {
                this.isShielding = false;
                if (this.invulnerableTimer === 0) this.isInvulnerable = false;
            }
            this.shieldHealth = Math.min(100, this.shieldHealth + 0.16);
        }

        // Desplazamiento horizontal en 4 patas
        if (this.attackTimer === 0) {
            const velocidadMov = this.datos.velocidad * 0.75;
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

        // Salto de rebote (hasta 3 saltos)
        if (inputs.jumpPressed && this.jumpsUsed < this.datos.saltosMax) {
            this.vy = this.velocidadSalto;
            this.isGrounded = false;
            this.jumpsUsed++;
            if (this.attackTimer === 0) this.estadoAnim = 'JUMP';
        }
    }

    aplicarGravedad() {
        if (!this.isGrounded) {
            this.vy = Math.min(15.0, this.vy + this.gravedadAdaptada);
        }
    }

    moverYColisionar(mapa) {
        this.x += this.vx;
        this.y += this.vy;

        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.datos.escala.h >= sueloY && this.vy >= 0) {
            this.y = sueloY - this.datos.escala.h;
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
            x: this.facing === 1 ? this.x + this.datos.escala.w * 0.5 : this.x - alcance,
            y: this.y,
            w: alcance + this.datos.escala.w * 0.5,
            h: this.datos.escala.h
        };

        for (const rival of oponentes) {
            if (rival === this || rival.isInvulnerable || this.ataqueActivo.golpeados.has(rival)) continue;

            const rw = rival.formaActual?.escala.w || rival.datos?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || rival.datos?.escala.h || 48;

            if (this.colisionaRect(hitbox, { x: rival.x, y: rival.y, w: rw, h: rh })) {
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
