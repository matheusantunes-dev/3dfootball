import * as THREE from 'three';

export function criarCampo() {
    const group = new THREE.Group();
    const metadeX = 50;
    const metadeZ = 30;

    // Gramado
    const gramaMat = new THREE.MeshStandardMaterial({ color: 0x3a9d5e, roughness: 0.8, metalness: 0.1 });
    const grama = new THREE.Mesh(new THREE.PlaneGeometry(100, 60), gramaMat);
    grama.rotation.x = -Math.PI / 2;
    grama.position.y = -0.01;
    grama.receiveShadow = true;
    group.add(grama);

    // Função para linhas
    const addLine = (x1, z1, x2, z2, color = 0xffffff) => {
        const points = [
            new THREE.Vector3(x1, 0.01, z1),
            new THREE.Vector3(x2, 0.01, z2)
        ];
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({ color, opacity: 0.7, transparent: true });
        return new THREE.Line(geo, mat);
    };

    // Borda
    group.add(addLine(-50, -30, 50, -30));
    group.add(addLine(50, -30, 50, 30));
    group.add(addLine(50, 30, -50, 30));
    group.add(addLine(-50, 30, -50, -30));

    // Linha central
    group.add(addLine(0, -30, 0, 30));

    // Círculo central
    const circlePoints = [];
    for (let i = 0; i <= 32; i++) {
        const theta = (i / 32) * Math.PI * 2;
        const r = 9;
        circlePoints.push(new THREE.Vector3(Math.cos(theta) * r, 0.01, Math.sin(theta) * r));
    }
    const circleGeo = new THREE.BufferGeometry().setFromPoints(circlePoints);
    const circleLine = new THREE.LineLoop(circleGeo, new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.7, transparent: true }));
    group.add(circleLine);

    // Áreas de gol (grandes)
    const areaLarg = 30;
    const areaProf = 16;
    group.add(addLine(-50, -areaLarg / 2, -50 + areaProf, -areaLarg / 2));
    group.add(addLine(-50 + areaProf, -areaLarg / 2, -50 + areaProf, areaLarg / 2));
    group.add(addLine(-50 + areaProf, areaLarg / 2, -50, areaLarg / 2));
    group.add(addLine(50, -areaLarg / 2, 50 - areaProf, -areaLarg / 2));
    group.add(addLine(50 - areaProf, -areaLarg / 2, 50 - areaProf, areaLarg / 2));
    group.add(addLine(50 - areaProf, areaLarg / 2, 50, areaLarg / 2));

    // Pequena área
    const pequenaLarg = 14;
    const pequenaProf = 6;
    group.add(addLine(-50, -pequenaLarg / 2, -50 + pequenaProf, -pequenaLarg / 2));
    group.add(addLine(-50 + pequenaProf, -pequenaLarg / 2, -50 + pequenaProf, pequenaLarg / 2));
    group.add(addLine(-50 + pequenaProf, pequenaLarg / 2, -50, pequenaLarg / 2));
    group.add(addLine(50, -pequenaLarg / 2, 50 - pequenaProf, -pequenaLarg / 2));
    group.add(addLine(50 - pequenaProf, -pequenaLarg / 2, 50 - pequenaProf, pequenaLarg / 2));
    group.add(addLine(50 - pequenaProf, pequenaLarg / 2, 50, pequenaLarg / 2));

    // Gols
    const criarGol = (x, cor) => {
        const g = new THREE.Group();
        const larg = 20,
            alt = 5,
            prof = 2;
        const mat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: 0.8 });
        const traveSup = new THREE.Mesh(new THREE.BoxGeometry(prof, 0.2, larg), mat);
        traveSup.position.set(x, alt, 0);
        g.add(traveSup);
        const posteGeo = new THREE.BoxGeometry(0.2, alt, prof);
        const poste1 = new THREE.Mesh(posteGeo, mat);
        poste1.position.set(x, alt / 2, -larg / 2);
        g.add(poste1);
        const poste2 = new THREE.Mesh(posteGeo, mat);
        poste2.position.set(x, alt / 2, larg / 2);
        g.add(poste2);
        const redeMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 1, metalness: 0, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
        const rede = new THREE.Mesh(new THREE.PlaneGeometry(prof, alt), redeMat);
        rede.position.set(x - (x > 0 ? prof / 2 : -prof / 2), alt / 2, 0);
        rede.rotation.y = Math.PI / 2;
        g.add(rede);
        return g;
    };
    group.add(criarGol(-50, 0xaaaaaa));
    group.add(criarGol(50, 0xaaaaaa));

    return group;
}

export function criarIluminacao() {
    const group = new THREE.Group();
    const ambient = new THREE.AmbientLight(0x404060, 0.6);
    group.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
    dirLight.position.set(30, 50, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 100;
    dirLight.shadow.camera.left = -60;
    dirLight.shadow.camera.right = 60;
    dirLight.shadow.camera.top = 60;
    dirLight.shadow.camera.bottom = -60;
    group.add(dirLight);
    const fill = new THREE.DirectionalLight(0x8888ff, 0.4);
    fill.position.set(-30, 20, -20);
    group.add(fill);
    const hemi = new THREE.HemisphereLight(0x87ceeb, 0x3a2a1a, 0.6);
    group.add(hemi);
    return group;
}

export function criarEstrelas() {
    const vertices = [];
    for (let i = 0; i < 1000; i++) {
        vertices.push((Math.random() - 0.5) * 400);
        vertices.push((Math.random() - 0.5) * 200 + 50);
        vertices.push((Math.random() - 0.5) * 400);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
    return new THREE.Points(geo, mat);
}