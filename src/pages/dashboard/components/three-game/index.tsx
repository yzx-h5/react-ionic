import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
// @ts-ignore
import { TweenMax, Power1, Power2, Power4, Back } from 'gsap/all';
import {
  IonButton,
  IonIcon,
  IonPopover,
  IonAlert,
  IonFooter
} from '@ionic/react';
import {
  menuOutline,
  pauseOutline,
  playOutline,
  volumeHighOutline,
  volumeMuteOutline,
  refreshOutline,
  homeOutline
} from 'ionicons/icons';
import './index.scss';

interface GameState {
  status: 'waitingToStart' | 'play' | 'paused' | 'gameOver' | 'readyToReplay' | 'preparingToReplay';
  speed: number;
  distance: number;
  level: number;
  soundEnabled: boolean;
  showMenu: boolean;
  score: number;
  combo: number;
  highScore: number;
}

const ThreeGame: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 从localStorage获取最高分
  const getHighScore = () => {
    const saved = localStorage.getItem('bunnyGameHighScore');
    return saved ? parseInt(saved) : 0;
  };

  const [gameState, setGameState] = useState<GameState>({
    status: 'waitingToStart',
    speed: 5,
    distance: 0,
    level: 1,
    soundEnabled: true,
    showMenu: false,
    score: 0,
    combo: 0,
    highScore: getHighScore()
  });

  // Ionic组件状态
  const [showPopover, setShowPopover] = useState(false);
  const [showRestartAlert, setShowRestartAlert] = useState(false);
  const [showExitAlert, setShowExitAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [wasPlayingBeforeMenu, setWasPlayingBeforeMenu] = useState(false);

  // 使用ref来保存游戏状态，解决闭包问题
  const gameStateRef = useRef(gameState);

  // 更新ref当状态改变时
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // 使用 useRef 存储 Three.js 对象，避免闭包问题
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const clockRef = useRef<THREE.Clock | null>(null);
  const heroRef = useRef<any>(null);
  const monsterRef = useRef<any>(null);
  const carrotRef = useRef<any>(null);
  const obstacleRef = useRef<any>(null);
  const floorRef = useRef<THREE.Group | null>(null);
  const bonusParticlesRef = useRef<any>(null);
  const globalLightRef = useRef<THREE.AmbientLight | null>(null);
  const shadowLightRef = useRef<THREE.DirectionalLight | null>(null);

  // 游戏变量 refs
  const deltaRef = useRef(0);
  const gameAudioRef = useRef<HTMLAudioElement | null>(null);
  const speedRef = useRef(5);
  const distanceRef = useRef(0);
  const levelRef = useRef(1);
  const levelIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const monsterPosRef = useRef(0.65);
  const monsterPosTargetRef = useRef(0.65);
  const floorRotationRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const comboTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isUnmountedRef = useRef(false);

  // 游戏常量
  const floorRadius = 200;
  const levelUpdateFreq = 3000;
  const initSpeed = 5;
  const maxSpeed = 40; // 降低最大速度，让游戏更容易
  const collisionObstacle = 12; // 增大碰撞范围，更容易触发
  const collisionBonus = 25; // 增大奖励碰撞范围
  const cameraPosGame = 160;
  const cameraPosGameOver = 260;
  const monsterAcceleration = 0.003; // 降低怪物加速度
  const malusClearColor = 0xb44b39;

  // 材质定义
  const blackMat = new THREE.MeshPhongMaterial({
    color: 0x100707,
    flatShading: true,
  });

  const brownMat = new THREE.MeshPhongMaterial({
    color: 0xb44b39,
    shininess: 0,
    flatShading: true,
  });

  const greenMat = new THREE.MeshPhongMaterial({
    color: 0x7abf8e,
    shininess: 0,
    flatShading: true,
  });

  const pinkMat = new THREE.MeshPhongMaterial({
    color: 0xdc5f45,
    shininess: 0,
    flatShading: true,
  });

  const lightBrownMat = new THREE.MeshPhongMaterial({
    color: 0xe07a57,
    flatShading: true,
  });

  const whiteMat = new THREE.MeshPhongMaterial({
    color: 0xa49789,
    flatShading: true,
  });

  const skinMat = new THREE.MeshPhongMaterial({
    color: 0xff9ea5,
    flatShading: true
  });

  useEffect(() => {
    if (containerRef.current) {
      isUnmountedRef.current = false;
      initGame();
      return () => {
        isUnmountedRef.current = true;
        cleanup();
      };
    }
  }, []);

  const initGame = () => {
    initScreenAnd3D();
    createLights();
    createFloor();
    createHero();
    createMonster();
    createFirs();
    createCarrot();
    createBonusParticles();
    createObstacle();
    resetGame();
    loop();
  };

  const cleanup = () => {
    TweenMax.killAll();
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
      levelIntervalRef.current = null;
    }
    if (comboTimerRef.current) {
      clearTimeout(comboTimerRef.current);
      comboTimerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (gameAudioRef.current) {
      gameAudioRef.current.pause();
      gameAudioRef.current = null;
    }
    
    if (rendererRef.current && containerRef.current) {
      try {
        if (rendererRef.current.domElement.parentElement === containerRef.current) {
          containerRef.current.removeChild(rendererRef.current.domElement);
        }
        rendererRef.current.dispose();
      } catch (e) {
        console.warn('Renderer cleanup failed:', e);
      }
    }
    
    // 清理场景中的对象
    if (sceneRef.current) {
      sceneRef.current.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material?.dispose();
          }
        }
      });
    }
    
    // 清空所有 refs
    sceneRef.current = null;
    cameraRef.current = null;
    rendererRef.current = null;
    clockRef.current = null;
    heroRef.current = null;
    monsterRef.current = null;
    carrotRef.current = null;
    obstacleRef.current = null;
    floorRef.current = null;
    bonusParticlesRef.current = null;
  };

  // Three.js初始化函数
  const initScreenAnd3D = () => {
    if (!containerRef.current) return;

    const HEIGHT = window.innerHeight;
    const WIDTH = window.innerWidth;

    sceneRef.current = new THREE.Scene();
    sceneRef.current.fog = new THREE.Fog(0xd6eae6, 160, 350);

    const aspectRatio = WIDTH / HEIGHT;
    const fieldOfView = 50;
    const nearPlane = 1;
    const farPlane = 2000;

    cameraRef.current = new THREE.PerspectiveCamera(fieldOfView, aspectRatio, nearPlane, farPlane);
    cameraRef.current.position.set(0, 30, cameraPosGame);
    cameraRef.current.lookAt(new THREE.Vector3(0, 30, 0));

    rendererRef.current = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比，提高性能
    rendererRef.current.setClearColor(malusClearColor, 0);
    rendererRef.current.setSize(WIDTH, HEIGHT);
    rendererRef.current.shadowMap.enabled = true;
    rendererRef.current.shadowMap.type = THREE.PCFSoftShadowMap; // 更好的阴影质量

    containerRef.current.appendChild(rendererRef.current.domElement);

    // 事件监听
    const handleResize = () => {
      if (!rendererRef.current || !cameraRef.current) return;
      const newHeight = window.innerHeight;
      const newWidth = window.innerWidth;
      rendererRef.current.setSize(newWidth, newHeight);
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
    };

    const handleMouseDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.game-menu-button') || target.closest('ion-popover') || target.closest('ion-alert')) {
        return;
      }
      
      if (gameStateRef.current.status === 'waitingToStart') {
        startGame();
      } else if (gameStateRef.current.status === 'play') {
        if (heroRef.current) {
          heroRef.current.jump();
        }
      } else if (gameStateRef.current.status === 'readyToReplay') {
        replay();
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('touchend', handleMouseDown, { passive: true });

    clockRef.current = new THREE.Clock();
  };

  // 创建灯光
  const createLights = () => {
    if (!sceneRef.current) return;
    
    globalLightRef.current = new THREE.AmbientLight(0xffffff, 0.9);
    shadowLightRef.current = new THREE.DirectionalLight(0xffffff, 1);

    shadowLightRef.current.position.set(-30, 40, 20);
    shadowLightRef.current.castShadow = true;
    shadowLightRef.current.shadow.camera.left = -400;
    shadowLightRef.current.shadow.camera.right = 400;
    shadowLightRef.current.shadow.camera.top = 400;
    shadowLightRef.current.shadow.camera.bottom = -400;
    shadowLightRef.current.shadow.camera.near = 1;
    shadowLightRef.current.shadow.camera.far = 2000;
    shadowLightRef.current.shadow.mapSize.width = shadowLightRef.current.shadow.mapSize.height = 2048;

    sceneRef.current.add(globalLightRef.current);
    sceneRef.current.add(shadowLightRef.current);
  };

  // 创建地面
  const createFloor = () => {
    if (!sceneRef.current) return;
    
    const floorShadow = new THREE.Mesh(
      new THREE.SphereGeometry(floorRadius, 50, 50),
      new THREE.MeshPhongMaterial({
        color: 0x7abf8e,
        specular: 0x000000,
        shininess: 1,
        transparent: true,
        opacity: 0.5
      })
    );
    floorShadow.receiveShadow = true;

    const floorGrass = new THREE.Mesh(
      new THREE.SphereGeometry(floorRadius - 0.5, 50, 50),
      new THREE.MeshBasicMaterial({ color: 0x7abf8e })
    );

    floorRef.current = new THREE.Group();
    floorRef.current.position.y = -floorRadius;
    floorRef.current.add(floorShadow);
    floorRef.current.add(floorGrass);
    sceneRef.current.add(floorRef.current);
  };

  // Hero类定义
  class Hero {
    status: string;
    runningCycle: number;
    mesh: THREE.Group;
    body: THREE.Group;
    torso!: THREE.Mesh;
    pants!: THREE.Mesh;
    tail!: THREE.Mesh;
    head!: THREE.Mesh;
    cheekR!: THREE.Mesh;
    cheekL!: THREE.Mesh;
    nose!: THREE.Mesh;
    mouth!: THREE.Mesh;
    pawFR!: THREE.Mesh;
    pawFL!: THREE.Mesh;
    pawBL!: THREE.Mesh;
    pawBR!: THREE.Mesh;
    earL!: THREE.Mesh;
    earR!: THREE.Mesh;
    eyeL!: THREE.Mesh;
    eyeR!: THREE.Mesh;
    iris!: THREE.Mesh;

    constructor() {
      this.status = 'running';
      this.runningCycle = 0;
      this.mesh = new THREE.Group();
      this.body = new THREE.Group();
      this.mesh.add(this.body);

      // 创建身体部位
      this.createBody();
      this.createHead();
      this.createPaws();
      this.createEars();
      this.createEyes();

      this.body.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
    }

    createBody() {
      const torsoGeom = new THREE.BoxGeometry(7, 7, 10);
      this.torso = new THREE.Mesh(torsoGeom, brownMat);
      this.torso.position.set(0, 7, 0);
      this.torso.castShadow = true;
      this.body.add(this.torso);

      const pantsGeom = new THREE.BoxGeometry(9, 9, 5);
      this.pants = new THREE.Mesh(pantsGeom, whiteMat);
      this.pants.position.set(0, 0, -3);
      this.pants.castShadow = true;
      this.torso.add(this.pants);

      const tailGeom = new THREE.BoxGeometry(3, 3, 3);
      tailGeom.translate(0, 0, -2);
      this.tail = new THREE.Mesh(tailGeom, lightBrownMat);
      this.tail.position.set(0, 5, -4);
      this.tail.castShadow = true;
      this.torso.add(this.tail);

      this.torso.rotation.x = -Math.PI / 8;
    }

    createHead() {
      const headGeom = new THREE.BoxGeometry(10, 10, 13);
      headGeom.translate(0, 0, 7.5);
      this.head = new THREE.Mesh(headGeom, brownMat);
      this.head.position.set(0, 11, 2);
      this.head.castShadow = true;
      this.body.add(this.head);

      const cheekGeom = new THREE.BoxGeometry(1, 4, 4);
      this.cheekR = new THREE.Mesh(cheekGeom, pinkMat);
      this.cheekR.position.set(-5, -2.5, 7);
      this.cheekR.castShadow = true;
      this.head.add(this.cheekR);

      this.cheekL = this.cheekR.clone();
      this.cheekL.position.x = -this.cheekR.position.x;
      this.head.add(this.cheekL);

      const noseGeom = new THREE.BoxGeometry(6, 6, 3);
      this.nose = new THREE.Mesh(noseGeom, lightBrownMat);
      this.nose.position.set(0, 2.6, 13.5);
      this.nose.castShadow = true;
      this.head.add(this.nose);

      const mouthGeom = new THREE.BoxGeometry(4, 2, 4);
      mouthGeom.translate(0, 0, 3);
      mouthGeom.rotateX(Math.PI / 12);
      this.mouth = new THREE.Mesh(mouthGeom, brownMat);
      this.mouth.position.set(0, -4, 8);
      this.mouth.castShadow = true;
      this.head.add(this.mouth);
    }

    createPaws() {
      const pawFGeom = new THREE.BoxGeometry(3, 3, 3);
      this.pawFR = new THREE.Mesh(pawFGeom, lightBrownMat);
      this.pawFR.position.set(-2, 1.5, 6);
      this.pawFR.castShadow = true;
      this.body.add(this.pawFR);

      this.pawFL = this.pawFR.clone();
      this.pawFL.position.x = -this.pawFR.position.x;
      this.pawFL.castShadow = true;
      this.body.add(this.pawFL);

      const pawBGeom = new THREE.BoxGeometry(3, 3, 6);
      this.pawBL = new THREE.Mesh(pawBGeom, lightBrownMat);
      this.pawBL.position.set(5, 1.5, 0);
      this.pawBL.castShadow = true;
      this.body.add(this.pawBL);

      this.pawBR = this.pawBL.clone();
      this.pawBR.position.x = -this.pawBL.position.x;
      this.pawBR.castShadow = true;
      this.body.add(this.pawBR);
    }

    createEars() {
      const earGeom = new THREE.BoxGeometry(7, 18, 2);
      // 修改顶点以创建耳朵形状
      const positions = earGeom.attributes.position;
      positions.setXYZ(6, positions.getX(6) + 2, positions.getY(6), positions.getZ(6) + 0.5);
      positions.setXYZ(7, positions.getX(7) + 2, positions.getY(7), positions.getZ(7) - 0.5);
      positions.setXYZ(2, positions.getX(2) - 2, positions.getY(2), positions.getZ(2) - 0.5);
      positions.setXYZ(3, positions.getX(3) - 2, positions.getY(3), positions.getZ(3) + 0.5);
      earGeom.translate(0, 9, 0);

      this.earL = new THREE.Mesh(earGeom, brownMat);
      this.earL.position.set(2, 5, 2.5);
      this.earL.rotation.z = -Math.PI / 12;
      this.earL.castShadow = true;
      this.head.add(this.earL);

      this.earR = this.earL.clone();
      this.earR.position.x = -this.earL.position.x;
      this.earR.rotation.z = -this.earL.rotation.z;
      this.earR.castShadow = true;
      this.head.add(this.earR);
    }

    createEyes() {
      const eyeGeom = new THREE.BoxGeometry(2, 4, 4);
      this.eyeL = new THREE.Mesh(eyeGeom, whiteMat);
      this.eyeL.position.set(5, 2.9, 5.5);
      this.eyeL.castShadow = true;
      this.head.add(this.eyeL);

      const irisGeom = new THREE.BoxGeometry(0.6, 2, 2);
      this.iris = new THREE.Mesh(irisGeom, blackMat);
      this.iris.position.set(1.2, 1, 1);
      this.eyeL.add(this.iris);

      this.eyeR = this.eyeL.clone();
      (this.eyeR.children[0] as THREE.Mesh).position.x = -this.iris.position.x;
      this.eyeR.position.x = -this.eyeL.position.x;
      this.head.add(this.eyeR);
    }

    run() {
      this.status = 'running';
      const s = Math.min(speedRef.current, maxSpeed);
      this.runningCycle += deltaRef.current * s * 0.7;
      this.runningCycle = this.runningCycle % (Math.PI * 2);
      const t = this.runningCycle;
      const amp = 4;
      const disp = 0.2;

      // 身体动画
      this.body.position.y = 6 + Math.sin(t - Math.PI / 2) * amp;
      this.body.rotation.x = 0.2 + Math.sin(t - Math.PI / 2) * amp * 0.1;

      this.torso.rotation.x = Math.sin(t - Math.PI / 2) * amp * 0.1;
      this.torso.position.y = 7 + Math.sin(t - Math.PI / 2) * amp * 0.5;

      // 嘴巴动画
      this.mouth.rotation.x = Math.PI / 16 + Math.cos(t) * amp * 0.05;

      // 头部动画
      this.head.position.z = 2 + Math.sin(t - Math.PI / 2) * amp * 0.5;
      this.head.position.y = 8 + Math.cos(t - Math.PI / 2) * amp * 0.7;
      this.head.rotation.x = -0.2 + Math.sin(t + Math.PI) * amp * 0.1;

      // 耳朵动画
      this.earL.rotation.x = Math.cos(-Math.PI / 2 + t) * (amp * 0.2);
      this.earR.rotation.x = Math.cos(-Math.PI / 2 + 0.2 + t) * (amp * 0.3);

      // 眼睛动画
      this.eyeR.scale.y = this.eyeL.scale.y = 0.7 + Math.abs(Math.cos(-Math.PI / 4 + t * 0.5)) * 0.6;

      // 尾巴动画
      this.tail.rotation.x = Math.cos(Math.PI / 2 + t) * amp * 0.3;

      // 爪子动画
      this.pawFR.position.y = 1.5 + Math.sin(t) * amp;
      this.pawFR.rotation.x = Math.cos(t) * Math.PI / 4;
      this.pawFR.position.z = 6 - Math.cos(t) * amp * 2;

      this.pawFL.position.y = 1.5 + Math.sin(disp + t) * amp;
      this.pawFL.rotation.x = Math.cos(t) * Math.PI / 4;
      this.pawFL.position.z = 6 - Math.cos(disp + t) * amp * 2;

      this.pawBR.position.y = 1.5 + Math.sin(Math.PI + t) * amp;
      this.pawBR.rotation.x = Math.cos(t + Math.PI * 1.5) * Math.PI / 3;
      this.pawBR.position.z = -Math.cos(Math.PI + t) * amp;

      this.pawBL.position.y = 1.5 + Math.sin(Math.PI + t) * amp;
      this.pawBL.rotation.x = Math.cos(t + Math.PI * 1.5) * Math.PI / 3;
      this.pawBL.position.z = -Math.cos(Math.PI + t) * amp;
    }

    jump() {
      if (this.status === 'jumping') return;
      this.status = 'jumping';
      const totalSpeed = 10 / speedRef.current;
      const jumpHeight = 45;

      TweenMax.to(this.earL.rotation, totalSpeed, { x: '+=.3', ease: Back.easeOut });
      TweenMax.to(this.earR.rotation, totalSpeed, { x: '-=.3', ease: Back.easeOut });

      TweenMax.to(this.pawFL.rotation, totalSpeed, { x: '+=.7', ease: Back.easeOut });
      TweenMax.to(this.pawFR.rotation, totalSpeed, { x: '-=.7', ease: Back.easeOut });
      TweenMax.to(this.pawBL.rotation, totalSpeed, { x: '+=.7', ease: Back.easeOut });
      TweenMax.to(this.pawBR.rotation, totalSpeed, { x: '-=.7', ease: Back.easeOut });

      TweenMax.to(this.tail.rotation, totalSpeed, { x: '+=1', ease: Back.easeOut });
      TweenMax.to(this.mouth.rotation, totalSpeed, { x: 0.5, ease: Back.easeOut });

      TweenMax.to(this.mesh.position, totalSpeed / 2, { y: jumpHeight, ease: Power2.easeOut });
      TweenMax.to(this.mesh.position, totalSpeed / 2, {
        y: 0,
        ease: Power4.easeIn,
        delay: totalSpeed / 2,
        onComplete: () => {
          this.status = 'running';
        }
      });
    }

    hang() {
      const sp = 1;
      const ease = Power4.easeOut;

      TweenMax.killTweensOf(this.eyeL.scale);
      TweenMax.killTweensOf(this.eyeR.scale);

      this.body.rotation.x = 0;
      this.torso.rotation.x = 0;
      this.body.position.y = 0;
      this.torso.position.y = 7;

      TweenMax.to(this.mesh.rotation, sp, { y: 0, ease });
      TweenMax.to(this.mesh.position, sp, { y: -7, z: 6, ease });
      TweenMax.to(this.head.rotation, sp, {
        x: Math.PI / 6,
        ease,
        onComplete: () => this.nod()
      });

      TweenMax.to(this.earL.rotation, sp, { x: Math.PI / 3, ease });
      TweenMax.to(this.earR.rotation, sp, { x: Math.PI / 3, ease });

      TweenMax.to(this.pawFL.position, sp, { y: -1, z: 3, ease });
      TweenMax.to(this.pawFR.position, sp, { y: -1, z: 3, ease });
      TweenMax.to(this.pawBL.position, sp, { y: -2, z: -3, ease });
      TweenMax.to(this.pawBR.position, sp, { y: -2, z: -3, ease });

      TweenMax.to(this.eyeL.scale, sp, { y: 1, ease });
      TweenMax.to(this.eyeR.scale, sp, { y: 1, ease });
    }

    nod() {
      const sp = 0.5 + Math.random();

      // 头部点头
      const tHeadRotY = -Math.PI / 6 + Math.random() * Math.PI / 3;
      TweenMax.to(this.head.rotation, sp, {
        y: tHeadRotY,
        ease: Power4.easeInOut,
        onComplete: () => {
          if (heroRef.current && heroRef.current.status !== 'running') {
            this.nod();
          }
        }
      });

      // 耳朵摆动
      const tEarLRotX = Math.PI / 4 + Math.random() * Math.PI / 6;
      const tEarRRotX = Math.PI / 4 + Math.random() * Math.PI / 6;

      TweenMax.to(this.earL.rotation, sp, { x: tEarLRotX, ease: Power4.easeInOut });
      TweenMax.to(this.earR.rotation, sp, { x: tEarRRotX, ease: Power4.easeInOut });

      // 爪子动画
      const tPawBLRot = Math.random() * Math.PI / 2;
      const tPawBLY = -4 + Math.random() * 8;

      TweenMax.to(this.pawBL.rotation, sp / 2, { x: tPawBLRot, ease: Power1.easeInOut, yoyo: true, repeat: 2 });
      TweenMax.to(this.pawBL.position, sp / 2, { y: tPawBLY, ease: Power1.easeInOut, yoyo: true, repeat: 2 });

      const tPawBRRot = Math.random() * Math.PI / 2;
      const tPawBRY = -4 + Math.random() * 8;
      TweenMax.to(this.pawBR.rotation, sp / 2, { x: tPawBRRot, ease: Power1.easeInOut, yoyo: true, repeat: 2 });
      TweenMax.to(this.pawBR.position, sp / 2, { y: tPawBRY, ease: Power1.easeInOut, yoyo: true, repeat: 2 });

      const tPawFLRot = Math.random() * Math.PI / 2;
      const tPawFLY = -4 + Math.random() * 8;

      TweenMax.to(this.pawFL.rotation, sp / 2, { x: tPawFLRot, ease: Power1.easeInOut, yoyo: true, repeat: 2 });
      TweenMax.to(this.pawFL.position, sp / 2, { y: tPawFLY, ease: Power1.easeInOut, yoyo: true, repeat: 2 });

      const tPawFRRot = Math.random() * Math.PI / 2;
      const tPawFRY = -4 + Math.random() * 8;

      TweenMax.to(this.pawFR.rotation, sp / 2, { x: tPawFRRot, ease: Power1.easeInOut, yoyo: true, repeat: 2 });
      TweenMax.to(this.pawFR.position, sp / 2, { y: tPawFRY, ease: Power1.easeInOut, yoyo: true, repeat: 2 });

      // 嘴巴动画
      const tMouthRot = Math.random() * Math.PI / 8;
      TweenMax.to(this.mouth.rotation, sp, { x: tMouthRot, ease: Power1.easeInOut });

      // 虹膜动画
      const tIrisY = -1 + Math.random() * 2;
      const tIrisZ = -1 + Math.random() * 2;
      const iris1 = this.iris;
      const iris2 = (this.eyeR.children[0] as THREE.Mesh);
      TweenMax.to([iris1.position, iris2.position], sp, { y: tIrisY, z: tIrisZ, ease: Power1.easeInOut });

      // 眨眼
      if (Math.random() > 0.2) {
        TweenMax.to([this.eyeR.scale, this.eyeL.scale], sp / 8, { y: 0, ease: Power1.easeInOut, yoyo: true, repeat: 1 });
      }
    }
  }

  const createHero = () => {
    if (!sceneRef.current) return;
    heroRef.current = new Hero();
    heroRef.current.mesh.rotation.y = Math.PI / 2;
    sceneRef.current.add(heroRef.current.mesh);
    heroRef.current.nod();
  };

  // Monster类 - 完整实现
  class Monster {
    mesh: THREE.Group;
    body: THREE.Group;
    torso: THREE.Mesh;
    head: THREE.Mesh;
    mouth: THREE.Mesh;
    tongue: THREE.Mesh;
    nose: THREE.Mesh;
    eyeL: THREE.Mesh;
    eyeR: THREE.Mesh;
    iris: THREE.Mesh;
    earL: THREE.Mesh;
    earR: THREE.Mesh;
    tail: THREE.Mesh;
    pawFL: THREE.Mesh;
    pawFR: THREE.Mesh;
    pawBL: THREE.Mesh;
    pawBR: THREE.Mesh;
    heroHolder: THREE.Group;
    runningCycle: number;

    constructor() {
      this.runningCycle = 0;
      this.mesh = new THREE.Group();
      this.body = new THREE.Group();

      // 身体
      const torsoGeom = new THREE.BoxGeometry(15, 15, 20);
      this.torso = new THREE.Mesh(torsoGeom, blackMat);

      // 头部
      const headGeom = new THREE.BoxGeometry(20, 20, 40);
      headGeom.translate(0, 0, 20);
      this.head = new THREE.Mesh(headGeom, blackMat);
      this.head.position.set(0, 2, 12);

      // 嘴巴
      const mouthGeom = new THREE.BoxGeometry(10, 4, 20);
      mouthGeom.translate(0, -2, 10);
      this.mouth = new THREE.Mesh(mouthGeom, blackMat);
      this.mouth.position.set(0, -8, 4);
      this.mouth.rotation.x = 0.4;

      // 英雄容器（当被抓住时）
      this.heroHolder = new THREE.Group();
      this.heroHolder.position.z = 20;
      this.mouth.add(this.heroHolder);

      // 牙齿
      const toothGeom = new THREE.BoxGeometry(2, 2, 1);
      const positions = toothGeom.attributes.position;
      positions.setXYZ(1, positions.getX(1) - 1, positions.getY(1), positions.getZ(1));
      positions.setXYZ(4, positions.getX(4) + 1, positions.getY(4), positions.getZ(4));
      positions.setXYZ(5, positions.getX(5) + 1, positions.getY(5), positions.getZ(5));
      positions.setXYZ(0, positions.getX(0) - 1, positions.getY(0), positions.getZ(0));

      for (let i = 0; i < 3; i++) {
        const toothf = new THREE.Mesh(toothGeom, whiteMat);
        toothf.position.set(-2.8 + i * 2.5, 1, 19);

        const toothl = new THREE.Mesh(toothGeom, whiteMat);
        toothl.rotation.y = Math.PI / 2;
        toothl.position.set(4, 1, 12 + i * 2.5);

        const toothr = toothl.clone();
        toothr.position.x = -4;

        this.mouth.add(toothf);
        this.mouth.add(toothl);
        this.mouth.add(toothr);
      }

      // 舌头
      const tongueGeometry = new THREE.BoxGeometry(6, 1, 14);
      tongueGeometry.translate(0, 0, 7);
      this.tongue = new THREE.Mesh(tongueGeometry, pinkMat);
      this.tongue.position.set(0, 0, 2);
      this.tongue.rotation.x = -0.2;
      this.mouth.add(this.tongue);

      // 鼻子
      const noseGeom = new THREE.BoxGeometry(4, 4, 4);
      this.nose = new THREE.Mesh(noseGeom, pinkMat);
      this.nose.position.set(0, 9, 39.5);
      this.head.add(this.nose);

      this.head.add(this.mouth);

      // 眼睛
      const eyeGeom = new THREE.BoxGeometry(2, 3, 3);
      this.eyeL = new THREE.Mesh(eyeGeom, whiteMat);
      this.eyeL.position.set(10, 5, 5);
      this.eyeL.castShadow = true;
      this.head.add(this.eyeL);

      const irisGeom = new THREE.BoxGeometry(0.6, 1, 1);
      this.iris = new THREE.Mesh(irisGeom, blackMat);
      this.iris.position.set(1.2, -1, 1);
      this.eyeL.add(this.iris);

      this.eyeR = this.eyeL.clone();
      (this.eyeR.children[0] as THREE.Mesh).position.x = -this.iris.position.x;
      this.eyeR.position.x = -this.eyeL.position.x;
      this.head.add(this.eyeR);

      // 耳朵
      const earGeom = new THREE.BoxGeometry(8, 6, 2);
      const earPositions = earGeom.attributes.position;
      earPositions.setXYZ(1, earPositions.getX(1) - 4, earPositions.getY(1), earPositions.getZ(1));
      earPositions.setXYZ(4, earPositions.getX(4) + 4, earPositions.getY(4), earPositions.getZ(4));
      earPositions.setXYZ(5, earPositions.getX(5) + 4, earPositions.getY(5), earPositions.getZ(5) - 2);
      earPositions.setXYZ(0, earPositions.getX(0) - 4, earPositions.getY(0), earPositions.getZ(0) - 2);
      earGeom.translate(0, 3, 0);

      this.earL = new THREE.Mesh(earGeom, blackMat);
      this.earL.position.set(6, 10, 1);
      this.earL.castShadow = true;
      this.head.add(this.earL);

      this.earR = this.earL.clone();
      this.earR.position.x = -this.earL.position.x;
      this.head.add(this.earR);

      // 尾巴
      const tailGeom = new THREE.CylinderGeometry(5, 2, 20, 4, 1);
      tailGeom.translate(0, 10, 0);
      tailGeom.rotateX(-Math.PI / 2);
      tailGeom.rotateZ(Math.PI / 4);
      this.tail = new THREE.Mesh(tailGeom, blackMat);
      this.tail.position.set(0, 4, -10);
      this.torso.add(this.tail);

      // 爪子
      const pawGeom = new THREE.CylinderGeometry(1.5, 0, 10);
      pawGeom.translate(0, -5, 0);

      this.pawFL = new THREE.Mesh(pawGeom, blackMat);
      this.pawFL.position.set(5.5, -7.5, 8.5);
      this.torso.add(this.pawFL);

      this.pawFR = this.pawFL.clone();
      this.pawFR.position.x = -this.pawFL.position.x;
      this.torso.add(this.pawFR);

      this.pawBR = this.pawFR.clone();
      this.pawBR.position.z = -this.pawFL.position.z;
      this.torso.add(this.pawBR);

      this.pawBL = this.pawBR.clone();
      this.pawBL.position.x = this.pawFL.position.x;
      this.torso.add(this.pawBL);

      // 组装
      this.mesh.add(this.body);
      this.torso.add(this.head);
      this.body.add(this.torso);

      // 设置阴影
      this.torso.castShadow = true;
      this.head.castShadow = true;
      this.pawFL.castShadow = true;
      this.pawFR.castShadow = true;
      this.pawBL.castShadow = true;
      this.pawBR.castShadow = true;

      this.body.rotation.y = Math.PI / 2;
    }

    run() {
      const s = Math.min(speedRef.current, maxSpeed);
      this.runningCycle += deltaRef.current * s * 0.7;
      this.runningCycle = this.runningCycle % (Math.PI * 2);
      const t = this.runningCycle;

      // 爪子动画
      this.pawFR.rotation.x = Math.sin(t) * Math.PI / 4;
      this.pawFR.position.y = -5.5 - Math.sin(t);
      this.pawFR.position.z = 7.5 + Math.cos(t);

      this.pawFL.rotation.x = Math.sin(t + 0.4) * Math.PI / 4;
      this.pawFL.position.y = -5.5 - Math.sin(t + 0.4);
      this.pawFL.position.z = 7.5 + Math.cos(t + 0.4);

      this.pawBL.rotation.x = Math.sin(t + 2) * Math.PI / 4;
      this.pawBL.position.y = -5.5 - Math.sin(t + 3.8);
      this.pawBL.position.z = -7.5 + Math.cos(t + 3.8);

      this.pawBR.rotation.x = Math.sin(t + 2.4) * Math.PI / 4;
      this.pawBR.position.y = -5.5 - Math.sin(t + 3.4);
      this.pawBR.position.z = -7.5 + Math.cos(t + 3.4);

      // 身体动画
      this.torso.rotation.x = Math.sin(t) * Math.PI / 8;
      this.torso.position.y = 3 - Math.sin(t + Math.PI / 2) * 3;

      // 头部动画
      this.head.rotation.x = -0.1 + Math.sin(-t - 1) * 0.4;
      this.mouth.rotation.x = 0.2 + Math.sin(t + Math.PI + 0.3) * 0.4;

      // 尾巴动画
      this.tail.rotation.x = 0.2 + Math.sin(t - Math.PI / 2);

      // 眼睛动画
      this.eyeR.scale.y = 0.5 + Math.sin(t + Math.PI) * 0.5;
    }

    sit() {
      const sp = 1.2;
      const ease = Power4.easeOut;

      TweenMax.to(this.torso.rotation, sp, { x: -1.3, ease });
      TweenMax.to(this.torso.position, sp, {
        y: -5,
        ease,
        onComplete: () => {
          this.nod();
          setGameState(prev => ({ ...prev, status: 'readyToReplay' }));
        }
      });

      TweenMax.to(this.head.rotation, sp, { x: Math.PI / 3, y: -Math.PI / 3, ease });
      TweenMax.to(this.tail.rotation, sp, { x: 2, y: Math.PI / 4, ease });
      TweenMax.to(this.pawBL.rotation, sp, { x: -0.1, ease });
      TweenMax.to(this.pawBR.rotation, sp, { x: -0.1, ease });
      TweenMax.to(this.pawFL.rotation, sp, { x: 1, ease });
      TweenMax.to(this.pawFR.rotation, sp, { x: 1, ease });
      TweenMax.to(this.mouth.rotation, sp, { x: 0.3, ease });
      TweenMax.to(this.eyeL.scale, sp, { y: 1, ease });
      TweenMax.to(this.eyeR.scale, sp, { y: 1, ease });
    }

    nod() {
      const sp = 1 + Math.random() * 2;

      // 头部点头
      const tHeadRotY = -Math.PI / 3 + Math.random() * 0.5;
      const tHeadRotX = Math.PI / 3 - 0.2 + Math.random() * 0.4;
      TweenMax.to(this.head.rotation, sp, {
        x: tHeadRotX,
        y: tHeadRotY,
        ease: Power4.easeInOut,
        onComplete: () => {
          // 检查游戏状态，避免无限递归
          if (gameStateRef.current && (gameStateRef.current.status === 'gameOver' || gameStateRef.current.status === 'readyToReplay')) {
            this.nod();
          }
        }
      });

      // 尾巴摆动
      const tTailRotY = -Math.PI / 4;
      TweenMax.to(this.tail.rotation, sp / 8, { y: tTailRotY, ease: Power1.easeInOut, yoyo: true, repeat: 8 });

      // 眨眼
      TweenMax.to([this.eyeR.scale, this.eyeL.scale], sp / 20, { y: 0, ease: Power1.easeInOut, yoyo: true, repeat: 1 });
    }
  }

  class Carrot {
    mesh: THREE.Group;
    angle: number;

    constructor() {
      this.angle = 0;
      this.mesh = new THREE.Group();

      const bodyGeom = new THREE.CylinderGeometry(5, 3, 10, 4, 1);
      const body = new THREE.Mesh(bodyGeom, pinkMat);

      const leafGeom = new THREE.BoxGeometry(5, 10, 1);
      leafGeom.translate(0, 5, 0);
      const leaf1 = new THREE.Mesh(leafGeom, greenMat);
      leaf1.position.y = 7;
      leaf1.rotation.z = 0.3;
      leaf1.rotation.x = 0.2;

      const leaf2 = leaf1.clone();
      leaf2.scale.set(1, 1.3, 1);
      leaf2.rotation.z = -0.3;
      leaf2.rotation.x = -0.2;

      this.mesh.add(body);
      this.mesh.add(leaf1);
      this.mesh.add(leaf2);

      this.mesh.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
    }
  }

  class Hedgehog {
    mesh: THREE.Group;
    angle: number;
    status: string;

    constructor() {
      this.angle = 0;
      this.status = 'ready';
      this.mesh = new THREE.Group();

      const bodyGeom = new THREE.BoxGeometry(6, 6, 6);
      const body = new THREE.Mesh(bodyGeom, blackMat);

      const headGeom = new THREE.BoxGeometry(5, 5, 7);
      const head = new THREE.Mesh(headGeom, lightBrownMat);
      head.position.set(0, -0.5, 6);

      body.add(head);
      this.mesh.add(body);

      this.mesh.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
    }

    nod() {
      // 简化的点头动画
    }
  }

  class BonusParticles {
    mesh: THREE.Group;
    parts: THREE.Mesh[];

    constructor() {
      this.mesh = new THREE.Group();
      const bigParticleGeom = new THREE.BoxGeometry(10, 10, 10);
      const smallParticleGeom = new THREE.BoxGeometry(5, 5, 5);
      this.parts = [];

      for (let i = 0; i < 10; i++) {
        const partPink = new THREE.Mesh(bigParticleGeom, pinkMat);
        const partGreen = new THREE.Mesh(smallParticleGeom, greenMat);
        partGreen.scale.set(0.5, 0.5, 0.5);
        this.parts.push(partPink);
        this.parts.push(partGreen);
        this.mesh.add(partPink);
        this.mesh.add(partGreen);
      }
    }

    explode() {
      const explosionSpeed = 0.5;
      for (let i = 0; i < this.parts.length; i++) {
        const tx = -50 + Math.random() * 100;
        const ty = -50 + Math.random() * 100;
        const tz = -50 + Math.random() * 100;
        const p = this.parts[i];
        p.position.set(0, 0, 0);
        p.scale.set(1, 1, 1);
        p.visible = true;
        const s = explosionSpeed + Math.random() * 0.5;
        TweenMax.to(p.position, s, { x: tx, y: ty, z: tz, ease: Power4.easeOut });
        TweenMax.to(p.scale, s, {
          x: 0.01, y: 0.01, z: 0.01,
          ease: Power4.easeOut,
          onComplete: () => { p.visible = false; }
        });
      }
    }
  }

  class Tree {
    mesh: THREE.Object3D;

    constructor() {
      this.mesh = new THREE.Object3D();
      const truncHeight = 50 + Math.random() * 150;
      const topRadius = 1 + Math.random() * 5;
      const bottomRadius = 5 + Math.random() * 5;
      const geom = new THREE.CylinderGeometry(topRadius, bottomRadius, truncHeight, 3, 3);
      geom.translate(0, truncHeight / 2, 0);

      const trunc = new THREE.Mesh(geom, blackMat);
      trunc.castShadow = true;
      this.mesh.add(trunc);
    }
  }

  const createMonster = () => {
    if (!sceneRef.current) return;
    monsterRef.current = new Monster();
    monsterRef.current.mesh.position.z = 20;
    sceneRef.current.add(monsterRef.current.mesh);
  };

  const createFirs = () => {
    if (!floorRef.current) return;
    const nTrees = 100;
    for (let i = 0; i < nTrees; i++) {
      const phi = i * (Math.PI * 2) / nTrees;
      let theta = Math.PI / 2;
      theta += (Math.random() > 0.05) ? 0.25 + Math.random() * 0.3 : -0.35 - Math.random() * 0.1;

      const fir = new Tree();
      fir.mesh.position.x = Math.sin(theta) * Math.cos(phi) * floorRadius;
      fir.mesh.position.y = Math.sin(theta) * Math.sin(phi) * (floorRadius - 10);
      fir.mesh.position.z = Math.cos(theta) * floorRadius;

      const vec = fir.mesh.position.clone();
      const axis = new THREE.Vector3(0, 1, 0);
      fir.mesh.quaternion.setFromUnitVectors(axis, vec.clone().normalize());
      floorRef.current.add(fir.mesh);
    }
  };

  const createCarrot = () => {
    if (!sceneRef.current) return;
    carrotRef.current = new Carrot();
    carrotRef.current.angle = 1.5; // 初始角度
    sceneRef.current.add(carrotRef.current.mesh);
  };

  const createBonusParticles = () => {
    if (!sceneRef.current) return;
    bonusParticlesRef.current = new BonusParticles();
    bonusParticlesRef.current.mesh.visible = false;
    sceneRef.current.add(bonusParticlesRef.current.mesh);
  };

  const createObstacle = () => {
    if (!sceneRef.current) return;
    obstacleRef.current = new Hedgehog();
    obstacleRef.current.angle = 0.8; // 初始角度
    obstacleRef.current.mesh.scale.set(1.1, 1.1, 1.1);
    obstacleRef.current.mesh.position.y = floorRadius + 4;
    sceneRef.current.add(obstacleRef.current.mesh);
  };

  const startGame = () => {
    setGameState(prev => ({ ...prev, status: 'play' }));

    if (heroRef.current) {
      heroRef.current.status = 'running';
    }

    // 播放音频 - 移除音频因为路径可能有问题
    // 如果需要音频，应该将音频文件放在public目录下
    /*
    if (gameStateRef.current.soundEnabled) {
      try {
        gameAudioRef.current = new Audio('/audio/game-music.mp3');
        gameAudioRef.current.volume = 0.3;
        gameAudioRef.current.loop = true;
        gameAudioRef.current.play().catch(e => console.log('Audio play failed:', e));
      } catch (error) {
        console.log('Audio initialization failed:', error);
      }
    }
    */

    updateLevel();
    levelIntervalRef.current = setInterval(updateLevel, levelUpdateFreq);
  };

  // 菜单控制函数
  const openMenu = () => {
    if (gameStateRef.current.status === 'play') {
      // 记录游戏之前在运行
      setWasPlayingBeforeMenu(true);
      // 菜单打开时暂停游戏
      setGameState(prev => ({ ...prev, status: 'paused' }));
      if (gameAudioRef.current) {
        gameAudioRef.current.pause();
      }
    } else {
      setWasPlayingBeforeMenu(false);
    }
    setShowPopover(true);
  };

  const closeMenu = () => {
    setShowPopover(false);
    // 只有当游戏之前在运行且用户没有手动暂停时，才恢复游戏
    if (wasPlayingBeforeMenu && gameStateRef.current.status === 'paused') {
      setGameState(prev => ({ ...prev, status: 'play' }));
      if (gameAudioRef.current && gameStateRef.current.soundEnabled) {
        gameAudioRef.current.play().catch(e => console.log('Audio play failed:', e));
      }
    }
    setWasPlayingBeforeMenu(false); // 重置状态
  };

  const pauseGame = () => {
    if (gameStateRef.current.status === 'play') {
      setGameState(prev => ({ ...prev, status: 'paused' }));
      if (gameAudioRef.current) {
        gameAudioRef.current.pause();
      }
      setWasPlayingBeforeMenu(false); // 用户手动暂停，不应该自动恢复
      closeMenu();
      setShowToast(true);
    } else if (gameStateRef.current.status === 'paused') {
      setGameState(prev => ({ ...prev, status: 'play' }));
      if (gameAudioRef.current && gameStateRef.current.soundEnabled) {
        gameAudioRef.current.play().catch(e => console.log('Audio play failed:', e));
      }
      closeMenu();
      setShowToast(true);
    }
  };

  const toggleSound = () => {
    const newSoundEnabled = !gameStateRef.current.soundEnabled;
    setGameState(prev => ({ ...prev, soundEnabled: newSoundEnabled }));

    if (gameAudioRef.current) {
      if (newSoundEnabled && gameStateRef.current.status === 'play') {
        gameAudioRef.current.play().catch(e => console.log('Audio play failed:', e));
      } else {
        gameAudioRef.current.pause();
      }
    }

    closeMenu();
    setShowToast(true);
  };

  const handleRestart = () => {
    if (gameAudioRef.current) {
      gameAudioRef.current.pause();
      gameAudioRef.current = null;
    }
    setShowPopover(false);
    setShowRestartAlert(false);
    resetGame();
    setShowToast(true);
  };

  const handleGoHome = () => {
    if (gameAudioRef.current) {
      gameAudioRef.current.pause();
      gameAudioRef.current = null;
    }
    setShowPopover(false);
    setShowExitAlert(false);
    // 这里应该导航到首页，具体实现取决于路由设置
    window.history.back();
  };

  const resetGame = () => {
    // 清理音频
    if (gameAudioRef.current) {
      gameAudioRef.current.pause();
      gameAudioRef.current = null;
    }

    // 清理定时器
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
    }
    if (comboTimerRef.current) {
      clearTimeout(comboTimerRef.current);
    }
    
    // 停止相机动画
    if (cameraRef.current) {
      TweenMax.killTweensOf(cameraRef.current.position);
    }
    
    // 停止怪物相关动画
    if (monsterRef.current) {
      TweenMax.killTweensOf(monsterRef.current.torso.rotation);
      TweenMax.killTweensOf(monsterRef.current.torso.position);
      TweenMax.killTweensOf(monsterRef.current.head.rotation);
      TweenMax.killTweensOf(monsterRef.current.mouth.rotation);
      TweenMax.killTweensOf(monsterRef.current.tail.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawFL.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawFR.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawBL.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawBR.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawFL.position);
      TweenMax.killTweensOf(monsterRef.current.pawFR.position);
      TweenMax.killTweensOf(monsterRef.current.pawBL.position);
      TweenMax.killTweensOf(monsterRef.current.pawBR.position);
      TweenMax.killTweensOf(monsterRef.current.eyeL.scale);
      TweenMax.killTweensOf(monsterRef.current.eyeR.scale);
    }
    
    // 停止英雄相关动画
    if (heroRef.current) {
      TweenMax.killTweensOf(heroRef.current.mesh.position);
      TweenMax.killTweensOf(heroRef.current.mesh.rotation);
      TweenMax.killTweensOf(heroRef.current.head.rotation);
      TweenMax.killTweensOf(heroRef.current.earL.rotation);
      TweenMax.killTweensOf(heroRef.current.earR.rotation);
      TweenMax.killTweensOf(heroRef.current.pawFL.rotation);
      TweenMax.killTweensOf(heroRef.current.pawFR.rotation);
      TweenMax.killTweensOf(heroRef.current.pawBL.rotation);
      TweenMax.killTweensOf(heroRef.current.pawBR.rotation);
      TweenMax.killTweensOf(heroRef.current.tail.rotation);
      TweenMax.killTweensOf(heroRef.current.mouth.rotation);
      TweenMax.killTweensOf(heroRef.current.eyeL.scale);
      TweenMax.killTweensOf(heroRef.current.eyeR.scale);
    }
    
    // 停止障碍物动画
    if (obstacleRef.current) {
      TweenMax.killTweensOf(obstacleRef.current.mesh.position);
      TweenMax.killTweensOf(obstacleRef.current.mesh.rotation);
    }
    
    // 停止奖励粒子动画
    if (bonusParticlesRef.current && bonusParticlesRef.current.parts) {
      bonusParticlesRef.current.parts.forEach((part: THREE.Mesh) => {
        TweenMax.killTweensOf(part.position);
        TweenMax.killTweensOf(part.scale);
        part.visible = false;
        part.position.set(0, 0, 0);
        part.scale.set(1, 1, 1);
      });
      bonusParticlesRef.current.mesh.visible = false;
    }

    // 重置游戏变量（使用refs）
    monsterPosRef.current = 0.56;
    monsterPosTargetRef.current = 0.65;
    speedRef.current = initSpeed;
    levelRef.current = 1;
    distanceRef.current = 0;
    floorRotationRef.current = 0;

    // 重置英雄
    if (heroRef.current) {
      // 如果英雄被放在monster的嘴里，先移回场景
      if (monsterRef.current && monsterRef.current.heroHolder && heroRef.current.mesh.parent === monsterRef.current.heroHolder && sceneRef.current) {
        sceneRef.current.add(heroRef.current.mesh);
      }
      heroRef.current.mesh.rotation.set(0, Math.PI / 2, 0);
      heroRef.current.mesh.position.set(0, 0, 0);
      heroRef.current.status = 'running';
      heroRef.current.nod();
    }

    // 重置怪物
    if (monsterRef.current) {
      monsterRef.current.runningCycle = 0;
      monsterRef.current.torso.rotation.set(0, 0, 0);
      monsterRef.current.torso.position.set(0, 0, 0);
      monsterRef.current.head.rotation.set(-0.3, 0, 0);
      monsterRef.current.mouth.rotation.set(0.2, 0, 0);
      monsterRef.current.tail.rotation.set(0.2, 0, 0);
      
      // 立即计算并设置正确的初始位置
      const angle = Math.PI * monsterPosRef.current;
      monsterRef.current.mesh.position.y = -floorRadius + Math.sin(angle) * (floorRadius + 12);
      monsterRef.current.mesh.position.x = Math.cos(angle) * (floorRadius + 15);
      monsterRef.current.mesh.position.z = 0;
      monsterRef.current.mesh.rotation.z = -Math.PI / 2 + angle;
      monsterRef.current.mesh.rotation.x = 0;
      monsterRef.current.mesh.rotation.y = 0;
    }

    // 重置胡萝卜位置和状态
    if (carrotRef.current) {
      carrotRef.current.angle = 1.5;
      carrotRef.current.mesh.visible = true;
      carrotRef.current.mesh.rotation.set(0, 0, 0);
      // 立即计算并设置正确的初始位置
      carrotRef.current.mesh.rotation.z = Math.PI / 2 - carrotRef.current.angle;
      carrotRef.current.mesh.position.y = -floorRadius + Math.sin(carrotRef.current.angle) * (floorRadius + 50);
      carrotRef.current.mesh.position.x = Math.cos(carrotRef.current.angle) * (floorRadius + 50);
      carrotRef.current.mesh.position.z = 0;
    }

    // 重置刺猬位置和状态
    if (obstacleRef.current) {
      obstacleRef.current.angle = 0.8;
      obstacleRef.current.status = 'ready';
      obstacleRef.current.mesh.visible = true;
      obstacleRef.current.mesh.scale.set(1.1, 1.1, 1.1);
      // 立即计算并设置正确的初始位置
      obstacleRef.current.mesh.rotation.set(0, 0, obstacleRef.current.angle - Math.PI / 2);
      obstacleRef.current.mesh.position.y = -floorRadius + Math.sin(obstacleRef.current.angle) * (floorRadius + 3);
      obstacleRef.current.mesh.position.x = Math.cos(obstacleRef.current.angle) * (floorRadius + 3);
      obstacleRef.current.mesh.position.z = 0;
    }

    // 重置地面旋转
    if (floorRef.current) {
      floorRef.current.rotation.z = 0;
    }

    // 重置相机位置
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 30, cameraPosGame);
      cameraRef.current.lookAt(new THREE.Vector3(0, 30, 0));
    }

    // 重置渲染器背景
    if (rendererRef.current) {
      rendererRef.current.setClearColor(malusClearColor, 0);
    }

    // 重置 React 状态
    setGameState(prev => ({
      ...prev,
      status: 'waitingToStart',
      distance: 0,
      speed: initSpeed,
      level: 1,
      score: 0,
      combo: 0,
      showMenu: false
    }));

    // 强制渲染一帧以确保视觉重置
    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    }
  };

  const updateLevel = () => {
    if (speedRef.current >= maxSpeed) return;
    levelRef.current++;
    speedRef.current += 1.5; // 降低速度增长率，让游戏更平衡
    setGameState(prev => ({ ...prev, level: levelRef.current, speed: speedRef.current }));
  };

  const replay = () => {
    setGameState(prev => ({ ...prev, status: 'preparingToReplay' }));

    // 停止所有动画
    if (monsterRef.current) {
      TweenMax.killTweensOf(monsterRef.current.pawFL.position);
      TweenMax.killTweensOf(monsterRef.current.pawFR.position);
      TweenMax.killTweensOf(monsterRef.current.pawBL.position);
      TweenMax.killTweensOf(monsterRef.current.pawBR.position);
      TweenMax.killTweensOf(monsterRef.current.pawFL.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawFR.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawBL.rotation);
      TweenMax.killTweensOf(monsterRef.current.pawBR.rotation);
      TweenMax.killTweensOf(monsterRef.current.tail.rotation);
      TweenMax.killTweensOf(monsterRef.current.head.rotation);
      TweenMax.killTweensOf(monsterRef.current.eyeL.scale);
      TweenMax.killTweensOf(monsterRef.current.eyeR.scale);

      // 重置狼的尾巴
      monsterRef.current.tail.rotation.y = 0;
    }

    // 重置相机位置
    if (cameraRef.current) {
      TweenMax.to(cameraRef.current.position, 3, { z: cameraPosGame, x: 0, y: 30, ease: Power4.easeInOut });
    }

    if (monsterRef.current) {
      TweenMax.to(monsterRef.current.torso.rotation, 2, { x: 0, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.torso.position, 2, { y: 0, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.pawFL.rotation, 2, { x: 0, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.pawFR.rotation, 2, { x: 0, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.mouth.rotation, 2, { x: 0.5, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.head.rotation, 2, { y: 0, x: -0.3, ease: Power4.easeInOut });
    }

    if (heroRef.current) {
      TweenMax.to(heroRef.current.mesh.position, 2, { x: 20, ease: Power4.easeInOut });
      TweenMax.to(heroRef.current.head.rotation, 2, { x: 0, y: 0, ease: Power4.easeInOut });
    }

    if (monsterRef.current) {
      TweenMax.to(monsterRef.current.mouth.rotation, 2, { x: 0.2, ease: Power4.easeInOut });
      TweenMax.to(monsterRef.current.mouth.rotation, 1, {
        x: 0.4,
        ease: Power4.easeIn,
        delay: 1,
        onComplete: () => {
          resetGame();
        }
      });
    } else {
      // 如果没有monster，直接重置
      setTimeout(() => {
        resetGame();
      }, 1000);
    }
  };

  // 更新地面旋转
  const updateFloorRotation = () => {
    floorRotationRef.current += deltaRef.current * 0.03 * speedRef.current;
    floorRotationRef.current = floorRotationRef.current % (Math.PI * 2);
    if (floorRef.current) {
      floorRef.current.rotation.z = floorRotationRef.current;
    }
  };

  // 更新胡萝卜位置
  const updateCarrotPosition = () => {
    if (!carrotRef.current) return;
    carrotRef.current.mesh.rotation.y += deltaRef.current * 6;
    carrotRef.current.mesh.rotation.z = Math.PI / 2 - (floorRotationRef.current + carrotRef.current.angle);
    carrotRef.current.mesh.position.y = -floorRadius + Math.sin(floorRotationRef.current + carrotRef.current.angle) * (floorRadius + 50);
    carrotRef.current.mesh.position.x = Math.cos(floorRotationRef.current + carrotRef.current.angle) * (floorRadius + 50);
  };

  // 更新障碍物位置
  const updateObstaclePosition = () => {
    if (!obstacleRef.current || obstacleRef.current.status === 'flying') return;

    if (floorRotationRef.current + obstacleRef.current.angle > 2.5) {
      obstacleRef.current.angle = -floorRotationRef.current + Math.random() * 0.3;
    }

    obstacleRef.current.mesh.rotation.z = floorRotationRef.current + obstacleRef.current.angle - Math.PI / 2;
    obstacleRef.current.mesh.position.y = -floorRadius + Math.sin(floorRotationRef.current + obstacleRef.current.angle) * (floorRadius + 3);
    obstacleRef.current.mesh.position.x = Math.cos(floorRotationRef.current + obstacleRef.current.angle) * (floorRadius + 3);
  };

  // 更新怪物位置
  const updateMonsterPosition = () => {
    if (!monsterRef.current) return;
    monsterRef.current.run();
    monsterPosTargetRef.current -= deltaRef.current * monsterAcceleration;
    monsterPosRef.current += (monsterPosTargetRef.current - monsterPosRef.current) * deltaRef.current;

    if (monsterPosRef.current < 0.56) {
      gameOver();
    }

    const angle = Math.PI * monsterPosRef.current;
    monsterRef.current.mesh.position.y = -floorRadius + Math.sin(angle) * (floorRadius + 12);
    monsterRef.current.mesh.position.x = Math.cos(angle) * (floorRadius + 15);
    monsterRef.current.mesh.rotation.z = -Math.PI / 2 + angle;
  };

  // 检查碰撞
  const checkCollision = () => {
    if (!heroRef.current || !carrotRef.current || !obstacleRef.current) return;

    const db = heroRef.current.mesh.position.clone().sub(carrotRef.current.mesh.position.clone());
    const dm = heroRef.current.mesh.position.clone().sub(obstacleRef.current.mesh.position.clone());

    if (db.length() < collisionBonus) {
      getBonus();
    }

    if (dm.length() < collisionObstacle && obstacleRef.current.status !== 'flying') {
      getMalus();
    }
  };

  // 获得奖励 - 添加得分和连击系统
  const getBonus = () => {
    if (!bonusParticlesRef.current || !carrotRef.current) return;
    
    bonusParticlesRef.current.mesh.position.copy(carrotRef.current.mesh.position);
    bonusParticlesRef.current.mesh.visible = true;
    bonusParticlesRef.current.explode();
    carrotRef.current.angle += Math.PI / 2;
    monsterPosTargetRef.current += 0.03; // 增加奖励效果
    
    // 更新连击和得分
    const newCombo = gameStateRef.current.combo + 1;
    const comboMultiplier = Math.min(Math.floor(newCombo / 3) + 1, 5); // 最高5倍
    const points = 10 * comboMultiplier;
    
    setGameState(prev => ({
      ...prev,
      combo: newCombo,
      score: prev.score + points
    }));
    
    // 重置连击计时器
    if (comboTimerRef.current) {
      clearTimeout(comboTimerRef.current);
    }
    comboTimerRef.current = setTimeout(() => {
      setGameState(prev => ({ ...prev, combo: 0 }));
    }, 3000);
    
    // 相机震动效果
    if (cameraRef.current) {
      const originalY = cameraRef.current.position.y;
      TweenMax.to(cameraRef.current.position, 0.1, {
        y: originalY + 5,
        yoyo: true,
        repeat: 1,
        ease: Power2.easeInOut
      });
    }
  };

  // 获得惩罚 - 重置连击
  const getMalus = () => {
    if (!obstacleRef.current) return;
    obstacleRef.current.status = 'flying';
    const tx = (Math.random() > 0.5) ? -20 - Math.random() * 10 : 20 + Math.random() * 5;
    TweenMax.to(obstacleRef.current.mesh.position, 4, {
      x: tx,
      y: Math.random() * 50,
      z: 350,
      ease: Power4.easeOut
    });
    TweenMax.to(obstacleRef.current.mesh.rotation, 4, {
      x: Math.PI * 3,
      z: Math.PI * 3,
      y: Math.PI * 6,
      ease: Power4.easeOut,
      onComplete: () => {
        if (obstacleRef.current) {
          obstacleRef.current.status = 'ready';
          obstacleRef.current.angle = -floorRotationRef.current - Math.random() * 0.4;
          obstacleRef.current.angle = obstacleRef.current.angle % (Math.PI * 2);
          obstacleRef.current.mesh.rotation.set(0, 0, 0);
          obstacleRef.current.mesh.position.z = 0;
        }
      }
    });

    monsterPosTargetRef.current -= 0.05; // 加大惩罚效果
    
    // 重置连击
    setGameState(prev => ({ ...prev, combo: 0 }));
    if (comboTimerRef.current) {
      clearTimeout(comboTimerRef.current);
    }
    
    // 红色闪烁效果
    const clearAlphaObj = { value: 0.5 };
    TweenMax.to(clearAlphaObj, 0.5, {
      value: 0,
      onUpdate: () => {
        if (rendererRef.current) {
          rendererRef.current.setClearColor(malusClearColor, clearAlphaObj.value);
        }
      }
    });
  };

  // 游戏结束
  const gameOver = () => {
    // 更新最高分
    const finalScore = gameStateRef.current.score;
    const currentHighScore = gameStateRef.current.highScore;
    if (finalScore > currentHighScore) {
      localStorage.setItem('bunnyGameHighScore', finalScore.toString());
      setGameState(prev => ({ ...prev, status: 'gameOver', highScore: finalScore }));
    } else {
      setGameState(prev => ({ ...prev, status: 'gameOver' }));
    }
    
    // 停止音频
    if (gameAudioRef.current) {
      gameAudioRef.current.pause();
    }
    
    if (monsterRef.current) {
      monsterRef.current.sit();
      // 将兔子移动到狼的嘴里
      if (heroRef.current && monsterRef.current.heroHolder) {
        monsterRef.current.heroHolder.add(heroRef.current.mesh);
      }
    }
    if (heroRef.current) heroRef.current.hang();
    
    // 创建一个对象来保存 speed 值
    const speedObj = { value: speedRef.current };
    TweenMax.to(speedObj, 1, { 
      value: 0,
      onUpdate: () => {
        speedRef.current = speedObj.value;
      }
    });
    
    if (cameraRef.current) {
      TweenMax.to(cameraRef.current.position, 3, { z: cameraPosGameOver, y: 60, x: -30 });
    }
    
    if (carrotRef.current) carrotRef.current.mesh.visible = false;
    if (obstacleRef.current) obstacleRef.current.mesh.visible = false;
    
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
    }
  };

  const loop = () => {
    // 检查组件是否已卸载
    if (isUnmountedRef.current) {
      console.log('⚠️ Component unmounted, stopping loop');
      return;
    }
    
    if (gameStateRef.current.status !== 'paused' && gameStateRef.current.status !== 'gameOver' && !showPopover) {
      if (clockRef.current) {
        deltaRef.current = clockRef.current.getDelta();
      }
      updateFloorRotation();

      if (gameStateRef.current.status === 'play') {
        if (heroRef.current && heroRef.current.status === 'running') {
          heroRef.current.run();
        }

        // 更新距离
        distanceRef.current += deltaRef.current * speedRef.current;
        // 只在必要时更新React状态，减少重渲染
        if (Math.floor(distanceRef.current) % 10 === 0) {
          setGameState(prev => ({ ...prev, distance: distanceRef.current }));
        }

        updateMonsterPosition();
        updateCarrotPosition();
        updateObstaclePosition();
        checkCollision();
      }
    }

    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    }
    
    // 只在组件未卸载时继续循环
    if (!isUnmountedRef.current) {
      animationFrameRef.current = requestAnimationFrame(loop);
    }
  };

  return (
    <div className='three-game'>
      <div ref={containerRef} id='world' />

      {/* 游戏开始界面 */}
      <div id='startInstructions' className={gameState.status === 'waitingToStart' ? 'show' : ''}>
        <div className='start-content'>
          <div className='game-title'>🐰 兔子快跑</div>
          <div className='game-subtitle'>收集胡萝卜，躲避刺猬！</div>
          {gameState.highScore > 0 && (
            <div className='high-score-display'>
              最高分: <span>{gameState.highScore}</span>
            </div>
          )}
          <button className='start-btn' onClick={startGame}>
            开始游戏
          </button>
          <div className='instructions-text'>
            <div className='instructions-title'>游戏说明：</div>
            <div>• 点击或触摸屏幕让兔子跳跃</div>
            <div>• 收集胡萝卜可获得分数</div>
            <div>• 躲避刺猬障碍物</div>
            <div>• 连续收集可获得连击奖励</div>
          </div>
        </div>
      </div>

      {/* 游戏结束界面 */}
      <div id='gameoverInstructions' className={gameState.status === 'gameOver' || gameState.status === 'readyToReplay' ? 'show' : ''}>
        <div className='game-over-content'>
          <div className='game-over-title'>游戏结束</div>
          <div className='final-stats'>
            <div className='stat-item'>
              <div className='stat-label'>最终得分</div>
              <div className='stat-value'>{gameState.score}</div>
            </div>
            <div className='stat-item'>
              <div className='stat-label'>移动距离</div>
              <div className='stat-value'>{Math.floor(gameState.distance / 2)}</div>
            </div>
            <div className='stat-item'>
              <div className='stat-label'>最高分</div>
              <div className='stat-value high-score'>{gameState.highScore}</div>
            </div>
          </div>
          {gameState.status === 'readyToReplay' && (
            <button className='restart-btn' onClick={replay}>
              再来一局
            </button>
          )}
          {gameState.status === 'gameOver' && (
            <div className='loading-text'>准备中...</div>
          )}
        </div>
      </div>

      {/* Ionic菜单按钮 */}
      {(gameState.status === 'play' || gameState.status === 'paused') && (
        <IonButton
          id='menu-trigger'
          className='game-menu-button'
          fill='clear'
          shape='round'
          size='default'
          onClick={openMenu}>
          <IonIcon icon={menuOutline} />
        </IonButton>
      )}

      {/* Ionic弹出菜单 */}
      <IonPopover
        className='game-menu-popover'
        isOpen={showPopover}
        onDidDismiss={closeMenu}
        showBackdrop={true}>
        <IonFooter>
          <IonButton
            className='menu-item-btn'
            fill='clear'
            size='small'
            onClick={pauseGame}>
            <IonIcon icon={gameState.status === 'paused' ? playOutline : pauseOutline} slot='start' />
            {gameState.status === 'paused' ? '继续游戏' : '暂停游戏'}
          </IonButton>
        </IonFooter>
        <IonFooter>
          <IonButton
            className='menu-item-btn'
            fill='clear'
            size='small'
            onClick={toggleSound}>
            <IonIcon icon={gameState.soundEnabled ? volumeMuteOutline : volumeHighOutline} slot='start' />
            {gameState.soundEnabled ? '关闭音效' : '开启音效'}
          </IonButton>
        </IonFooter>
        <IonFooter>
          <IonButton
            className='menu-item-btn'
            fill='clear'
            size='small'
            onClick={() => { closeMenu(); setShowRestartAlert(true); }}>
            <IonIcon icon={refreshOutline} slot='start' />
            重新开始
          </IonButton>
        </IonFooter>
        <IonFooter>
          <IonButton
            className='menu-item-btn'
            fill='clear'
            size='small'
            onClick={() => { closeMenu(); setShowExitAlert(true); }}>
            <IonIcon icon={homeOutline} slot='start' />
            返回首页
          </IonButton>
        </IonFooter>
      </IonPopover>

      {/* 重新开始确认弹窗 */}
      <IonAlert
        isOpen={showRestartAlert}
        onDidDismiss={() => setShowRestartAlert(false)}
        header='重新开始'
        message='确定要重新开始游戏吗？当前进度将丢失。'
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '确定',
            handler: handleRestart
          }
        ]}
      />

      {/* 退出游戏确认弹窗 */}
      <IonAlert
        isOpen={showExitAlert}
        onDidDismiss={() => setShowExitAlert(false)}
        header='退出游戏'
        message='确定要返回首页吗？当前进度将丢失。'
        buttons={[
          {
            text: '取消',
            role: 'cancel'
          },
          {
            text: '确定',
            handler: handleGoHome
          }
        ]}
      />
      {/* 游戏状态显示 */}
      {(gameState.status === 'play' || gameState.status === 'paused') && (
        <div className='game-stats'>
          <div className='stat-row'>
            <div className='stat-box'>
              <div className='stat-label'>得分</div>
              <div className='stat-value-game'>{gameState.score}</div>
            </div>
            <div className='stat-box'>
              <div className='stat-label'>距离</div>
              <div className='stat-value-game'>{Math.floor(gameState.distance / 2)}</div>
            </div>
            <div className='stat-box'>
              <div className='stat-label'>等级</div>
              <div className='stat-value-game'>{gameState.level}</div>
            </div>
          </div>
          {gameState.combo > 0 && (
            <div className='combo-display'>
              <span className='combo-text'>连击 x{gameState.combo}</span>
              <span className='combo-multiplier'>
                {Math.min(Math.floor(gameState.combo / 3) + 1, 5)}倍
              </span>
            </div>
          )}
        </div>
      )}

      {/* 游戏提示 */}
      <div id='instructions' style={{ display: gameState.status === 'play' ? 'block' : 'none' }}>
        点击跳跃<span className='lightInstructions'> — 收集胡萝卜 / 躲避刺猬</span>
      </div>
      
      {/* 暂停提示 */}
      {gameState.status === 'paused' && (
        <div className='pause-overlay'>
          <div className='pause-text'>游戏暂停</div>
        </div>
      )}
    </div>
  );
};

export default ThreeGame;
