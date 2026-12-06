/**
 * SISTEMA UNIFICADO DE LUCHADOR - EASTER BUNNY (CONEJO DE PASCUA)
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Todo en un solo archivo: Físicas ágiles con 3 saltos de resorte, látigo de orejas,
 * Zanahoria Bumerán, Bola de Huevo Rebotante, Huevo Sorpresa en el suelo y efectos visuales (sin Final Smash).
 */

export const DATOS_EASTER_BUNNY = {
    id: 'EASTER_BUNNY',
    nombre: 'Easter Bunny',
    peso: 6.0,
    velocidad: 8.2,
    fuerza: 7.6,
    saltosMax: 3, // Impulso de resorte con 3 saltos
    escala: { w: 46, h: 52 },
    spriteSheet: 'EasterBunny_Sheet.png',
    offset: { x: 8, y: 12 },
    ataques: {
        jab: { nombre: 'Combo Básico (Patitas y Látigo de Orejas)', daño: 3.5, alcance: 44, knockback: 2.6, frames: 4 },
        forwardStrong: { nombre: 'Ariete Huevo Pastel', daño: 12.5, alcance: 60, knockback: 9.5, delay: 14 },
        upTilt: { nombre: 'Orejas Antiaéreas', daño: 8.0, alcance: 50, knockback: 7.2, frames: 3 },
        downAir: { nombre: 'Meteoro de Huevo', daño: 10.5, alcance: 44, knockback: 8.8, frames: 4 },
        espNeutral: { nombre: 'Zanahoria Bumerán', tipoProyectil: 'ZANAHORIA_BUMERAN', daño: 6.5, velocidadBala: 10.5, cooldown: 42 },
        espLateral: { nombre: 'Bola de Huevo Rebotante', daño: 9.0, velocidadDash: 15.0, duracion: 26 },
        espArriba: { nombre: 'Salto de Resorte Primaveral', impulsoY: -14.8, daño: 6.5, duracion: 22 },
        espAbajo: { nombre: 'Huevo Sorpresa de Pascua', tipoProyectil: 'HUEVO_SORPRESA', daño: 8.0, cooldown: 60 }
    }
};

export class ProyectilEasterBunny {
    constructor(tipo, x, y, direccion, lanzador = null) {
        this.tipo = tipo; // 'ZANAHORIA_BUMERAN', 'HUEVO_SORPRESA' o 'CONFETI_PASCUA'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.lanzador = lanzador;
        this.vx = 10.5 * direccion;
        this.vy = 0;
        this.rotacion = 0;
        this.daño = 6.5;
        this.knockback = 5.0;
        this.escala = 18;
        this.vivo = true;
        this.vidaUtil = 120;
        this.gravedad = 0;
        this.regresando = false;
        this.timer = 0;
        this.golpeadosIda = new Set();
        this.golpeadosVuelta = new Set();

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'ZANAHORIA_BUMERAN':
                this.daño = 6.5;
                this.knockback = 5.0;
                this.escala = 18;
                this.vx = 11.0 * this.direccion;
                this.vidaUtil = 90;
                break;

            case 'HUEVO_SORPRESA':
                this.daño = 8.5;
                this.knockback = 7.5;
                this.escala = 20;
                this.vx = 2.0 * this.direccion;
                this.vy = -3.0;
                this.gravedad = 0.35;
                this.vidaUtil = 180; // Estalla tras 3 segundos o al contacto
                break;

            case 'CONFETI_PASCUA':
                this.daño = 3.0;
                this.knockback = 2.5;
                this.escala = 10;
                this.gravedad = 0.18;
                this.vidaUtil = 32;
                break;
        }
    }

    detonarHuevoSorpresa(listaProyectiles) {
        if (!this.vivo) return;
        this.vivo = false;

        // Genera una explosión radial de 6 proyectiles de confeti y estrellas
        const angulos = [-2.6, -2.0, -1.57, -1.1, -0.5, -0.1];
        for (const ang of angulos) {
            const confeti = new ProyectilEasterBunny('CONFETI_PASCUA', this.x + 8, this.y, Math.cos(ang) >= 0 ? 1 : -1, this.lanzador);
            confeti.vx = Math.cos(ang) * 7.5;
            confeti.vy = Math.sin(ang) * 8.5;
            listaProyectiles.push(confeti);
        }
    }

    actualizar(mapa, oponentes = [], lanzador = null, listaProyectiles = []) {
        this.timer++;
        this.vidaUtil--;
        if (this.vidaUtil <= 0) {
            if (this.tipo === 'HUEVO_SORPRESA') {
                this.detonarHuevoSorpresa(listaProyectiles);
            } else {
                this.vivo = false;
            }
            return;
        }

        if (this.gravedad > 0) {
            this.vy += this.gravedad;
        }

        // Comportamiento de Bumerán para la Zanahoria
        if (this.tipo === 'ZANAHORIA_BUMERAN') {
            this.rotacion += 0.35 * this.direccion;
            // Desacelera en la ida y luego regresa acelerando hacia el conejo
            this.vx -= 0.32 * this.direccion;
            if (!this.regresando && Math.sign(this.vx) !== this.direccion) {
                this.regresando = true;
            }
            if (this.regresando && lanzador) {
                const targetY = lanzador.y + 20;
                this.vy = (targetY - this.y) * 0.08;
                // Si vuelve a las manos del conejo, desaparece
                if (Math.abs(this.x - lanzador.x) < 24 && Math.abs(this.y - targetY) < 28) {
                    this.vivo = false;
                    return;
                }
            }
        }

        this.x += this.vx;
        this.y += this.vy;

        // Contacto con el suelo
        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.escala >= sueloY && this.vy >= 0) {
            if (this.tipo === 'HUEVO_SORPRESA') {
                this.y = sueloY - this.escala;
                this.vy = 0;
                this.vx *= 0.7;
            } else if (this.tipo !== 'ZANAHORIA_BUMERAN') {
                this.vivo = false;
                return;
            }
        }

        // Si el propio Easter Bunny recoge su Huevo Sorpresa tras 0.5s, le cura 4% de daño
        if (this.tipo === 'HUEVO_SORPRESA' && this.timer > 30 && lanzador) {
            const lw = lanzador.datos?.escala.w || 46;
            const lh = lanzador.datos?.escala.h || 52;
            if (this.x < lanzador.x + lw && this.x + this.escala > lanzador.x && this.y < lanzador.y + lh && this.y + this.escala > lanzador.y) {
                lanzador.damagePercent = Math.max(0, lanzador.damagePercent - 4);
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
                if (this.tipo === 'ZANAHORIA_BUMERAN') {
                    const registro = this.regresando ? this.golpeadosVuelta : this.golpeadosIda;
                    if (registro.has(rival)) continue;
                    registro.add(rival);

                    rival.damagePercent += this.daño;
                    const mult = 1 + (rival.damagePercent / 100);
                    const dirEmpuje = this.regresando ? -this.direccion : this.direccion;
                    rival.vx = this.knockback * mult * dirEmpuje;
                    rival.vy = -this.knockback * 0.45 * mult;
                    rival.hitstunTimer = Math.min(25, Math.floor(6 + mult * 4));
                } else if (this.tipo === 'HUEVO_SORPRESA') {
                    rival.damagePercent += this.daño;
                    const mult = 1 + (rival.damagePercent / 100);
                    rival.vx = (rival.x >= this.x ? 1 : -1) * 5.0 * mult;
                    rival.vy = -this.knockback * mult;
                    rival.hitstunTimer = Math.min(32, Math.floor(10 + mult * 5));
                    this.detonarHuevoSorpresa(listaProyectiles);
                    break;
                } else {
                    rival.damagePercent += this.daño;
                    const mult = 1 + (rival.damagePercent / 100);
                    rival.vx = this.knockback * mult * this.direccion;
                    rival.vy = -this.knockback * 0.5 * mult;
                    rival.hitstunTimer = 14;
                    this.vivo = false;
                    break;
                }
            }
        }
    }
}

export class EfectoEasterBunny {
    constructor(tipo, x, y, direccion = 1) {
        this.tipo = tipo; // 'PETALOS_RESORTE' o 'ESTELA_PASTEL'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.radio = 10;
        this.duracion = 20;
        this.vivo = true;
    }

    static crearPetalosResorte(x, y) {
        return new EfectoEasterBunny('PETALOS_RESORTE', x, y, 1);
    }

    static crearEstelaPastel(x, y, direccion) {
        return new EfectoEasterBunny('ESTELA_PASTEL', x, y, direccion);
    }

    actualizar() {
        this.radio += 2.2;
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}

export class BunnyFighter {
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
        this.datos = DATOS_EASTER_BUNNY;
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
        this.gravedadAdaptada = 0.40 + (this.datos.peso * 0.042);
        this.velocidadSalto = -12.0 - (3.4 / this.datos.peso);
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
            // Mantener impulso de Bola de Huevo Rebotante durante el ataque lateral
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

        // Especiales (Neutral: Zanahoria Bumerán, Lateral: Bola de Huevo, Arriba: Salto de Resorte, Abajo: Huevo Sorpresa)
        if (inputs.special && this.specialCooldown === 0) {
            if (inputs.down) {
                const data = this.datos.ataques.espAbajo;
                this.iniciarAtaque('espAbajo', 'ESP_ABAJO', 18);
                this.specialCooldown = data.cooldown;
                this.colocarHuevoSorpresa();
            } else if (inputs.up) {
                const data = this.datos.ataques.espArriba;
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', data.duracion);
                this.vy = data.impulsoY;
                this.efectosActivos.push(EfectoEasterBunny.crearPetalosResorte(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h));
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.datos.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion);
                this.vx = data.velocidadDash * this.facing;
                this.efectosActivos.push(EfectoEasterBunny.crearEstelaPastel(this.x + this.datos.escala.w / 2, this.y + 24, this.facing));
            } else {
                // Especial Neutral: Zanahoria Bumerán (máximo 1 activa a la vez)
                const tieneZanahoriaActiva = this.proyectilesActivos.some(p => p.tipo === 'ZANAHORIA_BUMERAN' && p.vivo);
                if (!tieneZanahoriaActiva) {
                    const data = this.datos.ataques.espNeutral;
                    this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 16);
                    this.specialCooldown = data.cooldown;
                    this.lanzarZanahoriaBumeran();
                }
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                this.iniciarAtaque('downAir', 'DOWN_AIR', 22);
                this.vy = 12.5; // Meteoro de Huevo
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 15);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 7.0 * this.facing;
                this.efectosActivos.push(EfectoEasterBunny.crearEstelaPastel(this.x, this.y + 20, this.facing));
            } else {
                this.iniciarAtaque('jab', 'JAB', 14);
            }
            return;
        }

        // Burla (Taunt - Malabares con mini huevo de Pascua)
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

    lanzarZanahoriaBumeran() {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w : -16);
        const spawnY = this.y + 18;
        this.proyectilesActivos.push(new ProyectilEasterBunny('ZANAHORIA_BUMERAN', spawnX, spawnY, this.facing, this));
    }

    colocarHuevoSorpresa() {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w + 4 : -22);
        const spawnY = this.y + this.datos.escala.h - 20;
        this.proyectilesActivos.push(new ProyectilEasterBunny('HUEVO_SORPRESA', spawnX, spawnY, this.facing, this));
    }

    procesarMovimiento(inputs) {
        // Cascarón de Energía Pastel (Escudo y Esquive)
        if (inputs.shield && this.isGrounded && this.shieldHealth > 0 && this.attackTimer === 0) {
            this.isShielding = true;
            this.isInvulnerable = true;
            this.shieldHealth = Math.max(0, this.shieldHealth - 0.35);
            this.vx *= 0.6;
            this.estadoAnim = 'ESCUDO';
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

        // Salto de resorte (hasta 3 saltos)
        if (inputs.jumpPressed && this.jumpsUsed < this.datos.saltosMax) {
            this.vy = this.velocidadSalto;
            this.isGrounded = false;
            this.jumpsUsed++;
            if (this.attackTimer === 0) this.estadoAnim = 'JUMP';
        }
    }

    aplicarGravedad() {
        if (!this.isGrounded) {
            this.vy = Math.min(15.5, this.vy + this.gravedadAdaptada);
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

                // Si golpea rodando en Bola de Huevo (espLateral), rebota ligeramente hacia atrás y arriba
                if (this.ataqueActivo.clave === 'espLateral') {
                    this.vx = -6.5 * this.facing;
                    this.vy = -6.0;
                    this.attackTimer = 0;
                    this.ataqueActivo = null;
                    break;
                }
            }
        }
    }

    actualizarProyectiles(mapa, oponentes) {
        this.proyectilesActivos = this.proyectilesActivos.filter(p => {
            p.actualizar(mapa, oponentes, this, this.proyectilesActivos);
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
