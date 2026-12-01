
document.addEventListener("DOMContentLoaded", () => {
    const intro = document.getElementById("intro");
    const observatory = document.getElementById("observatory");
    const galaxyScene = document.getElementById("galaxyScene");
    const startButton = document.getElementById("startButton");
    const lookButton = document.getElementById("lookButton");
    const galaxyMessage = document.getElementById("galaxyMessage");
    const canvas = document.getElementById("galaxyCanvas");
    const nextSceneButton = document.getElementById("nextSceneButton");

    let started = false;
    let gameCreated = false;

    function showScene(scene) {
        document.querySelectorAll(".scene").forEach(s => s.classList.remove("active"));
        scene.classList.add("active");
    }

    startButton.addEventListener("click", () => showScene(observatory));

    const telescope = document.querySelector(".telescope");

    observatory.addEventListener("pointermove", event => {
        if (!observatory.classList.contains("active")) return;
        const x = (event.clientX / innerWidth - 0.5) * 12;
        const y = (event.clientY / innerHeight - 0.5) * 8;
        telescope.style.transform = `rotate(${-15 + x}deg) translateY(${y}px)`;
    });

    lookButton.addEventListener("click", () => {
        showScene(galaxyScene);

        if (!started) {
            started = true;
            setTimeout(createUniverse, 400);
        }
    });

    if (nextSceneButton) {
        nextSceneButton.addEventListener("click", launchPapoiGame);
    }

    // ==================================================
    // ESTILOS
    // ==================================================

    function addPapoiStyles() {
        if (document.getElementById("papoiStyles")) return;

        const style = document.createElement("style");
        style.id = "papoiStyles";

        style.textContent = `
            #papoiGame {
                position:fixed!important;
                inset:0!important;
                width:100vw!important;
                height:100vh!important;
                overflow:hidden!important;
                display:none;
                z-index:99999!important;
                color:white;
                background:#02030c;
                font-family:Arial,sans-serif;
            }

            #papoiGame.active {
                display:block!important;
                animation:papoiFade .7s ease;
            }

            /* IMPORTANTE: oculta el juego cuando hay otra escena */
            #papoiGame.overlay-mode > :not(.papoi-fullscreen) {
                visibility:hidden!important;
            }

            .papoi-space {
                position:absolute;
                inset:0;
                pointer-events:none;
                background:
                    radial-gradient(white 1px,transparent 1px),
                    radial-gradient(#8b9cff 1px,transparent 1px);
                background-size:55px 55px,91px 91px;
                background-position:0 0,30px 20px;
                opacity:.65;
            }

            .papoi-title {
                position:absolute;
                top:9%;
                left:50%;
                transform:translateX(-50%);
                width:90%;
                text-align:center;
                font-size:clamp(17px,2.4vw,29px);
                font-weight:bold;
                letter-spacing:3px;
                color:white;
                text-shadow:0 0 10px #7c6cff,0 0 35px #a855f7;
                z-index:2;
            }

            .papoi-arena {
                position:absolute;
                inset:18% 0 0;
                overflow:hidden;
                touch-action:none;
            }

            .papoi-bow {
                position:absolute;
                left:10%;
                bottom:13%;
                width:130px;
                height:210px;
                z-index:4;
                filter:drop-shadow(0 0 12px #24dfff);
            }

            .papoi-bow-curve {
                position:absolute;
                top:5px;
                left:25px;
                width:90px;
                height:195px;
                border:7px solid #65eaff;
                border-left-color:transparent;
                border-radius:0 100% 100% 0;
                box-shadow:0 0 15px #00cfff;
            }

            .papoi-bow-string {
                position:absolute;
                left:34px;
                top:8px;
                height:192px;
                width:2px;
                background:#e7fbff;
            }

            .papoi-arrow {
                position:absolute;
                width:145px;
                height:10px;
                transform-origin:0 50%;
                pointer-events:none;
                z-index:5;
            }

            .papoi-arrow-shaft {
                position:absolute;
                left:0;
                top:4px;
                width:132px;
                height:3px;
                background:linear-gradient(90deg,#fff,#48eaff);
                box-shadow:0 0 10px #3ceaff;
            }

            .papoi-arrow-head {
                position:absolute;
                right:0;
                top:0;
                width:0;
                height:0;
                border-top:5px solid transparent;
                border-bottom:5px solid transparent;
                border-left:15px solid white;
            }

            .papoi-arrow-tail {
                position:absolute;
                left:0;
                top:1px;
                width:13px;
                height:8px;
                background:#f0aaff;
                clip-path:polygon(0 0,100% 50%,0 100%);
            }

            .papoi-target {
                position:absolute;
                right:12%;
                top:5%;
                width:clamp(130px,18vw,210px);
                display:flex;
                flex-direction:column;
                align-items:center;
                z-index:3;
                animation:papoiFloat 3s ease-in-out infinite;
            }

            .papoi-target img {
                width:100%;
                max-height:270px;
                object-fit:contain;
                filter:drop-shadow(0 0 20px #b66cff);
                user-select:none;
                pointer-events:none;
            }

            .papoi-target span {
                margin-top:8px;
                color:#e8caff;
                font-size:13px;
                letter-spacing:5px;
            }

            .papoi-status {
                position:absolute;
                left:50%;
                bottom:5%;
                transform:translateX(-50%);
                width:90%;
                text-align:center;
                color:#b7dfff;
                font-size:12px;
                letter-spacing:3px;
                pointer-events:none;
            }

            .papoi-success {
                animation:papoiSuccess .8s ease forwards!important;
            }

            /* TODAS LAS ESCENAS NUEVAS */
            .papoi-fullscreen {
                position:absolute;
                inset:0;
                z-index:20;
                display:flex;
                flex-direction:column;
                align-items:center;
                justify-content:center;
                text-align:center;
                padding:22px;
                box-sizing:border-box;
                background:rgba(2,3,15,.98);
                animation:papoiFade .7s ease;
                overflow-y:auto;
                overflow-x:hidden;
                isolation:isolate;
            }

            .papoi-fullscreen h2 {
                color:#ffb5d0;
                font-size:clamp(25px,5vw,48px);
                text-shadow:0 0 25px #ff276e;
                margin:12px 0;
            }

            .papoi-fullscreen p {
                color:#f4eaff;
                font-size:clamp(15px,2vw,20px);
                line-height:1.7;
                max-width:700px;
            }

            .papoi-face {
                width:min(48vw,280px);
                height:min(48vw,280px);
                object-fit:contain;
                border-radius:25px;
                filter:drop-shadow(0 0 30px #ff3985);
                animation:papoiFace 1.2s ease both;
            }

            .papoi-button {
                margin-top:22px;
                padding:14px 24px;
                border:1px solid #ff7ca9;
                border-radius:40px;
                color:white;
                background:linear-gradient(135deg,#a80048,#ed286d);
                box-shadow:0 0 25px #ff276e;
                font-size:clamp(12px,2vw,16px);
                font-weight:bold;
                letter-spacing:1px;
                cursor:pointer;
                transition:.3s;
            }

            .papoi-button:hover {
                transform:scale(1.05);
                box-shadow:0 0 40px #ff4d91;
            }

            /* SOBRE Y CARTA */
            .envelope {
                position:relative;
                width:min(78vw,330px);
                height:190px;
                flex-shrink:0;
                margin:25px auto 10px;
                background:#f7d8e3;
                border-radius:8px;
                cursor:pointer;
                box-shadow:0 0 35px #ff5e9d;
            }

            .envelope:before {
                content:"";
                position:absolute;
                inset:0;
                background:#f0a9c2;
                clip-path:polygon(0 0,50% 58%,100% 0);
                transform-origin:top;
                transition:transform .8s;
                z-index:3;
            }

            .envelope.open:before {
                transform:rotateX(180deg);
            }

            .envelope:after {
                content:"";
                position:absolute;
                inset:0;
                background:#e98eb0;
                clip-path:polygon(0 100%,50% 48%,100% 100%);
                z-index:2;
            }

            .envelope-heart {
                position:absolute;
                z-index:4;
                top:65%;
                left:50%;
                transform:translate(-50%,-50%);
                color:#b90048;
                font-size:38px;
            }

            .letter-paper {
                display:none;
                width:min(88vw,580px);
                max-height:45vh;
                overflow-y:auto;
                box-sizing:border-box;
                padding:22px 24px;
                margin:15px auto;
                color:#7e183e;
                background:#fff0f5;
                border-radius:12px;
                box-shadow:0 0 35px #ff5e9d;
                font-family:Georgia,serif;
                font-size:15px;
                line-height:1.55;
                text-align:left;
                animation:letterRise 1s ease;
            }

            .letter-paper.visible {
                display:block;
            }

            /* ROSA */
            .flower-screen {
                background:radial-gradient(ellipse at 50% 42%,#580b27 0%,#250516 32%,#0c020b 68%,#010106 100%);
                overflow:hidden;
            }

            .flower-screen:before {
                content:"";
                position:absolute;
                inset:0;
                pointer-events:none;
                background:
                    radial-gradient(white 1px,transparent 1px),
                    radial-gradient(#ffb7ce 1px,transparent 1px);
                background-size:73px 73px,119px 119px;
                opacity:.35;
                animation:starDrift 25s linear infinite;
            }

            .flower-title {
                position:absolute;
                top:5%;
                width:100%;
                text-align:center;
                color:#ffe0e9;
                font-size:clamp(17px,3vw,29px);
                letter-spacing:6px;
                text-shadow:0 0 15px #ff174f,0 0 35px #ff174f;
                z-index:10;
            }

            .flower-subtitle {
                position:absolute;
                bottom:4%;
                width:100%;
                text-align:center;
                color:#ffd5e1;
                letter-spacing:5px;
                font-size:clamp(13px,2vw,20px);
                text-shadow:0 0 18px #ff174f;
                z-index:10;
            }

            .flower {
                position:relative;
                width:min(78vw,570px);
                height:min(78vw,570px);
                max-height:70vh;
                max-width:70vh;
                z-index:2;
                filter:drop-shadow(0 0 28px rgba(255,0,65,.4));
                animation:flowerAppear 2s ease both;
            }

            .flower-glow {
                position:absolute;
                width:85%;
                height:85%;
                left:7.5%;
                top:7.5%;
                border-radius:50%;
                background:radial-gradient(circle,rgba(255,0,65,.24),transparent 68%);
                filter:blur(20px);
                animation:glowPulse 3s ease-in-out infinite;
            }

            .flower-stem {
                position:absolute;
                left:50%;
                top:65%;
                width:18px;
                height:42%;
                transform:translateX(-50%);
                background:linear-gradient(90deg,#064b24,#36d15a,#075323);
                border-radius:50%;
                z-index:-1;
            }

            .flower-leaf {
                position:absolute;
                width:28%;
                height:13%;
                top:82%;
                left:48%;
                background:linear-gradient(135deg,#6be66e,#148334,#06431c);
                border-radius:100% 0 100% 0;
                transform:rotate(-25deg);
                z-index:1;
            }

            .flower-leaf.second {
                left:24%;
                top:77%;
                transform:scaleX(-1) rotate(-25deg);
            }

            .flower-petal {
                position:absolute;
                left:50%;
                top:50%;
                width:31%;
                height:47%;
                margin-left:-15.5%;
                margin-top:-47%;
                transform-origin:50% 100%;
                border-radius:55% 55% 48% 48%;
                background:radial-gradient(ellipse at 50% 75%,#ffbdca 0%,#ff5476 18%,#f20c46 47%,#a0002e 80%,#520019 100%);
                border:1px solid rgba(255,210,220,.65);
                box-shadow:inset 0 0 24px rgba(255,255,255,.25),0 0 22px rgba(255,0,65,.4);
                display:flex;
                justify-content:center;
                align-items:center;
                animation:petalOpen 1.7s cubic-bezier(.2,.8,.2,1) both;
                animation-delay:var(--delay);
                z-index:var(--layer);
            }

            .petal-word {
                color:#fff5f7;
                font-weight:900;
                font-size:clamp(10px,1.8vw,17px);
                letter-spacing:1px;
                white-space:nowrap;
                text-shadow:0 0 8px #68001c;
            }

            .flower-center {
                position:absolute;
                left:50%;
                top:50%;
                transform:translate(-50%,-50%);
                width:24%;
                height:24%;
                border-radius:50%;
                background:radial-gradient(circle at 35% 28%,#fff9c9 0%,#ffe27a 20%,#ffb52e 48%,#c56a00 78%,#743500 100%);
                box-shadow:0 0 18px #ffdb70,0 0 45px #ffad22;
                z-index:8;
                border:3px solid #ffe9a1;
                animation:centerPulse 3s ease-in-out infinite;
            }

            .flower-center:after {
                content:"";
                position:absolute;
                inset:15%;
                border-radius:50%;
                border:2px dotted rgba(255,255,220,.8);
            }

            .flower-sparkle {
                position:absolute;
                width:5px;
                height:5px;
                border-radius:50%;
                background:white;
                box-shadow:0 0 12px white,0 0 25px #ff8da9;
                animation:sparkle 2s infinite ease-in-out;
                z-index:9;
                pointer-events:none;
            }

            .flower-continue {
                position:absolute;
                bottom:10%;
                left:50%;
                transform:translateX(-50%);
                z-index:15;
                opacity:0;
                animation:buttonReveal 1s ease 5s forwards;
            }

            /* ERROR */
            .error-screen {
                background:#050006;
                overflow:hidden;
                font-family:monospace;
            }

            .error-screen:before {
                content:"";
                position:absolute;
                inset:0;
                background:repeating-linear-gradient(transparent 0px,rgba(255,0,25,.08) 2px,transparent 4px);
                z-index:2;
                animation:scanlines .15s linear infinite;
            }

            .error-flash {
                position:absolute;
                inset:0;
                background:#ff001e;
                opacity:0;
                z-index:4;
                animation:errorFlash .45s steps(2) 5;
            }

            .error-content {
                position:relative;
                z-index:5;
                display:flex;
                flex-direction:column;
                align-items:center;
                justify-content:center;
                gap:15px;
                animation:errorShake .13s infinite;
            }

            .error-heading {
                color:#ff102c;
                font-size:clamp(32px,8vw,85px);
                font-weight:1000;
                letter-spacing:5px;
                text-shadow:0 0 8px red,0 0 25px red,4px 0 #fff;
                animation:errorGlitch .18s infinite;
            }

            .error-line {
                color:#ff7885;
                font-size:clamp(13px,2vw,19px);
                letter-spacing:4px;
                animation:errorBlink .5s infinite;
            }

            .error-code {
                color:#ff344b;
                font-size:12px;
                letter-spacing:3px;
            }

            .error-grid {
                position:absolute;
                inset:0;
                opacity:.25;
                background-image:linear-gradient(rgba(255,0,25,.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,0,25,.2) 1px,transparent 1px);
                background-size:35px 35px;
            }

            /* ESCÁNER */
            .scanner-screen {
                background:radial-gradient(ellipse at center,#071b29 0%,#030b13 45%,#010207 100%);
                color:#d9faff;
                overflow:hidden;
            }

            .scanner-screen:before {
                content:"";
                position:absolute;
                inset:0;
                opacity:.22;
                background-image:linear-gradient(rgba(0,220,255,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(0,220,255,.13) 1px,transparent 1px);
                background-size:40px 40px;
            }

            .scanner-topline {
                position:absolute;
                top:0;
                left:0;
                width:100%;
                height:5px;
                background:linear-gradient(90deg,transparent,#00eaff,transparent);
                box-shadow:0 0 20px #00d9ff;
                animation:toplineMove 3s linear infinite;
            }

            .scanner-header {
                position:absolute;
                top:8%;
                width:100%;
                text-align:center;
                z-index:4;
            }

            .scanner-kicker {
                color:#5ceaff;
                font-size:11px;
                letter-spacing:5px;
                margin-bottom:15px;
            }

            .scanner-header h2 {
                color:#e9fcff;
                font-size:clamp(30px,6vw,58px);
                letter-spacing:8px;
                margin:0;
                text-shadow:0 0 20px #00d9ff;
            }

            .scanner-header p {
                color:#6da7bb;
                font-size:11px;
                letter-spacing:3px;
                margin-top:13px;
            }

            .scanner-frame {
                position:relative;
                width:min(75vw,360px);
                height:min(75vw,360px);
                margin-top:70px;
                display:flex;
                align-items:center;
                justify-content:center;
                border:1px solid rgba(0,225,255,.24);
                border-radius:50%;
                box-shadow:0 0 35px rgba(0,210,255,.1);
            }

            .scanner-frame:before,.scanner-frame:after {
                content:"";
                position:absolute;
                inset:10px;
                border:1px dashed rgba(0,220,255,.35);
                border-radius:50%;
                animation:scannerRotate 18s linear infinite;
            }

            .scanner-frame:after {
                inset:28px;
                border-style:solid;
                animation-direction:reverse;
            }

            .scanner-corner {
                position:absolute;
                width:35px;
                height:35px;
                border-color:#00eaff;
                border-style:solid;
                z-index:3;
            }

            .scanner-corner.one {top:22px;left:22px;border-width:2px 0 0 2px}
            .scanner-corner.two {top:22px;right:22px;border-width:2px 2px 0 0}
            .scanner-corner.three {bottom:22px;left:22px;border-width:0 0 2px 2px}
            .scanner-corner.four {bottom:22px;right:22px;border-width:0 2px 2px 0}

            .fingerprint {
                position:relative;
                width:62%;
                height:62%;
                z-index:2;
                color:#43eaff;
                filter:drop-shadow(0 0 12px #00cfff);
                animation:fingerprintPulse 2.5s ease-in-out infinite;
            }

            .fingerprint svg {width:100%;height:100%;overflow:visible}
            .fingerprint path {
                fill:none;
                stroke:currentColor;
                stroke-width:3.3;
                stroke-linecap:round;
                stroke-dasharray:500;
            }

            .scanner-laser {
                position:absolute;
                left:7%;
                top:18%;
                width:86%;
                height:3px;
                background:linear-gradient(90deg,transparent,#fff,#00eaff,#fff,transparent);
                box-shadow:0 0 12px #00eaff,0 0 30px #00cfff;
                z-index:5;
                opacity:0;
            }

            .scanner-screen.scanning .scanner-laser {
                opacity:1;
                animation:laserSweep 2s ease-in-out infinite;
            }

            .scanner-screen.scanning .fingerprint path {
                animation:fingerprintDraw 4.5s ease forwards;
            }

            .scanner-button {
                position:relative;
                z-index:5;
                margin-top:25px;
                min-width:210px;
                padding:16px 35px;
                border:1px solid #31eaff;
                color:#eaffff;
                background:linear-gradient(135deg,rgba(0,100,150,.7),rgba(0,35,65,.9));
                box-shadow:0 0 18px rgba(0,220,255,.3);
                border-radius:5px;
                font-size:15px;
                font-weight:bold;
                letter-spacing:5px;
                cursor:pointer;
            }

            .scanner-button:disabled {opacity:.5;cursor:default}

            .scanner-status {
                position:relative;
                z-index:5;
                min-height:28px;
                margin-top:16px;
                color:#80dce9;
                font-size:12px;
                letter-spacing:3px;
                text-align:center;
            }

            .scanner-progress-wrap {
                width:min(75vw,300px);
                height:5px;
                margin-top:13px;
                background:rgba(0,220,255,.13);
                border:1px solid rgba(0,220,255,.35);
                overflow:hidden;
                opacity:0;
            }

            .scanner-screen.scanning .scanner-progress-wrap {opacity:1}
            .scanner-progress {width:0%;height:100%;background:#45f4ff;box-shadow:0 0 15px #00eaff}
            .scanner-percent {margin-top:10px;min-height:20px;color:#4beaff;font-family:monospace;letter-spacing:3px;font-size:13px}
            .scanner-footer {position:absolute;bottom:4%;color:#315d6c;font-size:9px;letter-spacing:3px;text-align:center;width:90%}

            /* VERIFICADO */
            .verified-screen {
                background:radial-gradient(ellipse at center,#0b3529 0%,#03160f 45%,#010704 100%);
            }

            .verified-icon {
                width:110px;
                height:110px;
                border:2px solid #34ffad;
                border-radius:50%;
                display:flex;
                align-items:center;
                justify-content:center;
                color:#47ffb1;
                font-size:65px;
                box-shadow:0 0 20px #00ff9d,0 0 65px rgba(0,255,157,.4);
                animation:verifiedPop 1s ease both;
            }

            .verified-title {
                margin-top:30px;
                color:#5affb7;
                font-size:clamp(35px,7vw,68px);
                font-weight:900;
                letter-spacing:7px;
                text-shadow:0 0 12px #00ff9d,0 0 35px #00ff9d;
            }

            .verified-divider {
                width:min(70vw,380px);
                height:1px;
                margin:25px 0;
                background:linear-gradient(90deg,transparent,#4affb4,transparent);
            }

            .verified-name {color:#effff7;font-size:clamp(23px,4vw,38px);font-weight:bold;letter-spacing:5px}
            .verified-district {margin-top:15px;color:#72d9a8;font-size:clamp(15px,2.5vw,21px);letter-spacing:7px}
            .verified-caption {margin-top:25px;color:#4b9e79;font-family:monospace;font-size:11px;letter-spacing:3px}

            /* EXPEDIENTE */
            .dossier-screen {
                background:
                    radial-gradient(ellipse at 15% 50%,rgba(115,0,17,.24),transparent 42%),
                    linear-gradient(135deg,#080a0e,#11151b 55%,#050609);
                color:#e7eaf0;
                overflow-y:auto;
            }

            .dossier-screen:before {
                content:"";
                position:fixed;
                inset:0;
                pointer-events:none;
                opacity:.2;
                background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);
                background-size:35px 35px;
            }

            .dossier-shell {
                position:relative;
                z-index:2;
                width:min(1120px,96%);
                margin:auto;
                padding:24px 0 28px;
            }

            .dossier-topbar {
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:15px;
                border-bottom:1px solid rgba(255,255,255,.16);
                padding:5px 0 17px;
                color:#9da7b4;
                font-family:monospace;
                font-size:11px;
                letter-spacing:3px;
            }

            .dossier-brand {color:#f0c5c5;font-weight:bold;letter-spacing:4px}
            .dossier-live {color:#ff4354;text-shadow:0 0 10px #ff243b}

            .dossier-heading {
                display:flex;
                justify-content:space-between;
                align-items:flex-end;
                gap:20px;
                margin:23px 0 17px;
            }

            .dossier-heading h2 {
                margin:0;
                color:#f0f1f4;
                font-size:clamp(23px,4vw,39px);
                letter-spacing:4px;
            }

            .dossier-heading p {
                margin:8px 0 0;
                color:#9da7b4;
                font-size:11px;
                letter-spacing:3px;
            }

            .dossier-stamp {
                border:2px solid #d72b3d;
                color:#ff5261;
                padding:9px 13px;
                transform:rotate(-5deg);
                font-size:12px;
                font-weight:900;
                letter-spacing:3px;
            }

            .dossier-main {
                display:grid;
                grid-template-columns:minmax(230px,.82fr) minmax(0,1.5fr);
                gap:20px;
                align-items:stretch;
            }

            .surveillance-panel {
                position:relative;
                min-height:390px;
                background:#080b0f;
                border:1px solid #46505c;
                padding:10px;
                box-shadow:0 0 25px rgba(0,0,0,.55);
            }

            .surveillance-top {
                display:flex;
                justify-content:space-between;
                color:#ff555d;
                font-family:monospace;
                font-size:10px;
                letter-spacing:2px;
                padding:3px 1px 9px;
            }

            .surveillance-photo {
                position:relative;
                height:300px;
                background:linear-gradient(135deg,#171c22,#07090c);
                border:1px solid #343b45;
                overflow:hidden;
            }

            .surveillance-photo img {
                display:block;
                width:100%;
                height:100%;
                object-fit:cover;
                object-position:center;
                filter:grayscale(1) contrast(1.16) brightness(.85);
            }

            .surveillance-photo:after {
                content:"";
                position:absolute;
                inset:0;
                pointer-events:none;
                background:repeating-linear-gradient(transparent 0px,rgba(255,255,255,.12) 1px,transparent 3px);
                opacity:.55;
            }

            .camera-corners {
                position:absolute;
                inset:12px;
                z-index:2;
                pointer-events:none;
                background:
                    linear-gradient(#ff3848,#ff3848) left top/28px 2px no-repeat,
                    linear-gradient(#ff3848,#ff3848) left top/2px 28px no-repeat,
                    linear-gradient(#ff3848,#ff3848) right top/28px 2px no-repeat,
                    linear-gradient(#ff3848,#ff3848) right top/2px 28px no-repeat,
                    linear-gradient(#ff3848,#ff3848) left bottom/28px 2px no-repeat,
                    linear-gradient(#ff3848,#ff3848) left bottom/2px 28px no-repeat,
                    linear-gradient(#ff3848,#ff3848) right bottom/28px 2px no-repeat,
                    linear-gradient(#ff3848,#ff3848) right bottom/2px 28px no-repeat;
            }

            .camera-crosshair {
                position:absolute;
                z-index:3;
                left:50%;
                top:50%;
                width:48px;
                height:48px;
                transform:translate(-50%,-50%);
                border:1px solid rgba(255,55,70,.6);
                border-radius:50%;
                pointer-events:none;
            }

            .camera-crosshair:before,.camera-crosshair:after {
                content:"";
                position:absolute;
                background:rgba(255,55,70,.65);
            }

            .camera-crosshair:before {width:70px;height:1px;left:50%;top:50%;transform:translate(-50%,-50%)}
            .camera-crosshair:after {height:70px;width:1px;left:50%;top:50%;transform:translate(-50%,-50%)}

            .camera-footer {
                display:flex;
                justify-content:space-between;
                gap:8px;
                color:#87919c;
                font-family:monospace;
                font-size:9px;
                letter-spacing:1px;
                padding-top:10px;
            }

            .dossier-info {display:flex;flex-direction:column;gap:12px}

            .dossier-namebox {
                border-left:3px solid #d92e40;
                background:linear-gradient(90deg,rgba(185,25,42,.16),rgba(255,255,255,.025));
                padding:13px 16px;
            }

            .dossier-namebox small {color:#ff6672;font-family:monospace;letter-spacing:3px;font-size:10px}
            .dossier-namebox h3 {margin:7px 0 4px;font-size:clamp(25px,4vw,38px);letter-spacing:3px}
            .dossier-namebox span {color:#aab3be;font-family:monospace;font-size:12px;letter-spacing:3px}

            .dossier-alert {
                border:1px solid rgba(255,55,70,.55);
                background:rgba(140,0,20,.14);
                padding:12px 14px;
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:10px;
            }

            .dossier-alert strong {color:#ff5968;font-size:12px;letter-spacing:2px}
            .dossier-alert span {color:#ff9ba3;font-family:monospace;font-size:10px;text-align:right}

            .dossier-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}

            .dossier-field {
                min-height:67px;
                padding:11px 12px;
                background:linear-gradient(135deg,rgba(255,255,255,.065),rgba(255,255,255,.018));
                border:1px solid rgba(255,255,255,.12);
            }

            .dossier-field small {
                display:block;
                color:#8995a3;
                font-family:monospace;
                font-size:9px;
                letter-spacing:2px;
                margin-bottom:8px;
            }

            .dossier-field strong {display:block;color:#f0f1f4;font-size:14px;letter-spacing:1px}
            .dossier-field.wide {grid-column:1/-1}

            .dossier-bottom {
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:15px;
                margin-top:18px;
                padding-top:15px;
                border-top:1px solid rgba(255,255,255,.15);
            }

            .dossier-warning {
                color:#84909e;
                font-family:monospace;
                font-size:9px;
                letter-spacing:2px;
                line-height:1.7;
            }

            .dossier-continue {
                flex-shrink:0;
                border:1px solid #b52b3c;
                background:linear-gradient(135deg,#65101c,#26080e);
                color:#ffe8eb;
                padding:13px 21px;
                font-size:11px;
                letter-spacing:3px;
                font-weight:bold;
                cursor:pointer;
            }

            /* MENSAJES */
            .messages-screen {
                background:radial-gradient(ellipse at 50% 0%,rgba(19,63,91,.3),transparent 55%),#05080e;
                color:#e9f1f8;
            }

            .messages-shell {width:min(850px,94%);margin:auto}

            .messages-topbar {
                display:flex;
                justify-content:space-between;
                padding:15px 0;
                border-bottom:1px solid rgba(91,184,220,.24);
                color:#8db4c9;
                font-family:monospace;
                font-size:11px;
                letter-spacing:3px;
            }

            .messages-title {
                margin:35px 0 8px;
                font-size:clamp(25px,5vw,43px);
                letter-spacing:4px;
                color:#e8f6ff;
            }

            .messages-subtitle {
                color:#7697aa;
                font-family:monospace;
                font-size:11px;
                letter-spacing:2px;
                margin-bottom:30px;
            }

            .message-card {
                display:flex;
                align-items:center;
                gap:17px;
                width:100%;
                padding:19px;
                border:1px solid rgba(65,190,235,.35);
                background:linear-gradient(110deg,rgba(12,65,91,.42),rgba(11,17,28,.94));
                color:white;
                text-align:left;
                cursor:pointer;
            }

            .message-icon {
                width:55px;
                height:55px;
                flex-shrink:0;
                display:flex;
                align-items:center;
                justify-content:center;
                border:1px solid #397f9c;
                background:#102a3b;
                color:#8ce5ff;
                font-size:27px;
            }

            .message-details {flex:1;min-width:0}
            .message-details strong {display:block;font-size:15px;letter-spacing:2px;margin-bottom:7px}
            .message-details small {display:block;color:#86a8ba;font-family:monospace;font-size:10px;letter-spacing:1px}

            .message-unread {
                flex-shrink:0;
                padding:7px 9px;
                color:#ff9ca7;
                border:1px solid #a93c4d;
                background:rgba(155,20,40,.2);
                font-family:monospace;
                font-size:9px;
            }

            .messages-footer {
                margin-top:30px;
                color:#496779;
                font-family:monospace;
                font-size:9px;
                letter-spacing:2px;
                text-align:center;
            }

            /* CARTA FINAL */
            .personal-note-screen {
                background:radial-gradient(ellipse at 50% 0%,rgba(95,18,37,.28),transparent 55%),#08080d;
                color:#f0e9e9;
                justify-content:flex-start;
            }

            .note-shell {
                width:min(820px,94%);
                margin:auto;
                padding:20px 0;
            }

            .note-topbar {
                display:flex;
                justify-content:space-between;
                gap:10px;
                padding-bottom:15px;
                border-bottom:1px solid rgba(255,255,255,.15);
                color:#a3aab4;
                font-family:monospace;
                font-size:10px;
                letter-spacing:2px;
            }

            .note-paper {
                position:relative;
                margin:22px auto 12px;
                padding:clamp(18px,4vw,34px);
                max-height:58vh;
                overflow-y:auto;
                box-sizing:border-box;
                background:linear-gradient(145deg,#17171d,#101116);
                border:1px solid rgba(255,255,255,.15);
                box-shadow:0 15px 60px rgba(0,0,0,.5);
                text-align:left;
            }

            .note-paper:before {
                content:"MENSAJE PERSONAL // CONFIDENCIAL";
                display:block;
                color:#d45a69;
                font-family:monospace;
                font-size:9px;
                letter-spacing:2px;
                padding-bottom:14px;
                margin-bottom:17px;
                border-bottom:1px solid rgba(212,90,105,.35);
            }

            .note-paper h2 {
                color:#fff0f1;
                font-size:clamp(20px,3vw,27px);
                letter-spacing:2px;
                margin:0 0 18px;
            }

            /* LETRA MÁS PEQUEÑA Y LEGIBLE */
            .note-paragraph {
                color:#e2dce0;
                font-family:Georgia,serif;
                font-size:14px;
                line-height:1.7;
                text-align:left;
                margin:0 0 13px;
            }

            .note-signature {
                margin-top:20px;
                padding-top:15px;
                border-top:1px solid rgba(255,255,255,.13);
                color:#d88b96;
                font-family:Georgia,serif;
                font-size:15px;
                font-style:italic;
            }

            .note-end {
                text-align:center;
                color:#8d7f86;
                font-family:monospace;
                font-size:9px;
                letter-spacing:3px;
                margin:15px 0;
            }

            .exit-button {
                display:block;
                margin:18px auto 25px;
                padding:15px 45px;
                border:1px solid #ff7189;
                background:linear-gradient(135deg,#6b1025,#260711);
                color:#fff;
                font-size:13px;
                font-weight:bold;
                letter-spacing:5px;
                cursor:pointer;
                box-shadow:0 0 20px rgba(255,40,90,.25);
                transition:.3s;
            }

            .exit-button:hover {
                transform:scale(1.06);
                box-shadow:0 0 35px rgba(255,40,90,.55);
            }

            /* ESCENA FINAL */
            .ending-screen {
                background:
                    radial-gradient(ellipse at 50% 48%,rgba(42,35,105,.35),transparent 55%),
                    radial-gradient(ellipse at center,#08091c,#010106 75%);
                overflow:hidden;
            }

            .ending-stars {
                position:absolute;
                inset:0;
                background-image:
                    radial-gradient(#fff 1px,transparent 1px),
                    radial-gradient(#a9baff 1px,transparent 1px),
                    radial-gradient(#ffbdd8 1px,transparent 1px);
                background-size:53px 53px,89px 89px,137px 137px;
                background-position:0 0,31px 18px,70px 45px;
                opacity:.65;
                animation:endingDrift 35s linear infinite;
            }

            .ending-orb {
                position:absolute;
                width:min(70vw,550px);
                height:min(70vw,550px);
                border-radius:50%;
                background:radial-gradient(circle,rgba(92,75,180,.2),rgba(22,25,70,.08) 48%,transparent 70%);
                box-shadow:0 0 100px rgba(90,80,200,.12);
                animation:endingPulse 5s ease-in-out infinite;
            }

            .ending-content {
                position:relative;
                z-index:2;
                max-width:750px;
                padding:25px;
                text-align:center;
                animation:letterRise 1.5s ease both;
            }

            .ending-kicker {
                color:#9a9fc9;
                font-family:monospace;
                font-size:10px;
                letter-spacing:5px;
                margin-bottom:25px;
            }

            .ending-title {
                color:#f1eaff;
                font-size:clamp(32px,7vw,68px);
                font-weight:900;
                letter-spacing:5px;
                text-shadow:0 0 15px #8275ff,0 0 45px rgba(130,117,255,.6);
            }

            .ending-line {
                width:min(65vw,350px);
                height:1px;
                margin:25px auto;
                background:linear-gradient(90deg,transparent,#a69cff,transparent);
                box-shadow:0 0 12px #a69cff;
            }

            .ending-message {
                color:#e1dff5;
                font-family:Georgia,serif;
                font-size:clamp(16px,2.2vw,21px);
                line-height:1.9;
            }

            .ending-footer {
                margin-top:35px;
                color:#777b9c;
                font-family:monospace;
                font-size:10px;
                letter-spacing:4px;
            }

            .ending-close {
                margin-top:35px;
                padding:13px 25px;
                border:1px solid #8e85dc;
                background:rgba(47,39,100,.4);
                color:#f3efff;
                font-size:11px;
                letter-spacing:3px;
                cursor:pointer;
                transition:.3s;
            }

            .ending-close:hover {
                background:rgba(95,80,180,.5);
                box-shadow:0 0 25px #7265d8;
            }
            /* NOTIFICACIÓN URGENTE */
            .urgent-screen {
                background:radial-gradient(ellipse at center,#19050b,#030308 75%);
            }

            .urgent-notification {
                width:min(90%,560px);
                padding:30px 20px;
                box-sizing:border-box;
                border:2px solid #ff263f;
                background:linear-gradient(145deg,#35000b,#12030a);
                box-shadow:0 0 25px #ff001e,inset 0 0 20px rgba(255,0,30,.15);
                cursor:pointer;
                animation:urgentBlink .8s infinite;
            }

            .urgent-label {
                color:#ff263f;
                font-size:clamp(22px,4vw,34px);
                font-weight:900;
                letter-spacing:2px;
                text-shadow:0 0 12px red;
            }

            .urgent-description {
                color:#ffdce1;
                font-family:monospace;
                font-size:13px;
                letter-spacing:2px;
                margin-top:17px;
            }

            .urgent-dot {
                color:red;
                animation:urgentBlink .5s infinite;
            }

            @keyframes urgentBlink {
                0%,100% {opacity:1;filter:brightness(1)}
                50% {opacity:.55;filter:brightness(1.7)}
            }

            /* LIBRITO DE FOTOGRAFÍAS */
            .photo-book-screen {
                background:radial-gradient(ellipse at center,#291020,#09030d 75%);
            }

            .photo-book {
                width:min(90%,650px);
                padding:22px;
                box-sizing:border-box;
                border:1px solid #e78ba9;
                border-radius:15px;
                background:linear-gradient(145deg,#24101d,#100811);
                box-shadow:0 0 35px rgba(255,70,140,.3);
            }

            .photo-book-counter {
                color:#e99bb8;
                font-family:monospace;
                font-size:12px;
                letter-spacing:3px;
                margin-bottom:15px;
            }

            .photo-book-phrase {
                color:#ffe5ef;
                font-family:Georgia,serif;
                font-size:clamp(19px,3vw,26px);
                line-height:1.5;
                margin:10px auto 20px;
            }

            .photo-book-image {
                display:block;
                width:100%;
                height:min(43vh,350px);
                object-fit:contain;
                border-radius:10px;
                background:#08050a;
                box-shadow:0 0 20px rgba(255,100,160,.2);
            }

            .photo-book-fallback {
                display:none;
                min-height:180px;
                place-items:center;
                color:#ffb5ce;
                font-family:monospace;
                font-size:13px;
                line-height:1.7;
                overflow-wrap:anywhere;
            }

            .photo-book-controls {
                display:flex;
                justify-content:center;
                align-items:center;
                gap:12px;
                flex-wrap:wrap;
                margin-top:18px;
            }

            .photo-book-controls button:disabled {
                opacity:.35;
                cursor:default;
            }
            /* ANIMACIONES */
            @keyframes papoiFade {from{opacity:0}to{opacity:1}}
            @keyframes papoiFloat {0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
            @keyframes papoiSuccess {0%{transform:scale(1);opacity:1}40%{transform:scale(1.2);filter:brightness(2)}100%{transform:scale(.1);opacity:0}}
            @keyframes papoiFace {from{transform:scale(.2) rotate(-12deg);opacity:0}to{transform:scale(1);opacity:1}}
            @keyframes letterRise {from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
            @keyframes flowerAppear {from{opacity:0;transform:scale(.12) rotate(-25deg)}to{opacity:1;transform:scale(1) rotate(0)}}
            @keyframes petalOpen {0%{opacity:0;transform:translateY(30%) scale(.05)}65%{opacity:1;transform:translateY(0) scale(1.08)}100%{opacity:1;transform:translateY(0) scale(1)}}
            @keyframes glowPulse {0%,100%{transform:scale(.9);opacity:.5}50%{transform:scale(1.12);opacity:1}}
            @keyframes centerPulse {0%,100%{filter:brightness(1);transform:translate(-50%,-50%) scale(1)}50%{filter:brightness(1.25);transform:translate(-50%,-50%) scale(1.06)}}
            @keyframes sparkle {0%,100%{opacity:.1;transform:scale(.4)}50%{opacity:1;transform:scale(1.5)}}
            @keyframes starDrift {from{transform:translateY(0)}to{transform:translateY(-70px)}}
            @keyframes buttonReveal {from{opacity:0;transform:translate(-50%,15px)}to{opacity:1;transform:translate(-50%,0)}}
            @keyframes scanlines {from{transform:translateY(0)}to{transform:translateY(4px)}}
            @keyframes errorFlash {0%,100%{opacity:0}50%{opacity:.2}}
            @keyframes errorShake {0%,100%{transform:translate(0)}25%{transform:translate(2px,-1px)}50%{transform:translate(-2px,1px)}75%{transform:translate(1px,2px)}}
            @keyframes errorGlitch {0%,100%{transform:translate(0)}25%{transform:translate(-3px,2px);filter:hue-rotate(35deg)}50%{transform:translate(3px,-1px);filter:brightness(1.7)}75%{transform:translate(-1px,-2px)}}
            @keyframes errorBlink {0%,100%{opacity:1}50%{opacity:.25}}
            @keyframes scannerRotate {to{transform:rotate(360deg)}}
            @keyframes laserSweep {0%{top:18%}50%{top:82%}100%{top:18%}}
            @keyframes fingerprintPulse {0%,100%{transform:scale(.96);opacity:.8}50%{transform:scale(1.04);opacity:1}}
            @keyframes fingerprintDraw {from{stroke-dashoffset:500;opacity:.3}to{stroke-dashoffset:0;opacity:1}}
            @keyframes toplineMove {0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
            @keyframes verifiedPop {0%{opacity:0;transform:scale(.1) rotate(-90deg)}70%{opacity:1;transform:scale(1.15) rotate(8deg)}100%{opacity:1;transform:scale(1)}}
            @keyframes endingDrift {from{transform:translateY(0)}to{transform:translateY(-70px)}}
            @keyframes endingPulse {0%,100%{transform:scale(.9);opacity:.6}50%{transform:scale(1.12);opacity:1}}

            @media(max-width:650px) {
                .papoi-bow {left:1%;transform:scale(.75);transform-origin:left bottom}
                .papoi-target {right:3%;width:135px}
                .papoi-title {letter-spacing:1px}
                .flower {width:90vw;height:90vw}
                .petal-word {font-size:10px;letter-spacing:0}
                .scanner-header {top:5%}
                .scanner-frame {margin-top:65px;width:min(78vw,330px);height:min(78vw,330px)}
                .scanner-footer {font-size:8px}
                .dossier-shell {width:94%;padding-top:12px}
                .dossier-heading {align-items:flex-start}
                .dossier-stamp {font-size:9px;padding:7px}
                .dossier-main {grid-template-columns:1fr}
                .surveillance-panel {min-height:0}
                .surveillance-photo {height:290px}
                .dossier-grid {gap:7px}
                .dossier-field {padding:9px;min-height:62px}
                .dossier-field strong {font-size:12px}
                .dossier-bottom {align-items:flex-start;flex-direction:column}
                .dossier-continue {align-self:flex-end}
                .message-card {padding:13px;gap:10px}
                .message-unread {font-size:8px}
                .note-paper {max-height:55vh}
                .note-paragraph {font-size:13px;line-height:1.65}
            }

            @media(max-height:650px) {
                .scanner-header {top:2%}
                .scanner-frame {width:min(48vh,300px);height:min(48vh,300px);margin-top:45px}
                .scanner-button {margin-top:12px;padding:12px 25px}
                .scanner-status {margin-top:8px}
            }

            @media(max-width:420px) {
                .dossier-topbar {font-size:8px;letter-spacing:1px}
                .dossier-heading {flex-direction:column}
                .dossier-stamp {align-self:flex-end}
                .surveillance-photo {height:260px}
                .dossier-alert {align-items:flex-start;flex-direction:column}
                .dossier-alert span {text-align:left}
                .note-topbar {font-size:8px;letter-spacing:1px}
                .message-card {flex-wrap:wrap}
            }
        `;

        document.head.appendChild(style);
    }

    // ==================================================
    // CONTROL CENTRAL DE ESCENAS
    // ESTA FUNCIÓN ELIMINA LA ESCENA ANTERIOR
    // ==================================================

    function showOverlay(game, screen) {
        game.querySelectorAll(".papoi-fullscreen").forEach(oldScreen => {
            oldScreen.remove();
        });

        game.classList.add("overlay-mode");
        game.appendChild(screen);
    }

    // ==================================================
    // JUEGO PAPOI
    // ==================================================

    function launchPapoiGame() {
        let game = document.getElementById("papoiGame");

        if (!gameCreated) {
            gameCreated = true;

            game = document.createElement("section");
            game.id = "papoiGame";
            game.className = "scene";

            game.innerHTML = `
                <div class="papoi-space"></div>
                <div class="papoi-title">DALE A PAPOI PARA RECIBIR SORPRESA</div>

                <div class="papoi-arena" id="papoiArena">
                    <div class="papoi-bow">
                        <div class="papoi-bow-curve"></div>
                        <div class="papoi-bow-string"></div>
                    </div>

                    <div class="papoi-arrow" id="papoiArrow">
                        <div class="papoi-arrow-shaft"></div>
                        <div class="papoi-arrow-head"></div>
                        <div class="papoi-arrow-tail"></div>
                    </div>

                    <div class="papoi-target" id="papoiTarget">
                        <img src="papoi.png" alt="Papoi" draggable="false">
                        <span>PAPOI</span>
                    </div>

                    <div class="papoi-status" id="papoiStatus">
                        MUEVE EL RATÓN PARA APUNTAR
                    </div>
                </div>
            `;

            document.body.appendChild(game);
            addPapoiStyles();
            setupPapoiGame(game);
        }

        game.classList.remove("overlay-mode");
        showScene(game);
    }

    function setupPapoiGame(game) {
        const arena = game.querySelector("#papoiArena");
        const arrow = game.querySelector("#papoiArrow");
        const target = game.querySelector("#papoiTarget");
        const status = game.querySelector("#papoiStatus");

        let aiming = true;
        let currentAngle = 0;

        function getOrigin() {
            return {
                x: arena.clientWidth * .17,
                y: arena.clientHeight * .68
            };
        }

        function aimAt(clientX, clientY) {
            if (!aiming) return;

            const rect = arena.getBoundingClientRect();
            const origin = getOrigin();

            const x = clientX - rect.left - origin.x;
            const y = clientY - rect.top - origin.y;

            currentAngle = Math.atan2(y, x);

            arrow.style.left = origin.x + "px";
            arrow.style.top = origin.y + "px";
            arrow.style.transform = `translateY(-50%) rotate(${currentAngle}rad)`;
        }

        arena.addEventListener("pointermove", event => {
            aimAt(event.clientX, event.clientY);
        });

        function rayHitsTarget(origin, dx, dy, rect, arenaRect) {
            const left = rect.left - arenaRect.left;
            const right = rect.right - arenaRect.left;
            const top = rect.top - arenaRect.top;
            const bottom = rect.bottom - arenaRect.top;

            let tMin = 0;
            let tMax = Infinity;

            if (Math.abs(dx) < .0001) {
                if (origin.x < left || origin.x > right) return false;
            } else {
                let a = (left - origin.x) / dx;
                let b = (right - origin.x) / dx;
                if (a > b) [a, b] = [b, a];
                tMin = Math.max(tMin, a);
                tMax = Math.min(tMax, b);
            }

            if (Math.abs(dy) < .0001) {
                if (origin.y < top || origin.y > bottom) return false;
            } else {
                let a = (top - origin.y) / dy;
                let b = (bottom - origin.y) / dy;
                if (a > b) [a, b] = [b, a];
                tMin = Math.max(tMin, a);
                tMax = Math.min(tMax, b);
            }

            return tMax >= Math.max(0, tMin);
        }

        function shoot() {
            if (!aiming) return;
            aiming = false;

            status.textContent = "FLECHA DE LUZ EN VUELO...";

            const arenaRect = arena.getBoundingClientRect();
            const origin = getOrigin();
            const dx = Math.cos(currentAngle);
            const dy = Math.sin(currentAngle);
            const targetRect = target.getBoundingClientRect();

            const hit = rayHitsTarget(origin, dx, dy, targetRect, arenaRect);

            let distance = Math.max(arenaRect.width, arenaRect.height) * 1.4;

            if (hit) {
                const cx = (targetRect.left + targetRect.right) / 2 - arenaRect.left;
                const cy = (targetRect.top + targetRect.bottom) / 2 - arenaRect.top;
                distance = (cx - origin.x) * dx + (cy - origin.y) * dy;
            }

            arrow.style.transition = "transform .65s ease";
            arrow.style.transform =
                `translateY(-50%) rotate(${currentAngle}rad) translateX(${distance}px)`;

            setTimeout(() => {
                if (hit) {
                    status.textContent = "¡PAPOI ALCANZADO!";
                    target.classList.add("papoi-success");
                    setTimeout(() => showPapoiAftermath(game), 900);
                } else {
                    status.textContent = "¡CASI! APUNTA DE NUEVO.";
                    arrow.style.transition = "none";
                    arrow.style.transform = `translateY(-50%) rotate(${currentAngle}rad)`;
                    aiming = true;
                }
            }, 680);
        }

        arena.addEventListener("pointerdown", event => {
            if (event.button !== 0) return;
            aimAt(event.clientX, event.clientY);
            shoot();
        });

        const origin = getOrigin();
        const rect = arena.getBoundingClientRect();
        aimAt(rect.left + origin.x + 300, rect.top + origin.y - 100);
    }

    // ==================================================
    // PAPOI
    // ==================================================

    function showPapoiAftermath(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen";

        screen.innerHTML = `
            <img class="papoi-face" src="papoi.png" alt="Papoi">
            <h2>¿POR QUÉ ME MATASTE, MAR?</h2>
            <p>No podré cocinar más papafritas los viernes de papafrita. ¡Tenía un regalo para ti!</p>
            <button class="papoi-button" id="revivePapoi">
                REVIVIR A PAPOI PARA MÁS VIERNES DE PAPAFRITA
            </button>
        `;

        showOverlay(game, screen);

        screen.querySelector("#revivePapoi").addEventListener("click", () => {
            showLetterScene(game);
        });
    }

    // ==================================================
    // CARTA DEL SOBRE
    // ==================================================

    function showLetterScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen";

        screen.innerHTML = `
            <h2>UN MENSAJE PARA MAR</h2>

            <div class="envelope" id="envelope">
                <div class="envelope-heart">♥</div>
            </div>

            <p id="envelopeHint">PULSA EL SOBRE PARA ABRIR TU CARTA</p>

            <div class="letter-paper" id="letterPaper">
                No puedo rendirme, Mar.
                No quiero estar con nadie más.
            </div>

            <button class="papoi-button" id="toFlower" style="display:none">
                CONTINUAR
            </button>
        `;

        showOverlay(game, screen);

        const envelope = screen.querySelector("#envelope");
        const hint = screen.querySelector("#envelopeHint");
        const paper = screen.querySelector("#letterPaper");
        const button = screen.querySelector("#toFlower");

        envelope.addEventListener("click", () => {
            if (envelope.classList.contains("open")) return;

            envelope.classList.add("open");
            hint.textContent = "TU CARTA...";
            paper.classList.add("visible");
            button.style.display = "inline-block";
        });

        button.addEventListener("click", () => {
            showFlowerScene(game);
        });
    }

    // ==================================================
    // ROSA GIGANTE
    // ==================================================

    function showFlowerScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen flower-screen";

        screen.innerHTML = `
            <div class="flower-title">UNA FLOR PARA TI, MAR</div>

            <div class="flower">
                <div class="flower-glow"></div>
                <div class="flower-stem"></div>
                <div class="flower-leaf"></div>
                <div class="flower-leaf second"></div>
                <div id="flowerPetals"></div>
                <div class="flower-center"></div>
            </div>

            <div class="flower-subtitle">TE AMO, MAR</div>

            <button class="papoi-button flower-continue" id="flowerContinue">
                CONTINUAR
            </button>
        `;

        showOverlay(game, screen);

        const petals = screen.querySelector("#flowerPetals");

        for (let i = 0; i < 12; i++) {
            const petal = document.createElement("div");
            petal.className = "flower-petal";
            petal.style.rotate = `${i * 30}deg`;
            petal.style.setProperty("--delay", `${i * 0.13}s`);
            petal.style.setProperty("--layer", i < 6 ? "3" : "4");

            const word = document.createElement("span");
            word.className = "petal-word";
            word.textContent = "TE AMO";

            petal.appendChild(word);
            petals.appendChild(petal);
        }

        for (let i = 0; i < 24; i++) {
            const sparkle = document.createElement("div");
            sparkle.className = "flower-sparkle";
            sparkle.style.left = `${10 + Math.random() * 80}%`;
            sparkle.style.top = `${10 + Math.random() * 80}%`;
            sparkle.style.animationDelay = `${Math.random() * 3}s`;
            sparkle.style.animationDuration = `${1.5 + Math.random() * 2}s`;
            screen.appendChild(sparkle);
        }

        screen.querySelector("#flowerContinue").addEventListener("click", () => {
            showErrorScene(game);
        });
    }

    // ==================================================
    // ERROR
    // ==================================================

    function showErrorScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen error-screen";

        screen.innerHTML = `
            <div class="error-grid"></div>
            <div class="error-flash"></div>

            <div class="error-content">
                <div class="error-code">SYSTEM FAILURE // 0X000012</div>
                <div class="error-heading">ERROR</div>
                <div class="error-heading">ERROR</div>
                <div class="error-heading">ERROR</div>
                <div class="error-line">FALLO CRÍTICO DEL SISTEMA</div>
                <div class="error-code">CONEXIÓN INTERRUMPIDA...</div>
                <div class="error-code">INICIANDO PROTOCOLO DE SEGURIDAD</div>
            </div>
        `;

        showOverlay(game, screen);

        setTimeout(() => {
            if (!screen.isConnected) return;

            screen.style.transition = "opacity 1s";
            screen.style.opacity = "0";

            setTimeout(() => {
                if (!screen.isConnected) return;
                showScannerScene(game);
            }, 1100);
        }, 4200);
    }

    // ==================================================
    // ESCÁNER DE HUELLA
    // ==================================================

    function showScannerScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen scanner-screen";

        screen.innerHTML = `
            <div class="scanner-topline"></div>

            <div class="scanner-header">
                <div class="scanner-kicker">SISTEMA DE SEGURIDAD // ACCESO RESTRINGIDO</div>
                <h2>VERIFÍCATE</h2>
                <p>IDENTIFICACIÓN BIOMÉTRICA REQUERIDA</p>
            </div>

            <div class="scanner-frame">
                <div class="scanner-corner one"></div>
                <div class="scanner-corner two"></div>
                <div class="scanner-corner three"></div>
                <div class="scanner-corner four"></div>

                <div class="fingerprint">
                    <svg viewBox="0 0 200 200" aria-hidden="true">
                        <path d="M100 25 C58 25 30 55 30 96 C30 118 36 137 44 156"/>
                        <path d="M100 39 C67 39 44 63 44 96 C44 120 50 139 60 158"/>
                        <path d="M100 53 C76 53 58 71 58 96 C58 124 64 145 75 164"/>
                        <path d="M100 67 C84 67 72 79 72 97 C72 127 80 151 90 170"/>
                        <path d="M100 81 C92 81 86 87 86 98 C86 131 95 153 104 174"/>
                        <path d="M100 25 C142 25 170 55 170 96 C170 118 164 137 156 156"/>
                        <path d="M100 39 C133 39 156 63 156 96 C156 120 150 139 140 158"/>
                        <path d="M100 53 C124 53 142 71 142 96 C142 124 136 145 125 164"/>
                        <path d="M100 67 C116 67 128 79 128 97 C128 127 120 151 110 170"/>
                        <path d="M100 95 C100 128 111 151 120 174"/>
                        <path d="M100 109 C100 139 124 158 132 174"/>
                        <path d="M100 95 C100 128 89 151 80 174"/>
                        <path d="M100 109 C100 139 76 158 68 174"/>
                    </svg>
                </div>

                <div class="scanner-laser"></div>
            </div>

            <button class="scanner-button" id="scanButton">ESCANEAR</button>
            <div class="scanner-status" id="scannerStatus">COLOCA TU DEDO EN EL LECTOR</div>

            <div class="scanner-progress-wrap">
                <div class="scanner-progress" id="scannerProgress"></div>
            </div>

            <div class="scanner-percent" id="scannerPercent"></div>
            <div class="scanner-footer">SISTEMA FICTICIO DE VERIFICACIÓN // DISTRITO 12</div>
        `;

        showOverlay(game, screen);

        const button = screen.querySelector("#scanButton");
        const status = screen.querySelector("#scannerStatus");
        const progress = screen.querySelector("#scannerProgress");
        const percent = screen.querySelector("#scannerPercent");

        button.addEventListener("click", () => {
            if (button.disabled) return;

            button.disabled = true;
            button.textContent = "ESCANEANDO...";
            screen.classList.add("scanning");
            status.textContent = "ESPERE UN MOMENTO, POR FAVOR...";
            percent.textContent = "INICIANDO ESCÁNER...";

            let value = 0;

            const scanInterval = setInterval(() => {
                if (!screen.isConnected) {
                    clearInterval(scanInterval);
                    return;
                }

                value += Math.floor(Math.random() * 4) + 1;

                if (value >= 100) {
                    value = 100;
                    clearInterval(scanInterval);

                    progress.style.width = "100%";
                    percent.textContent = "100% // COMPLETADO";
                    status.textContent = "IDENTIDAD CONFIRMADA";

                    setTimeout(() => {
                        if (!screen.isConnected) return;
                        showVerifiedScene(game);
                    }, 1100);

                    return;
                }

                progress.style.width = value + "%";
                percent.textContent = value + "%";

                if (value < 30) {
                    status.textContent = "ANALIZANDO PATRÓN...";
                } else if (value < 65) {
                    status.textContent = "COMPROBANDO IDENTIDAD...";
                } else {
                    status.textContent = "VERIFICANDO ACCESO...";
                }
            }, 100);
        });
    }

    // ==================================================
    // VERIFICADO
    // ==================================================

    function showVerifiedScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen verified-screen";

        screen.innerHTML = `
            <div class="verified-icon">✓</div>
            <div class="verified-title">VERIFICADO</div>
            <div class="verified-divider"></div>
            <div class="verified-name">MAR SÁNCHEZ</div>
            <div class="verified-district">DISTRITO 12</div>
            <div class="verified-caption">IDENTIDAD CONFIRMADA // ACCESO AUTORIZADO</div>
        `;

        showOverlay(game, screen);

        setTimeout(() => {
            if (!screen.isConnected) return;

            screen.style.transition = "opacity 1s";
            screen.style.opacity = "0";

            setTimeout(() => {
                if (!screen.isConnected) return;
                showDossierScene(game);
            }, 1100);
        }, 2300);
    }

    // ==================================================
    // EXPEDIENTE CLASIFICADO
    // ==================================================

    function showDossierScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen dossier-screen";

        screen.innerHTML = `
            <div class="dossier-shell">

                <div class="dossier-topbar">
                    <span class="dossier-brand">THE CAPITOL // DATABASE</span>
                    <span class="dossier-live">● SISTEMA ACTIVO</span>
                    <span>ARCHIVO 012-M</span>
                </div>

                <div class="dossier-heading">
                    <div>
                        <h2>ARCHIVO CLASIFICADO</h2>
                        <p>PERFIL DE LA VENCEDORA // DISTRITO 12</p>
                    </div>
                    <div class="dossier-stamp">CONFIDENCIAL</div>
                </div>

                <div class="dossier-main">

                    <div class="surveillance-panel">
                        <div class="surveillance-top">
                            <span>● CAM 07 // LIVE FEED</span>
                            <span>REC</span>
                        </div>

                        <div class="surveillance-photo">
                            <img src="marsie.png" alt="Fotografía de vigilancia de Mar"
                                onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(135deg,#252b33,#080a0e)';this.parentElement.insertAdjacentHTML('beforeend','<div style=&quot;position:absolute;inset:0;display:grid;place-items:center;color:#ff6570;font:12px monospace;text-align:center;padding:20px&quot;>IMAGEN NO ENCONTRADA<br><br>COMPRUEBA QUE marsie.png ESTÁ JUNTO A index.html</div>')">

                            <div class="camera-corners"></div>
                            <div class="camera-crosshair"></div>
                        </div>

                        <div class="camera-footer">
                            <span>CAPTURA DE VIGILANCIA</span>
                            <span>SEÑAL: 98.7%</span>
                        </div>

                        <div class="camera-footer">
                            <span>SUJETO: IDENTIFICADO</span>
                            <span>CAM_07</span>
                        </div>
                    </div>

                    <div class="dossier-info">

                        <div class="dossier-namebox">
                            <small>IDENTIDAD CONFIRMADA // SUJETO 012</small>
                            <h3>MAR SÁNCHEZ</h3>
                            <span>DISTRITO 12 · PANEM</span>
                        </div>

                        <div class="dossier-alert">
                            <strong>⚠ EN BUSCA POR EL CAPITOLIO</strong>
                            <span>ESTADO: OBJETIVO LOCALIZADO</span>
                        </div>

                        <div class="dossier-grid">

                            <div class="dossier-field">
                                <small>FECHA DE NACIMIENTO</small>
                                <strong>16 / 09 / 2005</strong>
                            </div>

                            <div class="dossier-field">
                                <small>EDAD</small>
                                <strong>21 AÑOS</strong>
                            </div>

                            <div class="dossier-field wide">
                                <small>CLASIFICACIÓN</small>
                                <strong>GANADORA DE LOS ÚLTIMOS JUEGOS DEL HAMBRE</strong>
                            </div>

                            <div class="dossier-field">
                                <small>COMIDA FAVORITA</small>
                                <strong>CHOCOLATE</strong>
                            </div>

                            <div class="dossier-field">
                                <small>ANIMAL FAVORITO</small>
                                <strong>GATO</strong>
                            </div>

                            <div class="dossier-field wide">
                                <small>ARMA CARACTERÍSTICA</small>
                                <strong>ARCO</strong>
                            </div>

                        </div>
                    </div>
                </div>

                <div class="dossier-bottom">
                    <div class="dossier-warning">
                        ACCESO RESTRINGIDO · ARCHIVO FICTICIO DEL CAPITOLIO<br>
                        TODA LA INFORMACIÓN SE PRESENTA COMO PARTE DE ESTA SORPRESA
                    </div>

                    <button class="dossier-continue" id="dossierContinue">
                        CONTINUAR →
                    </button>
                </div>

            </div>
        `;

        showOverlay(game, screen);

        screen.querySelector("#dossierContinue").addEventListener("click", () => {
            showMessagesScene(game);
        });
    }

    // ==================================================
    // MENSAJES NO LEÍDOS
    // ==================================================

    function showMessagesScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen messages-screen";

        screen.innerHTML = `
            <div class="messages-shell">

                <div class="messages-topbar">
                    <span>CAPITOL NETWORK</span>
                    <span>CONEXIÓN SEGURA</span>
                </div>

                <h2 class="messages-title">MENSAJES</h2>

                <div class="messages-subtitle">
                    BANDEJA DE ENTRADA // 1 MENSAJE SIN LEER
                </div>

                <button class="message-card" id="openPersonalMessage">
                    <div class="message-icon">✉</div>

                    <div class="message-details">
                        <strong>MENSAJE PERSONAL</strong>
                        <small>De: REMITENTE DESCONOCIDO</small>
                        <small>Asunto: PARA MAR</small>
                    </div>

                    <div class="message-unread">● NUEVO</div>
                </button>

                <div class="messages-footer">
                    PULSA SOBRE EL MENSAJE PARA DESCIFRAR SU CONTENIDO
                </div>

            </div>
        `;

        showOverlay(game, screen);

        screen.querySelector("#openPersonalMessage").addEventListener("click", () => {
            showPersonalNoteScene(game);
        });
    }



function showPersonalNoteScene(game) {
    const screen = document.createElement("div");
    screen.className = "papoi-fullscreen personal-note-screen";

   
const paragraphs = [
    `Quería decirte que soy un gilipollss, si , pero te quiero mar, no quiero estar con nadie más, me quedé contigo para mejorar, no puedo dejar de luchar por que te quiero.

La vida es corta, y bella, tengo a Dios , a mi familia, amigos, y tmb a ti. No soy perfecto sabes, estoy aprendiendo a amar, y saber que es el amor, sé que tú tmp sabes y estás aprendiendo porque nadie nace sabiendo.

Lo único que sé a ciencia cierta que amar no es pelearse y huir, amar no es dejar de intentarlo y amar no es abandonar, amar es tener a alguien para siempre y querer que esté contigo, por eso lo sigo intentando.

No puedo remediar los errores del pasado, pero puedo con acciones hacer que desvanezcan, cuando estamos juntos siempre prometemos muchas cosas, y cuando nos separamos las incumplimos, por eso no me rindo , porque prometimos estar hasta el final.

Porfavor , no dejes que me rinda, no quiero hacerlo, no quiero pelearme con otra persona, quiero que seas tú, solo yo quiero ver cómo dejas un palo en mitad de la pantalla del proyector y te enfadas conmigo por querer quitarlo.

Quiero ser yo quien vea cómo el sofá te pega en el pie, y tener que pegarle al sofá para defenderte, cuando haces esas cosas me pareces la persona más adorable del mundo pero no te lo digo porque si no le quita la gracia a mi show.

Quiero ser yo el que esté contigo siempre, Porfavor no dejes que me rinda, y se me salen las lágrimas mientras escribo esto porque ahora me van a torturar y hacerme pensar que eres mala persona, pero yo sé que no es así.

Lucha mar lucha hasta el final , te quiero`
];

    ;

    // Continúa aquí el resto de tu función original.


    screen.innerHTML = `
        <div class="love-message-window">

            <div class="love-message-topbar">
                <div class="love-message-avatar">M</div>

                <div class="love-message-sender">
                    <strong>REMITENTE DESCONOCIDO</strong>
                    <span>Mensaje privado para Mar</span>
                </div>

                <div class="love-message-status">
                    <span></span> PRIVADO
                </div>
            </div>

            <div class="love-message-subject">
    <span>MENSAJE PERSONAL // ARCHIVO 012-M</span>
    <div class="love-message-line"></div>
</div>

            <div class="love-message-scroll" id="loveMessageScroll">
                <div class="love-message-date">
                    UNA CARTA ESCRITA PARA TI ♡
                </div>

                <div class="love-message-greeting">
                    Para Mar,
                </div>

                <div class="love-message-paragraphs" id="personalNoteText"></div>

    
            </div>

            <div class="love-message-bottom">
                <span>♡ MENSAJE PERSONAL · 1 DE 1</span>

                <button id="exitMessage" class="love-message-exit">
                    SALIR DEL MENSAJE →
                </button>
            </div>

        </div>
    `;

    showOverlay(game, screen);

    const textContainer = screen.querySelector("#personalNoteText");

    paragraphs.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        textContainer.appendChild(p);
    });

    screen.querySelector("#exitMessage").addEventListener("click", () => {
        showUrgentMessageScene(game);
    });
}


    showOverlay(game, screen);

    const textContainer = screen.querySelector("#personalNoteText");

    paragraphs.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        textContainer.appendChild(p);
    });

    screen.querySelector("#exitMessage").addEventListener("click", () => {
        showUrgentMessageScene(game);
    });


function showUrgentMessageScene(game) {
    const screen = document.createElement("div");
    screen.className = "papoi-fullscreen urgent-screen";

    screen.innerHTML = `
        <div class="urgent-notification" id="openUrgentBook">

            <div class="urgent-label">
                <span class="urgent-dot">●</span>
                NUEVO MENSAJE URGENTE
            </div>

            <div class="urgent-description">
                MENSAJE ENVIADO JUSTO AHORA
            </div>

            <div class="urgent-description">
                PULSA AQUÍ PARA ABRIRLO
            </div>

        </div>
    `;

    showOverlay(game, screen);

    screen.querySelector("#openUrgentBook").addEventListener("click", () => {
        showPhotoBookScene(game);
    });
}

    // ==================================================
    // CARTA PERSONAL Y BOTÓN SALIR
    // ==================================================

    
function showPhotoBookScene(game) {
    const screen = document.createElement("div");
    screen.className = "papoi-fullscreen photo-book-screen";

    const pages = [
        {
            phrase: "Si me sigues queriendo, no me rendiré.",
            image: "foto1.jpeg"
        },
        {
            phrase: "Dos contra un problema.",
            image: "fto2.jpeg"
        },
        {
            phrase: "Todos los problemas se pueden resolver.",
            image: "fto3.jpeg"
        },
        {
            phrase: "Lo siento, Mar.",
            image: "ftto4.jpeg"
        },
        {
            phrase: "Eres muy dulce.",
            image: "foto5.jpeg.jpeg"
        },
        {
            phrase: "It's only me and you.",
            image: "foto6.jpeg.jpeg"
        },
        {
            phrase: "Quiero volver a verte.",
            image: "foto7.jpeg.jpeg"
        },
        {
            phrase: "Mi tarta de fresa 🍓",
            image: "foto8.jpeg.jpeg"
        }
    ];

    screen.innerHTML = `
        <div class="photo-book">

            <div class="photo-book-counter" id="bookCounter">
                PÁGINA 1 DE 8
            </div>

            <div class="photo-book-phrase" id="bookPhrase"></div>

            <img
                class="photo-book-image"
                id="bookImage"
                src=""
                alt="Fotografía del recuerdo"
            >

            <div class="photo-book-fallback" id="bookFallback"></div>

            <div class="photo-book-controls">

                <button class="papoi-button" id="previousPage">
                    ← ANTERIOR
                </button>

                <button class="papoi-button" id="nextPage">
                    SIGUIENTE →
                </button>

            </div>

        </div>
    `;

    showOverlay(game, screen);

    let currentPage = 0;

    const counter = screen.querySelector("#bookCounter");
    const phrase = screen.querySelector("#bookPhrase");
    const image = screen.querySelector("#bookImage");
    const fallback = screen.querySelector("#bookFallback");
    const previous = screen.querySelector("#previousPage");
    const next = screen.querySelector("#nextPage");

    function renderPage() {
        const page = pages[currentPage];

        counter.textContent = `PÁGINA ${currentPage + 1} DE ${pages.length}`;
        phrase.textContent = page.phrase;

        image.style.display = "block";
        fallback.style.display = "none";

        image.onerror = () => {
            image.style.display = "none";
            fallback.style.display = "grid";

            fallback.textContent =
                `NO SE HA PODIDO CARGAR: ${page.image}. Comprueba que el nombre y la extensión sean correctos y que la foto esté junto a index.html.`;
        };

        image.onload = () => {
            image.style.display = "block";
            fallback.style.display = "none";
        };

        image.src = page.image;

        previous.disabled = currentPage === 0;

        next.textContent = currentPage === pages.length - 1
            ? "FINALIZAR"
            : "SIGUIENTE →";
    }

    previous.addEventListener("click", () => {
        if (currentPage > 0) {
            currentPage--;
            renderPage();
        }
    });

    next.addEventListener("click", () => {
        if (currentPage < pages.length - 1) {
            currentPage++;
            renderPage();
        } else {
            showEndingScene(game);
        }
    });

    renderPage();
}


        showOverlay(game, screen);

        let currentPage = 0;

        const counter = screen.querySelector("#bookCounter");
        const phrase = screen.querySelector("#bookPhrase");
        const image = screen.querySelector("#bookImage");
        const fallback = screen.querySelector("#bookFallback");
        const previous = screen.querySelector("#previousPage");
        const next = screen.querySelector("#nextPage");

        function renderPage() {
            const page = pages[currentPage];

            counter.textContent = `PÁGINA ${currentPage + 1} DE 4`;
            phrase.textContent = page.phrase;

            image.style.display = "block";
            fallback.style.display = "none";

            image.onerror = () => {
                image.style.display = "none";
                fallback.style.display = "grid";

                fallback.textContent =
                    `NO SE HA PODIDO CARGAR: ${page.image}. Comprueba que el nombre y la extensión sean correctos y que la foto esté junto a index.html.`;
            };

            image.onload = () => {
                image.style.display = "block";
                fallback.style.display = "none";
            };

            image.src = page.image;

            previous.disabled = currentPage === 0;

            next.textContent = currentPage === 3
                ? "FINALIZAR"
                : "SIGUIENTE →";
        }

        previous.addEventListener("click", () => {
            if (currentPage > 0) {
                currentPage--;
                renderPage();
            }
        });

        next.addEventListener("click", () => {
            if (currentPage < 3) {
                currentPage++;
                renderPage();
            } else {
                showEndingScene(game);
            }
        });

        renderPage();
    
    // ==================================================
    // ESCENA FINAL: EXPEDIENTE CERRADO
    // ==================================================

    function showEndingScene(game) {
        const screen = document.createElement("div");
        screen.className = "papoi-fullscreen ending-screen";

       
screen.innerHTML = `
    <div class="ending-stars"></div>
    <div class="ending-orb"></div>

    <div class="ending-content">

        <div class="ending-title">
            MI SINSAJO
        </div>

        <div class="ending-line"></div>

        <div class="ending-message">

            <div class="ending-phrase">
                Amar también es aprender
            </div>

            <div class="ending-phrase">
                La confianza se construye
            </div>

            <div class="ending-phrase">
                Ninguna relación es perfecta
            </div>

            <div class="ending-phrase">
                Lo importante no es no equivocarse, sino aprender
            </div>

        </div>

        <div class="ending-line"></div>

        <div class="ending-personal">
            Ha llevado bastante tiempo hacer todo esto,
            y también unas cuantas rayaduras de cabeza
            con el PC.

            Espero que te haya gustado y que hayas
            disfrutado de la sorpresa.

            <br><br>

            <span class="ending-dedication">
                Está hecho por mí, únicamente para vos
            </span>

            <br><br>

            Si quieres, puedes volver a vivirlo
            saliendo y entrando de nuevo del enlace.
        </div>

        <div class="ending-footer">
            Que tengas buenas noches, Papoi
        </div>

        <button class="ending-close" id="closeEnding">
            CERRAR
        </button>

    </div>
`;

        showOverlay(game, screen);

        screen.querySelector("#closeEnding").addEventListener("click", () => {
            game.classList.remove("overlay-mode");
            game.querySelectorAll(".papoi-fullscreen").forEach(s => s.remove());
            showScene(intro);
        });
    }

    // ==================================================
    // GALAXIA 3D
    // ==================================================

    function createUniverse() {
        if (typeof THREE === "undefined") {
            galaxyMessage.classList.add("visible");
            galaxyMessage.querySelector("p").textContent =
                "No se ha podido cargar el motor 3D. Comprueba tu conexión.";
            return;
        }

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x01010a);
        scene.fog = new THREE.FogExp2(0x08051b, 0.0007);

        const camera = new THREE.PerspectiveCamera(
            65, innerWidth / innerHeight, 0.1, 1800
        );
        camera.position.set(0, 0, 115);

        const renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            powerPreference: "high-performance"
        });

        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
        renderer.setSize(innerWidth, innerHeight);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.3;

        function makeGlow() {
            const c = document.createElement("canvas");
            c.width = c.height = 256;
            const ctx = c.getContext("2d");
            const g = ctx.createRadialGradient(128,128,0,128,128,128);

            g.addColorStop(0,"rgba(255,255,255,1)");
            g.addColorStop(.12,"rgba(255,255,255,.8)");
            g.addColorStop(.35,"rgba(255,255,255,.2)");
            g.addColorStop(1,"rgba(255,255,255,0)");

            ctx.fillStyle = g;
            ctx.fillRect(0,0,256,256);
            return new THREE.CanvasTexture(c);
        }

        const glow = makeGlow();
        const galaxy = new THREE.Group();
        scene.add(galaxy);

        const palette = [
            0x3420a8,0x5930e8,0x176bdc,0x28b9ed,
            0xd52baf,0xf17bba,0xffc58a
        ];

        for (let arm = 0; arm < 6; arm++) {
            const positions = [];
            const colors = [];

            for (let i = 0; i < 18000; i++) {
                const radius = Math.pow(Math.random(),.7) * 52;
                const angle = arm * Math.PI * 2 / 6 +
                    radius * .22 +
                    (Math.random()-.5) * (.08+radius*.009);

                const spread = 2.8 * (.3+radius*.025);

                positions.push(
                    Math.cos(angle)*radius+(Math.random()-.5)*spread,
                    (Math.random()-.5)*(.8+radius*.07),
                    Math.sin(angle)*radius+(Math.random()-.5)*spread
                );

                const color = new THREE.Color(
                    palette[Math.floor(Math.random()*palette.length)]
                ).multiplyScalar(.55+Math.random()*.8);

                colors.push(color.r,color.g,color.b);
            }

            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute(
                "position",new THREE.Float32BufferAttribute(positions,3)
            );
            geometry.setAttribute(
                "color",new THREE.Float32BufferAttribute(colors,3)
            );

            galaxy.add(new THREE.Points(
                geometry,
                new THREE.PointsMaterial({
                    size:.13,
                    vertexColors:true,
                    transparent:true,
                    opacity:.92,
                    blending:THREE.AdditiveBlending,
                    depthWrite:false
                })
            ));
        }

        const dustPositions = [];
        const dustColors = [];

        for (let i = 0; i < 28000; i++) {
            const angle = Math.random()*Math.PI*2;
            const radius = Math.sqrt(Math.random())*50;

            dustPositions.push(
                Math.cos(angle)*radius,
                (Math.random()-.5)*(1+radius*.12),
                Math.sin(angle)*radius
            );

            const color = new THREE.Color(
                palette[Math.floor(Math.random()*palette.length)]
            ).multiplyScalar(.3+Math.random()*.7);

            dustColors.push(color.r,color.g,color.b);
        }

        const dustGeometry = new THREE.BufferGeometry();
        dustGeometry.setAttribute(
            "position",new THREE.Float32BufferAttribute(dustPositions,3)
        );
        dustGeometry.setAttribute(
            "color",new THREE.Float32BufferAttribute(dustColors,3)
        );

        const dust = new THREE.Points(
            dustGeometry,
            new THREE.PointsMaterial({
                size:.22,
                vertexColors:true,
                transparent:true,
                opacity:.32,
                blending:THREE.AdditiveBlending,
                depthWrite:false
            })
        );

        galaxy.add(dust);

        const coreGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map:glow,
                color:0xffc58a,
                transparent:true,
                blending:THREE.AdditiveBlending
            })
        );

        coreGlow.scale.set(35,35,1);
        galaxy.add(coreGlow);

        const core = new THREE.Mesh(
            new THREE.SphereGeometry(3.2,48,48),
            new THREE.MeshBasicMaterial({color:0xffe6c1})
        );
        galaxy.add(core);

        const backgroundPositions = [];

        for (let i = 0; i < 18000; i++) {
            backgroundPositions.push(
                (Math.random()-.5)*600,
                (Math.random()-.5)*420,
                (Math.random()-.5)*600
            );
        }

        const backgroundGeometry = new THREE.BufferGeometry();
        backgroundGeometry.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(backgroundPositions,3)
        );

        const backgroundStars = new THREE.Points(
            backgroundGeometry,
            new THREE.PointsMaterial({
                color:0xffffff,
                size:.2,
                transparent:true,
                opacity:.85
            })
        );

        scene.add(backgroundStars);

        const marStar = new THREE.Group();
        marStar.position.set(0,0,0);
        scene.add(marStar);

        const marCore = new THREE.Mesh(
            new THREE.SphereGeometry(.9,64,64),
            new THREE.MeshBasicMaterial({color:0xfff0c5})
        );
        marStar.add(marCore);

        const marGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map:glow,
                color:0xffc16d,
                transparent:true,
                blending:THREE.AdditiveBlending
            })
        );

        marGlow.scale.set(13,13,1);
        marStar.add(marGlow);

        const duration = 30000;
        let startTime = null;
        let finished = false;

        function animate(time) {
            requestAnimationFrame(animate);

            if (startTime === null) startTime = time;

            const progress = Math.min((time-startTime)/duration,1);
            const eased = 1-Math.pow(1-progress,3);

            galaxy.rotation.y += .00022;
            galaxy.rotation.z = Math.sin(time*.00012)*.018;
            dust.rotation.y -= .00012;
            backgroundStars.rotation.y += .00001;

            camera.position.z = 115-eased*108;
            camera.position.x = Math.sin(progress*Math.PI*2)*(1-progress)*5;
            camera.position.y = Math.cos(progress*Math.PI*3)*(1-progress)*3;

            camera.lookAt(0,0,0);

            const pulse = 1+Math.sin(time*.0025)*.06;
            marCore.scale.setScalar(pulse);
            marGlow.scale.set(13*pulse,13*pulse,1);

            renderer.render(scene,camera);

            if (progress >= 1 && !finished) {
                finished = true;
                setTimeout(() => {
                    galaxyMessage.classList.add("visible");
                },1000);
            }
        }

        animate(0);

        window.addEventListener("resize",() => {
            camera.aspect = innerWidth/innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(innerWidth,innerHeight);
        });
    }
});
