import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { DragControls } from 'three/addons/controls/DragControls.js';

let camera, scene, renderer;

let aMovingObject;
let aMovingObject2;
let groupDraggables;

let aWall;
let groupColliders;

let OBB_box1 = new OBB();
let OBB_box2 = new OBB();

let hit = false;

let theta = 0;
let radius = 20;

let hitBox1, hitBox2;

let mat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
let isDragging = false;


init();
animate();

function init() {

    scene = new THREE.Scene();

    let dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    scene.add(dirLight);

    let hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.3);
    scene.add(hemiLight);


    const aBoxGeometry = new THREE.BoxGeometry(4, 2, 2);
    aBoxGeometry.computeBoundingBox();
    aBoxGeometry.userData.obb = new OBB();
    aBoxGeometry.userData.obb.fromBox3(aBoxGeometry.boundingBox);

    const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });

    aMovingObject = new THREE.Mesh(aBoxGeometry, material);
    aMovingObject.colliding = false;
    aMovingObject.hit = null;
    aMovingObject.position.set(0, 16, 0);

    hitBox1 = new THREE.Mesh(aBoxGeometry, new THREE.MeshBasicMaterial({ color: 0xffff00, wireframe: true }));
    aMovingObject.add(hitBox1);

    groupDraggables = new THREE.Group();
    groupDraggables.add(aMovingObject);
    scene.add(groupDraggables);


    const aWallGeometry = new THREE.BoxGeometry(30, 4, 30);
    aWallGeometry.computeBoundingBox();
    aWallGeometry.userData.obb = new OBB();
    aWallGeometry.userData.obb.fromBox3(aWallGeometry.boundingBox);

    const material2 = new THREE.MeshStandardMaterial({ color: 0x0000ff });

    aWall = new THREE.Mesh(aWallGeometry, material2);
    aWall.collided = false;
    aWall.position.set(0, 2, 0);

    hitBox2 = new THREE.Mesh(aWallGeometry, new THREE.MeshBasicMaterial({ color: 0xffff00, wireframe: true }));
    aWall.add(hitBox2);

    groupColliders = new THREE.Group();
    groupColliders.add(aWall);
    scene.add(groupColliders);

    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 60;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    const controls = new DragControls([aMovingObject], camera, renderer.domElement);

    controls.addEventListener('dragstart', function (event) {
        isDragging = true;
    });

    controls.addEventListener('dragend', function (event) {
        isDragging = false;
    });

    window.addEventListener('resize', onWindowResize);

}

function handleCollisions() {

    aWall.collided = false;
    aMovingObject.colliding = false;
    aMovingObject.hitObject = null;

    OBB_box1.copy(aWall.geometry.userData.obb);
    OBB_box1.applyMatrix4(aWall.matrixWorld);

    OBB_box2.copy(aMovingObject.geometry.userData.obb);
    OBB_box2.applyMatrix4(aMovingObject.matrixWorld);

    let hit = OBB_box1.intersectsOBB(OBB_box2);

    if (hit) {

        console.log("success");

        aWall.collided = true;
        aMovingObject.colliding = true;
        aMovingObject.hitObject = aWall;

        aMovingObject.material.color.setHex(0xff00ff);

    } else {

        aMovingObject.material.color.setHex(0x00ff00);

    }

}




function onWindowResize() {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);

}

function animate() {

    requestAnimationFrame(animate);

    aMovingObject.rotation.z += 0.005;
    aWall.rotation.z += 0.005;

    if (!isDragging) {
        theta += 0.4;
        aMovingObject.position.y = radius * Math.sin(THREE.MathUtils.degToRad(theta));
    }

    // Ensure matrices are up to date for collision detection
    aMovingObject.updateMatrixWorld();
    aWall.updateMatrixWorld();

    handleCollisions();

    renderer.render(scene, camera);

}