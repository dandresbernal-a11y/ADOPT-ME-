/**
 * GESTOR DE PROYECTILES Y EFECTOS DE EL CRÍPTIDO (4 FORMAS)
 * - ORBE (Perro): Orbe Críptico violeta-dorado recto.
 * - CALABAZA (Cabra): Calabaza naranja rebotante con gravedad.
 * - FUEGO_FATUO (Zorro): Llamas espirituales en onda sinusoidal.
 * - ALIENTO_DRAGON (Dragón): Ráfaga expansiva de fuego místico verde-dorado.
 */

export class ProyectilCriptido {
    constructor(tipo, x, y, direccion, faseInicial = 0) {
        this.tipo = tipo;
        this.x = x;
        this.y = y;
        this.direccion = direccion;
        this.vx = 9 * direccion;
        this.vy = 0;
        this.daño = 6;
        this.knockback = 4.5;
        this.escala = 16;
        this.vivo = true;
        this.vidaUtil = 110;
        this.gravedad = 0;
        this.rebotes = 0;
        this.timer = 0;
        this.faseInicial = faseInicial;

        this.configurar();
    }

    configurar() {
        switch (this.tipo) {
            case 'ORBE':
                this.daño = 6;
                this.knockback = 4.5;
                this.escala = 16;
                this.vx = 10 * this.direccion;
                break;

            case 'CALABAZA':
                this.daño = 7.5;
                this.knockback = 6.0;
                this.escala = 22;
                this.vx = 7.5 * this.direccion;
                this.vy = -4.2;
                this.gravedad = 0.36;
                this.rebotes = 3;
                this.vidaUtil = 150;
                break;

            case 'FUEGO_FATUO':
                this.daño = 5.5;
                this.knockback = 3.5;
                this.escala = 14;
                this.vx = 8.5 * this.direccion;
                this.vidaUtil = 95;
                break;

            case 'ALIENTO_DRAGON':
                this.daño = 8.5;
                this.knockback = 7.0;
                this.escala = 34;
                this.vx = 6.5 * this.direccion;
                this.vidaUtil = 28;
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

        if (this.tipo === 'FUEGO_FATUO') {
            this.vy = Math.sin(this.timer * 0.18 + this.faseInicial) * 3.2;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Rebote de la calabaza en el suelo
        if (this.tipo === 'CALABAZA') {
            const sueloY = mapa ? mapa.obtenerSueloY(this.x, this.y) : 500;
            if (this.y + this.escala >= sueloY && this.vy > 0) {
                this.y = sueloY - this.escala;
                if (this.rebotes > 0) {
                    this.vy = -Math.abs(this.vy) * 0.68;
                    this.vx *= 0.88;
                    this.rebotes--;
                } else {
                    this.vivo = false;
                    return;
                }
            }
        }

        // Colisión contra oponentes
        for (const rival of oponentes) {
            if (rival === lanzador || rival.isInvulnerable) continue;
            const rw = rival.formaActual?.escala.w || 48;
            const rh = rival.formaActual?.escala.h || 48;

            if (
                this.x < rival.x + rw &&
                this.x + this.escala > rival.x &&
                this.y < rival.y + rh &&
                this.y + this.escala > rival.y
            ) {
                rival.damagePercent += this.daño;
                const mult = 1 + (rival.damagePercent / 100);
                rival.vx = this.knockback * mult * this.direccion;
                rival.vy = -this.knockback * 0.5 * mult;
                rival.hitstunTimer = Math.min(28, Math.floor(6 + mult * 4));
                if (this.tipo !== 'ALIENTO_DRAGON') {
                    this.vivo = false;
                }
                break;
            }
        }
    }
}

export class EfectoMistico {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radio = 8;
        this.duracion = 24;
        this.vivo = true;
    }

    static crearVortice(x, y) {
        return new EfectoMistico(x, y);
    }

    actualizar() {
        this.radio += 2.2;
        this.duracion--;
        if (this.duracion <= 0) this.vivo = false;
    }
}
