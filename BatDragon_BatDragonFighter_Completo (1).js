/**
 * SISTEMA UNIFICADO DE LUCHADOR - BAT DRAGON (DRAGÓN MURCIÉLAGO DE HALLOWEEN)
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Todo en un solo archivo: Físicas de jefe pesado-aéreo con 3 saltos y planeo nocturno,
 * Aliento/Bola de Fuego de Halloween, Embestida Vampírica con robo de vida,
 * Torbellino de Alas Nocturnas, Pilares Malditos en el suelo y efectos visuales (sin Final Smash).
 */

export const DATOS_BAT_DRAGON = {
    id: 'BAT_DRAGON',
    nombre: 'Bat Dragon',
    peso: 7.8,
    velocidad: 7.6,
    fuerza: 9.4,
    saltosMax: 3, // 3 saltos con alas de murciélago + planeo
    escala: { w: 54, h: 54 },
    spriteSheet: 'BatDragon_Sheet.png',
    offset: { x: 10, y: 12 },
    ataques: {
        jab: { nombre: 'Combo Nocturno (Zarpazo, Colmillos y Cola Ardiente)', daño: 4.8, alcance: 50, knockback: 3.6, frames: 4 },
        forwardStrong: { nombre: 'Mordisco Infernal de Colmillos', daño: 15.0, alcance: 68, knockback: 11.2, delay: 16 },
        upTilt: { nombre: 'Aletazo Ascendente Carmesí', daño: 9.5, alcance: 56, knockback: 8.4, frames: 3 },
        downAir: { nombre: 'Meteoro Carmesí', daño: 12.5, alcance: 50, knockback: 10.0, frames: 4 },
        espNeutral: { nombre: 'Fuego de Halloween', tipoProyectil: 'FUEGO_HALLOWEEN', daño: 8.0, velocidadBala: 10.5, cooldown: 44 },
        espLateral: { nombre: 'Embestida Vampírica', daño: 10.5, roboVida: 3.0, velocidadDash: 15.5, duracion: 24 },
        espArriba: { nombre: 'Alas Nocturnas', impulsoY: -14.6, daño: 8.5, duracion: 24 },
        espAbajo: { nombre: 'Pilares Malditos', tipoProyectil: 'PILAR_FUEGO', daño: 9.0, cooldown: 62 }
    }
};

export class ProyectilBatDragon {
    constructor(tipo, x, y, direccion, delayActivacion = 0) {
        this.tipo = tipo; // 'FUEGO_HALLOWEEN' o 'PILAR_FUEGO'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.vx = 10.5 * direccion;
        this.vy = 0;
        this.daño = 8.0;
        this.knockback = 6.2;
        this.escala = 22;
        this.altura = 22;
        this.vivo = true;
        this.vidaUtil = 105;
        this.delayActivacion = delayActivacion;
        this.timer = 0;
        this.golpeados = new Set();

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'FUEGO_HALLOWEEN':
                this.daño = 8.0;
                this.knockback = 6.2;
                this.escala = 24;
                this.altura = 20;
                this.vx = 11.0 * this.direccion;
                this.vidaUtil = 95;
                break;

            case 'PILAR_FUEGO':
                this.daño = 9.5;
                this.knockback = 8.8;
                this.escala = 22;
                this.altura = 68;
                this.vx = 0;
                this.vy = 0;
                this.vidaUtil = 32;
                break;
        }
    }

    actualizar(mapa, oponentes = [], lanzador = null) {
        if (this.delayActivacion > 0) {
            this.delayActivacion--;
            return;
        }

        this.timer++;
        this.vidaUtil--;
        if (this.vidaUtil <= 0) {
            this.vivo = false;
            return;
        }

        if (this.tipo === 'FUEGO_HALLOWEEN') {
            this.vy = Math.sin(this.timer * 0.22) * 1.4;
        } else if (this.tipo === 'PILAR_FUEGO') {
            const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
            this.y = sueloY - this.altura;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Colisión contra oponentes
        for (const rival of oponentes) {
            if (rival === lanzador || rival.isInvulnerable) continue;
            if (this.tipo === 'PILAR_FUEGO' && this.golpeados.has(rival)) continue;

            const rw = rival.formaActual?.escala.w || rival.datos?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || rival.datos?.escala.h || 48;

            if (
                this.x < rival.x + rw &&
                this.x + this.escala > rival.x &&
                this.y < rival.y + rh &&
                this.y + this.altura > rival.y
            ) {
                rival.damagePercent += this.daño;
                const mult = 1 + (rival.damagePercent / 100);

                if (this.tipo === 'PILAR_FUEGO') {
                    this.golpeados.add(rival);
                    rival.vx = 2.8 * mult * this.direccion;
                    rival.vy = -this.knockback * mult;
                    rival.hitstunTimer = Math.min(34, Math.floor(10 + mult * 5));
                } else {
                    rival.vx = this.knockback * mult * this.direccion;
                    rival.vy = -this.knockback * 0.55 * mult;
                    rival.hitstunTimer = Math.min(30, Math.floor(8 + mult * 4));
                    this.vivo = false;
                    break;
                }
            }
        }
    }
}

export class EfectoBatDragon {
    constructor(tipo, x, y, direccion = 1) {
        this.tipo = tipo; // 'TORBELLINO_NOCTURNO', 'ONDA_CARMESI' o 'CHISPAS_VAMPIRICAS'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.radio = 12;
        this.duracion = 22;
        this.vivo = true;
    }

    static crearTorbellinoNocturno(x, y) {
        return new EfectoBatDragon('TORBELLINO_NOCTURNO', x, y, 1);
    }

    static crearOndaCarmesi(x, y, direccion) {
        return new EfectoBatDragon('ONDA_CARMESI', x, y, direccion);
    }

    static crearChispasVampiricas(x, y) {
        return new EfectoBatDragon('CHISPAS_VAMPIRICAS', x, y, 1);
    }

    actualizar() {
        this.radio += 2.4;
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}

export class BatDragonFighter {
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
        this.datos = DATOS_BAT_DRAGON;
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
        this.gravedadAdaptada = 0.44 + (this.datos.peso * 0.042);
        this.velocidadSalto = -11.6 - (3.2 / this.datos.peso);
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

        // Movimiento, Planeo Nocturno, Escudo y Físicas
        this.procesarMovimiento(inputs);
        this.aplicarGravedad(inputs);
        this.moverYColisionar(mapa);

        // Proyectiles, Efectos y Hitboxes
        this.actualizarProyectiles(mapa, oponentes);
        this.actualizarEfectos();
        this.verificarGolpesCuerpoACuerpo(oponentes);
        this.animar();
    }

    procesarInputsCombate(inputs) {
        if (this.isShielding) return;

        // Especiales (Neutral: Fuego de Halloween, Lateral: Embestida Vampírica, Arriba: Alas Nocturnas, Abajo: Pilares Malditos)
        if (inputs.special && this.specialCooldown === 0) {
            if (inputs.down) {
                const data = this.datos.ataques.espAbajo;
                this.iniciarAtaque('espAbajo', 'ESP_ABAJO', 22);
                this.specialCooldown = data.cooldown;
                this.invocarPilaresMalditos();
            } else if (inputs.up) {
                const data = this.datos.ataques.espArriba;
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', data.duracion);
                this.vy = data.impulsoY;
                this.efectosActivos.push(EfectoBatDragon.crearTorbellinoNocturno(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h / 2));
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.datos.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion);
                this.vx = data.velocidadDash * this.facing;
                this.isInvulnerable = true;
                this.invulnerableTimer = 10;
            } else {
                // Especial Neutral: Bola de Fuego de Halloween
                const data = this.datos.ataques.espNeutral;
                this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 18);
                this.specialCooldown = data.cooldown;
                this.lanzarFuegoHalloween();
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                this.iniciarAtaque('downAir', 'DOWN_AIR', 22);
                this.vy = 13.5; // Meteoro Carmesí
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 16);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 7.5 * this.facing;
                this.efectosActivos.push(EfectoBatDragon.crearOndaCarmesi(this.x + this.datos.escala.w / 2, this.y + 24, this.facing));
            } else {
                this.iniciarAtaque('jab', 'JAB', 15);
            }
            return;
        }

        // Burla (Taunt - Rugido dracónico con calabaza espectral)
        if (inputs.taunt && this.isGrounded) {
            this.estadoAnim = 'TAUNT';
            this.attackTimer = 34;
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

    lanzarFuegoHalloween() {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w : -20);
        const spawnY = this.y + 18;
        this.proyectilesActivos.push(new ProyectilBatDragon('FUEGO_HALLOWEEN', spawnX, spawnY, this.facing, 0));
    }

    invocarPilaresMalditos() {
        const baseX = this.x + (this.facing === 1 ? this.datos.escala.w + 10 : -32);
        // Invoca 3 pilares de fuego en secuencia hacia adelante
        for (let i = 0; i < 3; i++) {
            const offsetX = baseX + (i * 34 * this.facing);
            this.proyectilesActivos.push(new ProyectilBatDragon('PILAR_FUEGO', offsetX, this.y, this.facing, i * 5));
        }
    }

    procesarMovimiento(inputs) {
        // Escudo Carmesí y Desvanecimiento de Murciélago
        if (inputs.shield && this.isGrounded && this.shieldHealth > 0 && this.attackTimer === 0) {
            this.isShielding = true;
            this.isInvulnerable = true;
            this.shieldHealth = Math.max(0, this.shieldHealth - 0.30);
            this.vx *= 0.6;
            this.estadoAnim = 'ESCUDO';
            return;
        } else {
            if (this.isShielding) {
                this.isShielding = false;
                if (this.invulnerableTimer === 0) this.isInvulnerable = false;
            }
            this.shieldHealth = Math.min(100, this.shieldHealth + 0.18);
        }

        // Desplazamiento horizontal
        if (this.attackTimer === 0) {
            const velocidadMov = this.datos.velocidad * 0.74;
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

        // Triple salto con alas de murciélago
        if (inputs.jumpPressed && this.jumpsUsed < this.datos.saltosMax) {
            this.vy = this.velocidadSalto;
            this.isGrounded = false;
            this.jumpsUsed++;
            if (this.attackTimer === 0) this.estadoAnim = 'JUMP';
        }
    }

    aplicarGravedad(inputs = {}) {
        if (!this.isGrounded) {
            // Planeo nocturno manteniendo el botón de salto al caer
            const planeando = inputs.jumpHeld && this.vy > 0 && this.attackTimer === 0;
            const maxCaida = planeando ? 3.4 : 15.5;
            this.vy = Math.min(maxCaida, this.vy + this.gravedadAdaptada);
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
                rival.hitstunTimer = Math.min(38, Math.floor(9 + factorEmpuje * 5));

                // Robo de vida vampírico en Embestida Vampírica (espLateral)
                if (this.ataqueActivo.clave === 'espLateral' && d.roboVida) {
                    this.damagePercent = Math.max(0, this.damagePercent - d.roboVida);
                    this.efectosActivos.push(EfectoBatDragon.crearChispasVampiricas(rival.x + rw / 2, rival.y + rh / 2));
                }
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
