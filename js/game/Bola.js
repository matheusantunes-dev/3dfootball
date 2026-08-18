import * as THREE from 'three';

export class Bola {
    constructor() {
        this.raio = 0.6;
        this.posicao = new THREE.Vector3(0, this.raio, 0);
        this.velocidade = new THREE.Vector3();
        this.dono = null;
        this.mesh = this.criarMesh();
        this.mesh.position.copy(this.posicao);
        this.mesh.castShadow = true;
    }

    criarMesh() {
        const geo = new THREE.SphereGeometry(this.raio, 16, 16);
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const x = 128 + 80 * Math.cos(angle);
            const y = 128 + 80 * Math.sin(angle);
            ctx.beginPath();
            ctx.arc(x, y, 25, 0, Math.PI * 2);
            ctx.fillStyle = '#000';
            ctx.fill();
            ctx.stroke();
        }
        const texture = new THREE.CanvasTexture(canvas);
        const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.4 });
        return new THREE.Mesh(geo, mat);
    }

    atualizar(delta) {
        if (this.dono) {
            this.posicao.copy(this.dono.posicao);
            this.posicao.y = this.raio;
        } else {
            this.velocidade.multiplyScalar(Math.pow(0.985, delta * 60));
            if (this.velocidade.length() < 0.001) this.velocidade.set(0, 0, 0);
            this.posicao.add(this.velocidade.clone().multiplyScalar(delta * 60));
            const metadeX = 50 - this.raio,
                metadeZ = 30 - this.raio;
            if (this.posicao.x < -metadeX) { this.posicao.x = -metadeX;
                this.velocidade.x *= -0.5; }
            if (this.posicao.x > metadeX) { this.posicao.x = metadeX;
                this.velocidade.x *= -0.5; }
            if (this.posicao.z < -metadeZ) { this.posicao.z = -metadeZ;
                this.velocidade.z *= -0.5; }
            if (this.posicao.z > metadeZ) { this.posicao.z = metadeZ;
                this.velocidade.z *= -0.5; }
            this.posicao.y = this.raio;
        }
        this.mesh.position.copy(this.posicao);
        this.mesh.rotation.x += this.velocidade.z * delta * 10;
        this.mesh.rotation.z -= this.velocidade.x * delta * 10;
    }

    chutar(direcao, forca) {
        if (this.dono) {
            this.dono.temBola = false;
            this.dono = null;
        }
        this.velocidade.copy(direcao.clone().normalize().multiplyScalar(forca));
        this.velocidade.y = 0;
    }

    pegar(jogador) {
        if (this.dono) this.dono.temBola = false;
        this.dono = jogador;
        jogador.temBola = true;
        this.velocidade.set(0, 0, 0);
    }

    soltar() {
        if (this.dono) {
            this.dono.temBola = false;
            this.dono = null;
        }
    }
}