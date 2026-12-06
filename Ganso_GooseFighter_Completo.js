/**
 * SISTEMA UNIFICADO DE LUCHADOR - EL GANSO (THE GOOSE) [VERSIÓN ACTUALIZADA]
 * Desarrollado para plataformas de lucha 2D (estilo Platform Fighter / Smash)
 * Todo en un solo archivo: Físicas, 3 saltos con planeo aéreo, ataques de cuello/alas,
 * Rebanadas de Pan lanzables, Trampa de Migajas en el suelo, efectos visuales y
 * el nuevo Ataque Aéreo hacia Abajo (Picada de Cabeza con Rebote al Aterrizar).
 */

export const DATOS_GANSO = {
    id: 'GOOSE',
    nombre: 'El Ganso',
    peso: 5.5,
    velocidad: 7.8,
    fuerza: 7.5,
    saltosMax: 3, // Puede aletear hasta 3 veces en el aire con sus 2 alas
    escala: { w: 46, h: 48 },
    spriteSheet: 'Ganso_Sheet.png',
    offset: { x: 8, y: 12 },
    ataques: {
        jab: { nombre: 'Combo Básico (Picotazos y Aletazo)', daño: 3.5, alcance: 44, knockback: 2.5, frames: 4 },
        forwardStrong: { nombre: 'Picotazo Elástico de Graznido', daño: 12.0, alcance: 62, knockback: 9.2, delay: 14 },
        upTilt: { nombre: 'Latigazo Vertical de Cuello', daño: 7.5, alcance: 48, knockback: 6.8, frames: 3 },
        downAir: { nombre: 'Picada de Cabeza con Rebote', daño: 10.5, alcance: 46, knockback: 8.8, reboteSueloY: -7.5, frames: 4 },
        espNeutral: { nombre: 'Rebanada de Pan', tipoProyectil: 'REBANADA_PAN', daño: 6.0, velocidadBala: 9.5, cooldown: 38 },
        espLateral: { nombre: 'Embestida de Graznido', daño: 8.5, velocidadDash: 14.5, duracion: 22 },
        espArriba: { nombre: 'Ascenso de Alas', impulsoY: -13.8, daño: 6.5, duracion: 22 },
        espAbajo: { nombre: 'Picardía de Pan (Trampa de Migajas)', tipoProyectil: 'TRAMPA_PAN', daño: 5.0, cooldown: 55 }
    }
};

export class ProyectilGanso {
    constructor(tipo, x, y, direccion, vyInicial = 0) {
        this.tipo = tipo;
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.vx = 9.5 * direccion;
        this.vy = vyInicial;
        this.rotacion = 0;
        this.daño = 6;
        this.knockback = 4.5;
        this.escala = 18;
        this.vivo = true;
        this.vidaUtil = 120;
        this.gravedad = 0;

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'REBANADA_PAN':
                this.daño = 6.0;
                this.knockback = 4.8;
                this.escala = 18;
                this.vx = 9.5 * this.direccion;
                this.gravedad = 0.08; // Caída suave tipo frisbee de pan
                this.vidaUtil = 110;
                break;

            case 'TRAMPA_PAN':
                this.daño = 5.0;
                this.knockback = 3.5;
                this.escala = 20;
                this.vx = 0;
                this.vy = 0;
                this.gravedad = 0.35;
                this.vidaUtil = 300; // Dura 5 segundos en el suelo
                break;

            case 'MIGAJA_PAN':
                this.daño = 2.5;
                this.knockback = 2.2;
                this.escala = 8;
                this.gravedad = 0.25;
                this.vidaUtil = 35;
                break;
        }
    }

    detonarEnMigajas(listaProyectiles) {
        if (!this.vivo) return;
        this.vivo = false;

        // Genera 5 migajas doradas en abanico hacia arriba y a los lados
        const velocidades = [
            { vx: -5, vy: -6 },
            { vx: -2.5, vy: -8 },
            { vx: 0, vy: -9 },
            { vx: 2.5, vy: -8 },
            { vx: 5, vy: -6 }
        ];

        for (const v of velocidades) {
            const migaja = new ProyectilGanso('MIGAJA_PAN', this.x + 6, this.y, v.vx >= 0 ? 1 : -1, v.vy);
            migaja.vx = v.vx;
            listaProyectiles.push(migaja);
        }
    }

    actualizar(mapa, oponentes = [], lanzador = null) {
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

        if (this.tipo === 'REBANADA_PAN') {
            this.rotacion += 0.28 * this.direccion;
        }

        // Contacto con el suelo
        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.escala >= sueloY && this.vy >= 0) {
            if (this.tipo === 'TRAMPA_PAN') {
                this.y = sueloY - this.escala;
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
                this.y + this.escala > rival.y
            ) {
                rival.damagePercent += this.daño;
                const mult = 1 + (rival.damagePercent / 100);

                if (this.tipo === 'TRAMPA_PAN') {
                    // Resbalón hacia arriba con aturdimiento
                    rival.vx = 1.5 * this.direccion;
                    rival.vy = -6.5;
                    rival.hitstunTimer = 26;
                } else {
                    rival.vx = this.knockback * mult * this.direccion;
                    rival.vy = -this.knockback * 0.45 * mult;
                    rival.hitstunTimer = Math.min(26, Math.floor(6 + mult * 4));
                }

                this.vivo = false;
                break;
            }
        }
    }
}

export class EfectoGanso {
    constructor(tipo, x, y, direccion = 1) {
        this.tipo = tipo; // 'ONDA_GRAZNIDO', 'TORBELLINO_PLUMAS' o 'IMPACTO_POLVO_PLUMAS'
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.radio = 10;
        this.duracion = 20;
        this.vivo = true;
    }

    static crearOndaGraznido(x, y, direccion) {
        return new EfectoGanso('ONDA_GRAZNIDO', x, y, direccion);
    }

    static crearTorbellinoPlumas(x, y) {
        return new EfectoGanso('TORBELLINO_PLUMAS', x, y, 1);
    }

    static crearImpactoPolvoPlumas(x, y) {
        return new EfectoGanso('IMPACTO_POLVO_PLUMAS', x, y, 1);
    }

    actualizar() {
        this.radio += 2.0;
        if (this.tipo === 'ONDA_GRAZNIDO') {
            this.x += 2.5 * this.direccion;
        }
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}

export class GooseFighter {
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
        this.datos = DATOS_GANSO;
        this.estadoAnim = 'IDLE';
        this.ataqueActivo = null;
        this.attackTimer = 0;
        this.specialCooldown = 0;
        this.frameActual = 0;
        this.frameTimer = 0;
        this.offset = { ...this.datos.offset };

        // Proyectiles (Rebanadas de pan y trampas de migajas) y efectos
        this.proyectilesActivos = [];
        this.efectosActivos = [];

        this.recalcularDatosFisicos();
    }

    recalcularDatosFisicos() {
        // Ligero y flotante en el aire gracias a sus alas
        this.gravedadAdaptada = 0.38 + (this.datos.peso * 0.04);
        this.velocidadSalto = -11.4 - (3.2 / this.datos.peso);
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

        // Gestión de Ataques y Especiales
        if (this.attackTimer > 0) {
            this.attackTimer--;
            if (this.attackTimer === 0) {
                this.ataqueActivo = null;
                this.estadoAnim = this.isGrounded ? 'IDLE' : 'FALL';
            }
        } else {
            this.procesarInputsCombate(inputs);
        }

        // Movimiento, Planeo, Escudo y Físicas
        this.procesarMovimiento(inputs);
        this.aplicarGravedad(inputs);
        this.moverYColisionar(mapa, oponentes);

        // Proyectiles (Rebanadas de Pan), Efectos y Hitboxes
        this.actualizarProyectiles(mapa, oponentes);
        this.actualizarEfectos();
        this.verificarGolpesCuerpoACuerpo(oponentes);
        this.animar();
    }

    procesarInputsCombate(inputs) {
        if (this.isShielding) return;

        // Especiales (Neutral: Rebanada de Pan, Lateral: Embestida de Graznido, Arriba: Ascenso de Alas, Abajo: Picardía de Pan)
        if (inputs.special && this.specialCooldown === 0) {
            if (inputs.down) {
                const data = this.datos.ataques.espAbajo;
                this.iniciarAtaque('espAbajo', 'ESP_ABAJO', 20);
                this.specialCooldown = data.cooldown;
                this.colocarTrampaPan();
            } else if (inputs.up) {
                const data = this.datos.ataques.espArriba;
                this.iniciarAtaque('espArriba', 'ESP_ARRIBA', data.duracion);
                this.vy = data.impulsoY;
                this.efectosActivos.push(EfectoGanso.crearTorbellinoPlumas(this.x + this.datos.escala.w / 2, this.y + this.datos.escala.h));
            } else if (inputs.left || inputs.right) {
                this.facing = inputs.right ? 1 : -1;
                const data = this.datos.ataques.espLateral;
                this.iniciarAtaque('espLateral', 'ESP_LATERAL', data.duracion);
                this.vx = data.velocidadDash * this.facing;
                this.efectosActivos.push(EfectoGanso.crearOndaGraznido(this.x + (this.facing === 1 ? this.datos.escala.w : 0), this.y + 14, this.facing));
            } else {
                // Especial Neutral: Tiro de Rebanada de Pan
                const data = this.datos.ataques.espNeutral;
                this.iniciarAtaque('espNeutral', 'ESP_NEUTRAL', 18);
                this.specialCooldown = data.cooldown;
                this.lanzarRebanadaPan(inputs.holdSpecial ? 2 : 1);
            }
            return;
        }

        // Ataques Normales (Jab, Forward Strong, Up Tilt, Down Air)
        if (inputs.attack) {
            if (!this.isGrounded && inputs.down) {
                // Nuevo Down Air: Breve impulso aéreo con destellos y caída en picada de cabeza
                this.iniciarAtaque('downAir', 'DOWN_AIR', 26);
                this.vy = 12.2;
                this.vx *= 0.45;
            } else if (inputs.up) {
                this.iniciarAtaque('upTilt', 'UP_TILT', 15);
            } else if (inputs.strong && (inputs.left || inputs.right)) {
                this.facing = inputs.right ? 1 : -1;
                this.iniciarAtaque('forwardStrong', 'FORWARD_STRONG', 24);
                this.vx = 5.5 * this.facing;
            } else {
                this.iniciarAtaque('jab', 'JAB', 14);
            }
            return;
        }

        // Burla (Taunt - Graznido HONK! con rebanada de pan flotante)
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

    lanzarRebanadaPan(cantidad = 1) {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w : -14);
        const spawnY = this.y + 14;

        // Primera rebanada de pan recta
        this.proyectilesActivos.push(new ProyectilGanso('REBANADA_PAN', spawnX, spawnY, this.facing, 0));

        // Si se mantiene presionado el botón, lanza una segunda rebanada en arco ligero
        if (cantidad > 1) {
            this.proyectilesActivos.push(new ProyectilGanso('REBANADA_PAN', spawnX - 8 * this.facing, spawnY - 6, this.facing, -2.4));
        }
    }

    colocarTrampaPan() {
        const spawnX = this.x + (this.facing === 1 ? this.datos.escala.w + 4 : -22);
        const spawnY = this.y + this.datos.escala.h - 14;
        this.proyectilesActivos.push(new ProyectilGanso('TRAMPA_PAN', spawnX, spawnY, this.facing, 0));
    }

    procesarMovimiento(inputs) {
        // Escudo y Esquive Evasivo con Aleteo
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

        // Salto y triple aleteo aéreo
        if (inputs.jumpPressed && this.jumpsUsed < this.datos.saltosMax) {
            this.vy = this.velocidadSalto;
            this.isGrounded = false;
            this.jumpsUsed++;
            if (this.attackTimer === 0) this.estadoAnim = 'JUMP';
        }
    }

    aplicarGravedad(inputs = {}) {
        if (!this.isGrounded) {
            // Si mantiene salto en el aire al caer, planea suavemente con sus 2 alas
            const planeando = inputs.jumpHeld && this.vy > 0 && this.attackTimer === 0;
            const maxCaida = planeando ? 3.2 : 14.5;
            this.vy = Math.min(maxCaida, this.vy + this.gravedadAdaptada);
        }
    }

    moverYColisionar(mapa, oponentes = []) {
        this.x += this.vx;
        this.y += this.vy;

        const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
        if (this.y + this.datos.escala.h >= sueloY && this.vy >= 0) {
            this.y = sueloY - this.datos.escala.h;
            this.isGrounded = true;
            this.jumpsUsed = 0;

            // Al aterrizar con el nuevo Down Air: onda de polvo y plumas + rebote de recuperación
            if (this.ataqueActivo?.clave === 'downAir' && !this.ataqueActivo.impactoSueloHecho) {
                this.ataqueActivo.impactoSueloHecho = true;
                this.efectosActivos.push(EfectoGanso.crearImpactoPolvoPlumas(this.x + this.datos.escala.w / 2, sueloY));
                this.generarOndaAterrizajeDownAir(oponentes);
                this.vy = this.datos.ataques.downAir.reboteSueloY; // Rebote ágil como en el frame 4
                this.isGrounded = false;
            } else {
                this.vy = 0;
            }
        } else {
            this.isGrounded = false;
        }
    }

    generarOndaAterrizajeDownAir(oponentes) {
        const ondaHitbox = {
            x: this.x - 16,
            y: this.y + this.datos.escala.h - 22,
            w: this.datos.escala.w + 32,
            h: 24
        };

        for (const rival of oponentes) {
            if (rival === this || rival.isInvulnerable || this.ataqueActivo.golpeados.has(rival)) continue;
            const rw = rival.formaActual?.escala.w || rival.datos?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || rival.datos?.escala.h || 48;

            if (this.colisionaRect(ondaHitbox, { x: rival.x, y: rival.y, w: rw, h: rh })) {
                this.ataqueActivo.golpeados.add(rival);
                rival.damagePercent += 7.0;
                const factorEmpuje = 1 + (rival.damagePercent / 100);
                const dir = rival.x >= this.x ? 1 : -1;
                rival.vx = 6.5 * factorEmpuje * dir;
                rival.vy = -7.5 * factorEmpuje;
                rival.hitstunTimer = Math.min(30, Math.floor(8 + factorEmpuje * 4));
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

        // Si el Ganso picotea su propia Trampa de Pan en el suelo, la detona en migajas
        for (const proj of this.proyectilesActivos) {
            if (proj.tipo === 'TRAMPA_PAN' && proj.vivo && this.colisionaRect(hitbox, { x: proj.x, y: proj.y, w: proj.escala, h: proj.escala })) {
                proj.detonarEnMigajas(this.proyectilesActivos);
            }
        }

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
