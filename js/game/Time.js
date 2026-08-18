import { Jogador } from './Jogador.js';
import * as THREE from 'three';

export class Time {
    constructor(nome, cor, lado) {
        this.nome = nome;
        this.cor = cor;
        this.lado = lado; // 1 ou -1
        this.jogadores = [];
        this.gols = 0;
        this.goleiro = null;
    }

    criarJogadores() {
        const formacao = [
            { x: -45, z: 0, goleiro: true },
            { x: -35, z: -15 },
            { x: -35, z: -5 },
            { x: -35, z: 5 },
            { x: -35, z: 15 },
            { x: -20, z: -12 },
            { x: -20, z: -4 },
            { x: -20, z: 4 },
            { x: -20, z: 12 },
            { x: -5, z: -8 },
            { x: -5, z: 8 }
        ];
        const lado = this.lado;
        formacao.forEach((pos, idx) => {
            const posVec = new THREE.Vector3(pos.x * lado, 0, pos.z);
            const ehGoleiro = pos.goleiro || false;
            const jogador = new Jogador(this, this.cor, posVec, idx + 1, ehGoleiro);
            this.jogadores.push(jogador);
            if (ehGoleiro) this.goleiro = jogador;
        });
    }

    get jogadoresSemGoleiro() {
        return this.jogadores.filter(j => !j.ehGoleiro);
    }
}