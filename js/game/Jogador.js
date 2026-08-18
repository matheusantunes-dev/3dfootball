import * as THREE from 'three';

export class Jogador {
    constructor(time, cor, posicao, numero, ehGoleiro = false) {
        this.time = time;
        this.cor = cor;
        this.posicao = posicao.clone();
        this.velocidade = new THREE.Vector3();
        this.numero = numero;
        this.ehGoleiro = ehGoleiro;
        this.temBola = false;
        this.controlado = false;
        this.alvo = posicao.clone();
        this.raio = 0.8;
        this.mesh = this.criarMesh(cor, ehGoleiro);
        this.mesh.position.copy(this.posicao);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
    }

    criarMesh(cor, goleiro) {
        const group = new THREE.Group();
        const corMat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, metalness: 0.2 });
        const peleMat = new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.8 });

        const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 1.2, 8), corMat);
        corpo.position.y = 0.6;
        corpo.castShadow = true;
        group.add(corpo);

        const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), peleMat);
        cabeca.position.y = 1.4;
        cabeca.castShadow = true;
        group.add(cabeca);

        if (!goleiro) {
            const pernaMat = new THREE.MeshStandardMaterial({ color: 0x2244aa, roughness: 0.8 });
            const pernaGeo = new THREE.CylinderGeometry(0.15, 0.2, 0.6);
            const p1 = new THREE.Mesh(pernaGeo, pernaMat);
            p1.position.set(-0.2, 0.3, 0);
            group.add(p1);
            const p2 = new THREE.Mesh(pernaGeo, pernaMat);
            p2.position.set(0.2, 0.3, 0);
            group.add(p2);
        } else {
            const luvaMat = new THREE.MeshStandardMaterial({ color: 0xffaa00 });
            const luvaGeo = new THREE.SphereGeometry(0.2, 6);
            const l1 = new THREE.Mesh(luvaGeo, luvaMat);
            l1.position.set(-0.4, 0.7, 0.3);
            group.add(l1);
            const l2 = new THREE.Mesh(luvaGeo, luvaMat);
            l2.position.set(0.4, 0.7, 0.3);
            group.add(l2);
        }
        return group;
    }

    atualizar(delta) {
        const dir = new THREE.Vector3().copy(this.alvo).sub(this.posicao);
        const dist = dir.length();
        if (dist > 0.1) {
            dir.normalize();
            const speed = Math.min(0.18 * delta * 60, dist);
            this.posicao.add(dir.multiplyScalar(speed));
        }
        const metadeX = 50 - 0.5,
            metadeZ = 30 - 0.5;
        this.posicao.x = Math.max(-metadeX, Math.min(metadeX, this.posicao.x));
        this.posicao.z = Math.max(-metadeZ, Math.min(metadeZ, this.posicao.z));

        this.mesh.position.copy(this.posicao);
        if (dir.length() > 0.01) {
            const angle = Math.atan2(dir.x, dir.z);
            this.mesh.rotation.y = angle;
        }
    }

    distanciaPara(pos) {
        return this.posicao.distanceTo(pos);
    }
}