/**
 * SISTEMA UNIFICADO DE LUCHADOR - LA BABOSA (THE SLUG)
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Todo en un solo archivo: Físicas elásticas con 3 saltos de resorte gelatinoso,
 * Combo de tentáculos bucales con barrido elástico de cola, Ariete Gelatinoso,
 * Burbuja de Baba Ácida, Deslizamiento Turbo sobre baba, Rebote Elástico,
 * Charco Resbaladizo (trampa en el suelo con boost propio) y efectos visuales (sin Final Smash).
 */

export const DATOS_BABOSA = {
    id: 'SLUG',
    nombre: 'La Babosa',
    peso: 7.2,
    velocidad: 7.4,
    fuerza: 7.5,
    saltosMax: 3, // Impulso elástico tipo gelatina hasta 3 saltos
    escala: { w: 48, h: 46 },
    spriteSheet: 'Babosa_Sheet.png',
    offset: { x: 8, y: 14 },
    ataques: {
        jab: { nombre: 'Combo Básico (Tentáculos Bucales y Barrido de Cola)', daño: 3.8, alcance: 46, knockback: 2.8, frames: 4 },
        forwardStrong: { nombre: 'Ariete Gelatinoso', daño: 12.8, alcance: 60, knockback: 9.6, delay: 14 },
        upTilt: { nombre: 'Latigazo Vertical Elástico', daño: 8.0, alcance: 52, knockback: 7.2, frames: 3 },
        downAir: { nombre: 'Gota Meteoro Viscosa', daño: 10.2, alcance: 48, knockback: 8.5, frames: 4 },
        espNeutral: { nombre: 'Burbuja de Baba Ácida', tipoProyectil: 'BURBUJA_BABA', daño: 6.2, velocidadBala: 9.2, cooldown: 38 },
        espLateral: { nombre: 'Deslizamiento Turbo de Baba', daño: 9.0, velocidadDash: 14.6, duracion: 24 },
        espArriba: { nombre: 'Rebote Elástico', impulsoY: -14.2, daño: 6.8, duracion: 22 },
        espAbajo: { nombre: 'Charco Resbaladizo', tipoProyectil: 'CHARCO_BABA', daño: 4.5, cooldown: 58 }
    }
};

export class ProyectilBabosa {
    constructor(tipo, x, y, direccion, cargado = false) {
        this.tipo = tipo; // 'BURBUJA_BABA' o 'CHARCO_BABA'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.cargado = cargado;
        this.vx = 9.2 * direccion;
        this.vy = 0;
        this.daño = 6.2;
        this.knockback = 4.6;
        this.escala = 20;
        this.altura = 20;
        this.vivo = true;
        this.vidaUtil = 115;
        this.gravedad = 0;
        this.timer = 0;

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'BURBUJA_BABA':
                this.daño = this.cargado ? 9.0 : 6.2;
                this.knockback = this.cargado ? 6.8 : 4.6;
                this.escala = this.cargado ? 26 : 20;
                this.altura = this.escala;
                this.vx = (this.cargado ? 10.8 : 9.2) * this.direccion;
                this.gravedad = 0;
                this.vidaUtil = 110;
                break;

            case 'CHARCO_BABA':
                this.daño = 4.5;
                this.knockback = 3.2;
                this.escala = 44;
                this.altura = 12;
                this.vx = 0;
                this.vy = 0;
                this.gravedad = 0.35;
                this.vidaUtil = 300; // Dura 5 segundos en el suelo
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

        if (this.tipo === 'BURBUJA_BABA') {
            this.vy = Math.sin(this.timer * 0.18) * 1.1; // Flotación ondulante de burbuja
        } else if (this.gravedad > 0) {
            this.vy += this.gravedad;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Contacto con el suelo
        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.altura >= sueloY && this.vy >= 0) {
            if (this.tipo === 'CHARCO_BABA') {
                this.y = sueloY - this.altura;
                this.vy = 0;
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
                this.y + this.altura > rival.y
            ) {
                rival.damagePercent += this.daño;
                const mult = 1 + (rival.damagePercent / 100);

                if (this.tipo === 'CHARCO_BABA') {
                    // Resbalón hacia atrás/arriba y ralentización breve
                    rival.vx = -3.8 * rival.facing;
                    rival.vy = -5.8;
                    rival.hitstunTimer = 26;
                } else {
                    rival.vx = this.knockback * mult * this.direccion;
                    rival.vy = -this.knockback * 0.45 * mult;
                    rival.hitstunTimer = this.cargado ? 28 : Math.min(24, Math.floor(6 + mult * 4));
                }

                this.vivo = false;
                break;
            }
        }
    }
}

export class EfectoBabosa {
    constructor(tipo, x, y, direccion = 1) {
        this.tipo = tipo; // 'SALPICADURA_BABA', 'ESPIRAL_GELATINA' o 'RASTRO_BABA'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.radio = 10;
        this.duracion = 20;
        this.vivo = true;
    }

    static crearSalpicaduraBaba(x, y) {
        return new EfectoBabosa('SALPICADURA_BABA', x, y, 1);
    }

    static crearEspiralGelatina(x, y) {
        return new EfectoBabosa('ESPIRAL_GELATINA', x, y, 1);
    }

    static crearRastroBaba(x, y, direccion) {
        return new EfectoBabosa('RASTRO_BABA', x, y, direccion);
    }

    actualizar() {
        this.radio += 2.2;
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}

export class SlugFighter {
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
        this.sobreCharcoPropio = false;

        // Datos y Animación
        this.datos = DATOS_BABOSA;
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
        this.gravedadAdaptada = 0.42 + (this.datos.peso * 0.042);
        this.velocidadSalto = -11.7 - (3.2 / this.datos.peso);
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
            this.moverYColisionar(mapa, oponentes);
            return;
        }

        // Comprobar si está deslizándose sobre su propio Charco de Baba (boost de velocidad)
        this.sobreCharcoPropio = this.proyectilesActivos.some(
            p => p.tipo === 'CHARCO_BABA' && p.vivo &&
            this.x + this.datos.escala.w > p.x && this.x < p.x + p.escala &&
            Math.abs((this.y + this.datos.escala.h) - (p.y + p.altura)) <= 10
        );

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
        this.moverYColisionar(mapa, oponentes);

        // Proyectiles, Efectos y Hitboxes
        this.actualizarProyectiles(mapa, oponentes);
        this.actualizarEfectos();
        this.verificarGolpesCuerpoACuerpo(oponentes);
        this.animar();
    }

    procesarInputsCombate(inputs) {
        if (this.isShielding) return;

        // Especiales (Neutral: Burbuja de Baba, Lateral: Deslizamiento Turbo, Arriba: Rebote Elástico, Abajo: Charco Resbaladizo)
        if (inputs.special && this.specialCooldown === 0) {
            if (inputs.down) {
                const data = this.datos.ataques.espAbajo;
                this.iniciarAtaque('espAbajo', 'ESP_ABAJO', 20);
                this.specialCooldown = data.cooldown;
                this.crearCharcoResbaladizo();
            } else if (inputs.up) {
                const data = this.datos.ataques.espArriba;
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', data.duracion);
                this.vy = data.impulsoY;
                this.efectosActivos.push(EfectoBabosa.crearEspiralGelatina(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h));
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.datos.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion);
                this.vx = data.velocidadDash * this.facing;
                this.efectosActivos.push(EfectoBabosa.crearRastroBaba(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h, this.facing));
            } else {
                // Especial Neutral: Burbuja de Baba Ácida
                const data = this.datos.ataques.espNeutral;
                this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 18);
                this.specialCooldown = data.cooldown;
                this.dispararBurbujaBaba(Boolean(inputs.holdSpecial));
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                this.iniciarAtaque('downAir', 'DOWN_AIR', 22);
                this.vy = 13.0; // Gota Meteoro Viscosa
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 15);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 7.0 * this.facing;
            } else {
                this.iniciarAtaque('jab', 'JAB', 15);
            }
            return;
        }

        // Burla (Taunt - Saltito gelatinoso con notas musicales y burbujitas)
        if (inputs.taunt && this.isGrounded) {
            this.estadoAnim = 'TAUNT';
            this.attackTimer = 32;
        }
    }

    iniciarAtaque(claveAtaque, animName, duracionFrames) {
        this.ataqueActivo = {
            clave: claveAtaque,
            datos: this.datos.ataques[claveAtaque],
            golpeados: new Set(),
            impactoSueloHecho: false
        };
        this.estadoAnim = animName;
        this.attackTimer = duracionFrames;
        this.frameActual = 0;
    }

    dispararBurbujaBaba(cargado = false) {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w : -20);
        const spawnY = this.y + 18; // Sale desde sus tentáculos bucales delanteros
        this.proyectilesActivos.push(new ProyectilBabosa('BURBUJA_BABA', spawnX, spawnY, this.facing, cargado));
    }

    crearCharcoResbaladizo() {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w * 0.4 : -24);
        const spawnY = this.y + this.datos.escala.h - 12;
        this.proyectilesActivos.push(new ProyectilBabosa('CHARCO_BABA', spawnX, spawnY, this.facing, false));
        this.efectosActivos.push(EfectoBabosa.crearSalpicaduraBaba(spawnX + 20, spawnY + 6));
    }

    procesarMovimiento(inputs) {
        // Burbuja Viscosa Protectora (Escudo y Esquive)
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
            this.shieldHealth = Math.min(100, this.shieldHealth + 0.16);
        }

        // Desplazamiento deslizante sobre el vientre (30% más rápido sobre su propio charco de baba)
        if (this.attackTimer === 0) {
            const bonusBaba = this.sobreCharcoPropio ? 1.30 : 1.0;
            const velocidadMov = this.datos.velocidad * 0.74 * bonusBaba;
            if (inputs.left) {
                this.vx = -velocidadMov;
                this.facing = -1;
                if (this.isGrounded) this.estadoAnim = 'RUN';
            } else if (inputs.right) {
                this.vx = velocidadMov;
                this.facing = 1;
                if (this.isGrounded) this.estadoAnim = 'RUN';
            } else {
                this.vx *= this.isGrounded ? 0.82 : 0.92;
                if (this.isGrounded && this.estadoAnim !== 'TAUNT') {
                    this.estadoAnim = inputs.down ? 'CROUCH' : 'IDLE';
                }
            }
        }

        // Salto elástico de gelatina (hasta 3 saltos)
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

    moverYColisionar(mapa, oponentes = []) {
        this.x += this.vx;
        this.y += this.vy;

        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.datos.escala.h >= sueloY && this.vy >= 0) {
            this.y = sueloY - this.datos.escala.h;
            this.vy = 0;
            this.isGrounded = true;
            this.jumpsUsed = 0;

            // Salpicadura de baba al aterrizar con Down Air (Gota Meteoro Viscosa)
            if (this.ataqueActivo?.clave === 'downAir' && !this.ataqueActivo.impactoSueloHecho) {
                this.ataqueActivo.impactoSueloHecho = true;
                this.efectosActivos.push(EfectoBabosa.crearSalpicaduraBaba(this.x + this.datos.escala.w / 2, sueloY));
                this.generarSalpicaduraDownAir(oponentes);
            }
        } else {
            this.isGrounded = false;
        }
    }

    generarSalpicaduraDownAir(oponentes) {
        const ondaHitbox = {
            x: this.x - 18,
            y: this.y + this.datos.escala.h - 20,
            w: this.datos.escala.w + 36,
            h: 22
        };

        for (const rival of oponentes) {
            if (rival === this || rival.isInvulnerable || this.ataqueActivo.golpeados.has(rival)) continue;
            const rw = rival.formaActual?.escala.w || rival.datos?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || rival.datos?.escala.h || 48;

            if (this.colisionaRect(ondaHitbox, { x: rival.x, y: rival.y, w: rw, h: rh })) {
                this.ataqueActivo.golpeados.add(rival);
                rival.damagePercent += 6.5;
                const factorEmpuje = 1 + (rival.damagePercent / 100);
                const dir = rival.x >= this.x ? 1 : -1;
                rival.vx = 6.2 * factorEmpuje * dir;
                rival.vy = -7.0 * factorEmpuje;
                rival.hitstunTimer = Math.min(28, Math.floor(7 + factorEmpuje * 4));
            }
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
                rival.hitstunTimer = Math.min(34, Math.floor(8 + factorEmpuje * 5));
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
