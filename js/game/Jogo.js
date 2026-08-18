import * as THREE from 'three';
import { Time } from './Time.js';
import { Bola } from './Bola.js';
import { criarCampo, criarIluminacao, criarEstrelas } from '../cena/Campo.js';

export class Jogo {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a2a3a);
        this.scene.fog = new THREE.Fog(0x1a2a3a, 80, 150);

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
        this.camera.position.set(0, 30, 40);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.prepend(this.renderer.domElement);

        // Adiciona campo, luzes, estrelas
        this.scene.add(criarCampo());
        this.scene.add(criarIluminacao());
        this.scene.add(criarEstrelas());

        this.timeCasa = new Time('Casa', 0x4a9eff, 1);
        this.timeVisitante = new Time('Visitante', 0xff4a4a, -1);
        this.bola = new Bola();
        this.scene.add(this.bola.mesh);

        this.timeCasa.criarJogadores();
        this.timeVisitante.criarJogadores();
        this.timeCasa.jogadores.forEach(j => this.scene.add(j.mesh));
        this.timeVisitante.jogadores.forEach(j => this.scene.add(j.mesh));

        this.jogadorControlado = this.timeCasa.jogadores[5];
        this.jogadorControlado.controlado = true;

        this.bola.posicao.set(0, this.bola.raio, 0);

        this.teclas = { w: false, a: false, s: false, d: false, espaco: false };
        this.tempoRestante = 90 * 60;
        this.golsCasa = 0;
        this.golsVisitante = 0;
        this.estado = 'jogando';
        this.mensagemTimeout = null;
        this.cameraOffset = new THREE.Vector3(0, 15, 20);

        this.setupEventListeners();
        this.atualizarPlacar();
        this.atualizarTempo();

        this.mensagemEl = document.getElementById('mensagem');
        this.loop(0);
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (key === 'w' || key === 'arrowup') this.teclas.w = true;
            if (key === 's' || key === 'arrowdown') this.teclas.s = true;
            if (key === 'a' || key === 'arrowleft') this.teclas.a = true;
            if (key === 'd' || key === 'arrowright') this.teclas.d = true;
            if (key === ' ' || key === 'space') {
                e.preventDefault();
                this.teclas.espaco = true;
                this.realizarChute();
            }
        });
        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (key === 'w' || key === 'arrowup') this.teclas.w = false;
            if (key === 's' || key === 'arrowdown') this.teclas.s = false;
            if (key === 'a' || key === 'arrowleft') this.teclas.a = false;
            if (key === 'd' || key === 'arrowright') this.teclas.d = false;
            if (key === ' ' || key === 'space') {
                e.preventDefault();
                this.teclas.espaco = false;
            }
        });
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    atualizarPlacar() {
        document.getElementById('golsCasa').textContent = this.golsCasa;
        document.getElementById('golsVisitante').textContent = this.golsVisitante;
    }

    atualizarTempo() {
        const min = Math.floor(this.tempoRestante / 60);
        const seg = Math.floor(this.tempoRestante % 60);
        document.getElementById('tempo').textContent =
            `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
    }

    realizarChute() {
        if (this.bola.dono === this.jogadorControlado) {
            const dir = new THREE.Vector3();
            this.camera.getWorldDirection(dir);
            dir.y = 0;
            if (dir.length() < 0.1) dir.set(0, 0, 1);
            dir.normalize();
            this.bola.chutar(dir, 0.45 * 1.5);
            this.bola.soltar();
        }
    }

    atualizarIA(delta) {
        const bola = this.bola;
        const timeAdv = this.timeVisitante;
        const timeCasa = this.timeCasa;

        // Visitante: persegue a bola
        let maisProximo = null;
        let distMin = Infinity;
        timeAdv.jogadores.forEach(jog => {
            if (jog.ehGoleiro) return;
            const dist = jog.distanciaPara(bola.posicao);
            if (dist < distMin) { distMin = dist;
                maisProximo = jog; }
        });

        if (!bola.dono || bola.dono.time !== timeAdv) {
            if (maisProximo) {
                maisProximo.alvo.copy(bola.posicao);
                if (maisProximo.distanciaPara(bola.posicao) < 1.5 && !bola.dono) {
                    bola.pegar(maisProximo);
                }
            }
            timeAdv.jogadores.forEach(jog => {
                if (jog === maisProximo || jog.ehGoleiro) return;
                const alvo = timeCasa.jogadores[Math.floor(Math.random() * timeCasa.jogadores.length)];
                if (alvo) {
                    jog.alvo.copy(alvo.posicao);
                    const dir = new THREE.Vector3().copy(jog.posicao).sub(alvo.posicao);
                    if (dir.length() > 0.1) {
                        dir.normalize().multiplyScalar(2);
                        jog.alvo.add(dir);
                    }
                }
            });
        } else if (bola.dono && bola.dono.time === timeAdv) {
            const dono = bola.dono;
            const golAlvo = new THREE.Vector3(50 - 5, 0, 0);
            dono.alvo.copy(golAlvo);
            if (dono.posicao.x > 50 - 15) {
                const dir = new THREE.Vector3(1, 0, (Math.random() - 0.5) * 0.5);
                dir.normalize();
                bola.chutar(dir, 0.45 * 1.2);
                bola.soltar();
            }
            timeAdv.jogadores.forEach(jog => {
                if (jog === dono || jog.ehGoleiro) return;
                jog.alvo.set(50 / 2, 0, (Math.random() - 0.5) * 20);
            });
        }

        // Companheiros do jogador controlado
        if (this.jogadorControlado.temBola) {
            timeCasa.jogadores.forEach(jog => {
                if (jog === this.jogadorControlado || jog.ehGoleiro) return;
                const offsetX = 15 + Math.random() * 10;
                const offsetZ = (Math.random() - 0.5) * 30;
                jog.alvo.set(
                    this.jogadorControlado.posicao.x + offsetX,
                    0,
                    this.jogadorControlado.posicao.z + offsetZ
                );
                jog.alvo.x = Math.max(-50 + 1, Math.min(50 - 1, jog.alvo.x));
                jog.alvo.z = Math.max(-30 + 1, Math.min(30 - 1, jog.alvo.z));
            });
        } else {
            timeCasa.jogadores.forEach(jog => {
                if (jog === this.jogadorControlado || jog.ehGoleiro) return;
                jog.alvo.set(-20 + Math.random() * 10, 0, (Math.random() - 0.5) * 25);
            });
        }

        // Goleiros
        if (this.timeCasa.goleiro) {
            const gk = this.timeCasa.goleiro;
            gk.alvo.set(-50 + 1, 0, Math.max(-10, Math.min(10, bola.posicao.z * 0.6)));
        }
        if (this.timeVisitante.goleiro) {
            const gk = this.timeVisitante.goleiro;
            gk.alvo.set(50 - 1, 0, Math.max(-10, Math.min(10, bola.posicao.z * 0.6)));
        }

        // Atualiza todos
        this.timeCasa.jogadores.forEach(j => j.atualizar(delta));
        this.timeVisitante.jogadores.forEach(j => j.atualizar(delta));
    }

    verificarGol() {
        const bola = this.bola;
        const metadeX = 50;
        const golZ = 10;
        const golY = 5;

        if (bola.posicao.x < -metadeX && Math.abs(bola.posicao.z) < golZ && bola.posicao.y < golY) {
            if (bola.dono) bola.soltar();
            this.golsVisitante++;
            this.atualizarPlacar();
            this.mostrarMensagem('⚽ GOL! Visitante', '#ff4a4a');
            this.reiniciarJogada();
            return true;
        }
        if (bola.posicao.x > metadeX && Math.abs(bola.posicao.z) < golZ && bola.posicao.y < golY) {
            if (bola.dono) bola.soltar();
            this.golsCasa++;
            this.atualizarPlacar();
            this.mostrarMensagem('⚽ GOL! Casa', '#4a9eff');
            this.reiniciarJogada();
            return true;
        }
        return false;
    }

    reiniciarJogada() {
        const formacaoCasa = [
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
        this.timeCasa.jogadores.forEach((j, idx) => {
            const pos = formacaoCasa[idx] || formacaoCasa[0];
            j.posicao.set(pos.x, 0, pos.z);
            j.alvo.copy(j.posicao);
            j.temBola = false;
        });
        const formacaoVisit = [
            { x: 45, z: 0, goleiro: true },
            { x: 35, z: -15 },
            { x: 35, z: -5 },
            { x: 35, z: 5 },
            { x: 35, z: 15 },
            { x: 20, z: -12 },
            { x: 20, z: -4 },
            { x: 20, z: 4 },
            { x: 20, z: 12 },
            { x: 5, z: -8 },
            { x: 5, z: 8 }
        ];
        this.timeVisitante.jogadores.forEach((j, idx) => {
            const pos = formacaoVisit[idx] || formacaoVisit[0];
            j.posicao.set(pos.x, 0, pos.z);
            j.alvo.copy(j.posicao);
            j.temBola = false;
        });
        this.bola.posicao.set(0, this.bola.raio, 0);
        this.bola.velocidade.set(0, 0, 0);
        this.bola.dono = null;
    }

    mostrarMensagem(texto, cor = '#ffffff') {
        this.mensagemEl.textContent = texto;
        this.mensagemEl.style.color = cor;
        this.mensagemEl.classList.add('show');
        if (this.mensagemTimeout) clearTimeout(this.mensagemTimeout);
        this.mensagemTimeout = setTimeout(() => {
            this.mensagemEl.classList.remove('show');
        }, 3000);
    }

    atualizarCamera() {
        const jog = this.jogadorControlado;
        if (!jog) return;
        const offset = this.cameraOffset.clone();
        const dir = new THREE.Vector3(0, 0, 1);
        dir.applyQuaternion(jog.mesh.quaternion);
        const camPos = jog.posicao.clone().add(dir.clone().multiplyScalar(-20));
        camPos.y += 15;
        this.camera.position.lerp(camPos, 0.05);
        this.camera.lookAt(jog.posicao.x, 0, jog.posicao.z);
    }

    loop(timestamp) {
        const delta = Math.min(1 / 30, 1 / 60);

        if (this.estado === 'jogando') {
            this.tempoRestante -= delta;
            if (this.tempoRestante < 0) {
                this.tempoRestante = 0;
                this.estado = 'finalizado';
                this.mostrarMensagem('FIM DE JOGO!', '#ffaa00');
            }
            this.atualizarTempo();

            // Controle do jogador
            const jog = this.jogadorControlado;
            if (jog) {
                const frente = new THREE.Vector3(0, 0, -1);
                frente.applyQuaternion(this.camera.quaternion);
                frente.y = 0;
                frente.normalize();
                const direita = new THREE.Vector3().crossVectors(frente, new THREE.Vector3(0, 1, 0)).normalize();

                let moveX = 0,
                    moveZ = 0;
                if (this.teclas.w) { moveX += frente.x;
                    moveZ += frente.z; }
                if (this.teclas.s) { moveX -= frente.x;
                    moveZ -= frente.z; }
                if (this.teclas.a) { moveX -= direita.x;
                    moveZ -= direita.z; }
                if (this.teclas.d) { moveX += direita.x;
                    moveZ += direita.z; }

                if (moveX !== 0 || moveZ !== 0) {
                    const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
                    moveX /= len;
                    moveZ /= len;
                    jog.alvo.set(jog.posicao.x + moveX * 5, 0, jog.posicao.z + moveZ * 5);
                    jog.alvo.x = Math.max(-50 + 1, Math.min(50 - 1, jog.alvo.x));
                    jog.alvo.z = Math.max(-30 + 1, Math.min(30 - 1, jog.alvo.z));
                    const ang = Math.atan2(moveX, moveZ);
                    jog.mesh.rotation.y = ang;
                } else {
                    jog.alvo.copy(jog.posicao);
                }

                if (!this.bola.dono && jog.distanciaPara(this.bola.posicao) < 1.5) {
                    this.bola.pegar(jog);
                }
            }

            this.atualizarIA(delta);
            this.bola.atualizar(delta);
            this.verificarGol();
            this.atualizarCamera();

            // Tentar pegar a bola se ela estiver solta
            if (!this.bola.dono) {
                const todos = [...this.timeCasa.jogadores, ...this.timeVisitante.jogadores];
                for (const j of todos) {
                    if (j.distanciaPara(this.bola.posicao) < 1.3) {
                        if (j.controlado || !this.bola.dono) {
                            this.bola.pegar(j);
                            break;
                        }
                    }
                }
            }
        }

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(this.loop.bind(this));
    }
}