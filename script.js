"use strict";

(() => {
    const root = document.documentElement;
    const themeButton = document.getElementById("theme-toggle");
    const menuButton = document.getElementById("menu-toggle");
    const menuPanel = document.getElementById("menu-panel");
    const homeLink = document.querySelector(".logo");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function syncThemeControl() {
        if (!themeButton) return;

        const isLight = root.dataset.theme === "light";
        themeButton.textContent = isLight ? "Dark" : "Light";
        themeButton.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
        themeButton.setAttribute("aria-pressed", String(isLight));

        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
            themeMeta.setAttribute("content", isLight ? "#f7f7f5" : "#08090d");
        }
    }

    if (themeButton) {
        themeButton.addEventListener("click", () => {
            const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
            root.dataset.theme = nextTheme;
            try {
                localStorage.setItem("portfolio-theme", nextTheme);
            } catch (error) {
                // Theme remains functional when storage is unavailable.
            }
            syncThemeControl();
        });
        syncThemeControl();
    }

    function setMenu(open) {
        if (!menuButton || !menuPanel) return;
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        menuButton.textContent = open ? "Close" : "Menu";
        menuPanel.setAttribute("aria-hidden", String(!open));
        menuPanel.classList.toggle("active", open);
    }

    if (menuButton && menuPanel) {
        menuButton.addEventListener("click", () => {
            setMenu(menuButton.getAttribute("aria-expanded") !== "true");
        });

        menuPanel.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setMenu(false));
        });

        if (homeLink) homeLink.addEventListener("click", () => setMenu(false));

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenu(false);
                menuButton.focus();
            }
        });
    }

    const yearElement = document.getElementById("year");
    if (yearElement) yearElement.textContent = String(new Date().getFullYear());

    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reducedMotionQuery.matches) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        reveals.forEach((element) => revealObserver.observe(element));
    } else {
        reveals.forEach((element) => element.classList.add("is-visible"));
    }

    const sections = document.querySelectorAll("main section[id]");
    const navLinks = menuPanel ? menuPanel.querySelectorAll("a[href^='#']") : [];
    if ("IntersectionObserver" in window && navLinks.length) {
        const activeObserver = new IntersectionObserver((entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visible) return;

            navLinks.forEach((link) => {
                const active = link.getAttribute("href") === `#${visible.target.id}`;
                if (active) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }, { rootMargin: "-25% 0px -55%", threshold: [0.05, 0.25, 0.5] });
        sections.forEach((section) => activeObserver.observe(section));
    }

    class NeuralNetwork {
        constructor(canvas) {
            this.canvas = canvas;
            this.context = canvas.getContext("2d");
            this.animationFrame = 0;
            this.running = false;
            this.visible = true;
            this.nodes = [];
            this.connections = [];
            this.resizeObserver = null;
            this.boundFrame = this.frame.bind(this);
            this.boundResize = this.resize.bind(this);
            this.init();
        }

        init() {
            if (!this.context) return;
            this.resize();
            if ("ResizeObserver" in window) {
                this.resizeObserver = new ResizeObserver(this.boundResize);
                this.resizeObserver.observe(this.canvas.parentElement);
            } else {
                window.addEventListener("resize", this.boundResize);
            }
            if (reducedMotionQuery.matches) {
                this.draw(0);
            } else {
                this.start();
            }
        }

        resize() {
            const rect = this.canvas.getBoundingClientRect();
            const width = rect.width;
            const height = rect.height;
            if (!width || !height) return;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            this.canvas.width = Math.round(width * dpr);
            this.canvas.height = Math.round(height * dpr);
            this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
            this.width = width;
            this.height = height;
            this.buildNetwork();
            if (reducedMotionQuery.matches) this.draw(0);
        }

        buildNetwork() {
            const mobile = this.width < 520;
            this.centerX = this.width / 2;
            this.centerY = this.height / 2;
            this.radius = Math.min(this.height * 0.36, this.width * 0.15, 118);

            const nodeCount = mobile ? 96 : 174;
            const goldenAngle = Math.PI * (3 - Math.sqrt(5));
            this.nodes = Array.from({ length: nodeCount }, (_, index) => {
                const y = 1 - (2 * (index + 0.5)) / nodeCount;
                const ring = Math.sqrt(1 - y * y);
                const angle = goldenAngle * index + Math.sin(index * 9.17) * 0.035;
                return {
                    x: ring * Math.cos(angle),
                    y,
                    z: ring * Math.sin(angle),
                    phase: index * 2.399
                };
            });

            const edgeKeys = new Set();
            this.connections = [];
            this.nodes.forEach((node, sourceIndex) => {
                this.nodes
                    .map((other, targetIndex) => ({
                        targetIndex,
                        distance: Math.hypot(node.x - other.x, node.y - other.y, node.z - other.z)
                    }))
                    .filter((point) => point.targetIndex !== sourceIndex)
                    .sort((a, b) => a.distance - b.distance)
                    .slice(0, mobile ? 5 : 6)
                    .forEach(({ targetIndex }) => {
                        const first = Math.min(sourceIndex, targetIndex);
                        const second = Math.max(sourceIndex, targetIndex);
                        const key = `${first}:${second}`;
                        if (edgeKeys.has(key)) return;
                        edgeKeys.add(key);
                        this.connections.push({ source: first, target: second });
                    });
            });

            const routeCount = mobile ? 4 : 6;
            this.routes = [];
            [-1, 1].forEach((side) => {
                for (let lane = 0; lane < routeCount; lane += 1) {
                    const progress = lane / (routeCount - 1);
                    const startX = side < 0 ? 0 : this.width;
                    const bendX = side < 0 ? this.width * 0.2 : this.width * 0.8;
                    const endX = this.centerX + side * this.radius * 1.12;
                    const startY = this.height * (0.12 + progress * 0.76);
                    const targetY = this.centerY + (progress - 0.5) * this.radius * 1.05;
                    this.routes.push({
                        side,
                        lane,
                        phase: progress + (side < 0 ? 0 : 0.5),
                        points: [
                            { x: startX, y: startY },
                            { x: bendX, y: startY },
                            { x: bendX, y: targetY },
                            { x: endX, y: targetY }
                        ]
                    });
                }
            });

            const streamCount = mobile ? 5 : 8;
            this.streams = Array.from({ length: streamCount }, (_, index) => ({
                offset: (index - (streamCount - 1) / 2) * this.height * 0.029,
                amplitude: this.height * (0.085 + (index % 3) * 0.014),
                phase: index * 0.31,
                speed: index % 2 === 0 ? 1 : -1
            }));
        }

        start() {
            if (this.running || !this.visible || document.hidden || reducedMotionQuery.matches) return;
            this.running = true;
            this.animationFrame = window.requestAnimationFrame(this.boundFrame);
        }

        stop() {
            this.running = false;
            if (this.animationFrame) {
                window.cancelAnimationFrame(this.animationFrame);
                this.animationFrame = 0;
            }
        }

        frame(time) {
            if (!this.running) return;
            if (!this.visible || document.hidden) {
                this.stop();
                return;
            }
            this.draw(time * 0.001);
            this.animationFrame = window.requestAnimationFrame(this.boundFrame);
        }

        draw(time) {
            if (!this.context) return;
            this.context.clearRect(0, 0, this.width, this.height);
            const style = getComputedStyle(root);
            const accent = style.getPropertyValue("--accent").trim();
            const accentTwo = style.getPropertyValue("--accent-2").trim();
            this.drawRoutes(time, accent, accentTwo);
            this.drawStreams(time, accent, accentTwo);
            this.drawModules(time, accent, accentTwo);
            this.drawGlobe(time, accent, accentTwo);
        }

        rgba(color, alpha) {
            const match = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
            if (!match) return color;
            let hex = match[1];
            if (hex.length === 3) hex = hex.split("").map((part) => part + part).join("");
            const red = parseInt(hex.slice(0, 2), 16);
            const green = parseInt(hex.slice(2, 4), 16);
            const blue = parseInt(hex.slice(4, 6), 16);
            return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        }

        drawRoutes(time, accent, accentTwo) {
            const context = this.context;
            this.routes.forEach((route) => {
                const points = route.points;
                const gradient = context.createLinearGradient(
                    points[0].x,
                    points[0].y,
                    points[points.length - 1].x,
                    points[points.length - 1].y
                );
                gradient.addColorStop(0, this.rgba(accent, 0.14));
                gradient.addColorStop(0.55, this.rgba(route.lane % 2 === 0 ? accentTwo : accent, 0.66));
                gradient.addColorStop(1, this.rgba(accent, 0.46));
                context.beginPath();
                context.moveTo(points[0].x, points[0].y);
                points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
                context.strokeStyle = gradient;
                context.lineWidth = route.lane % 2 === 0 ? 1.2 : 0.84;
                context.lineJoin = "round";
                context.lineCap = "round";
                context.shadowColor = route.side < 0 ? accentTwo : accent;
                context.shadowBlur = route.lane % 2 === 0 ? 7 : 3;
                context.stroke();
                context.shadowBlur = 0;

                points.slice(1, -1).forEach((point) => {
                    context.beginPath();
                    context.arc(point.x, point.y, 1.8, 0, Math.PI * 2);
                    context.fillStyle = this.rgba(accentTwo, 0.6);
                    context.shadowColor = accentTwo;
                    context.shadowBlur = 4;
                    context.fill();
                    context.shadowBlur = 0;
                });

                if (!reducedMotionQuery.matches) {
                    const packet = this.pointOnPath(points, (time * 0.11 + route.phase) % 1);
                    const glow = context.createRadialGradient(packet.x, packet.y, 0, packet.x, packet.y, 7);
                    glow.addColorStop(0, this.rgba(accentTwo, 0.95));
                    glow.addColorStop(1, this.rgba(accentTwo, 0));
                    context.beginPath();
                    context.arc(packet.x, packet.y, 7, 0, Math.PI * 2);
                    context.fillStyle = glow;
                    context.fill();
                    context.beginPath();
                    context.arc(packet.x, packet.y, 1.35, 0, Math.PI * 2);
                    context.fillStyle = accentTwo;
                    context.fill();
                }
            });
        }

        pointOnPath(points, progress) {
            const segments = [];
            let totalLength = 0;
            for (let index = 1; index < points.length; index += 1) {
                const first = points[index - 1];
                const second = points[index];
                const length = Math.hypot(second.x - first.x, second.y - first.y);
                totalLength += length;
                segments.push({ first, second, length });
            }

            let remaining = progress * totalLength;
            for (const segment of segments) {
                if (remaining <= segment.length) {
                    const ratio = segment.length ? remaining / segment.length : 0;
                    return {
                        x: segment.first.x + (segment.second.x - segment.first.x) * ratio,
                        y: segment.first.y + (segment.second.y - segment.first.y) * ratio
                    };
                }
                remaining -= segment.length;
            }
            return points[points.length - 1];
        }

        drawStreams(time, accent, accentTwo) {
            const context = this.context;
            const gradient = context.createLinearGradient(0, this.centerY, this.width, this.centerY);
            gradient.addColorStop(0, this.rgba(accent, 0.08));
            gradient.addColorStop(0.35, this.rgba(accent, 0.46));
            gradient.addColorStop(0.5, this.rgba(accentTwo, 0.62));
            gradient.addColorStop(0.72, this.rgba(accent, 0.48));
            gradient.addColorStop(1, this.rgba(accentTwo, 0.08));

            this.streams.forEach((stream, index) => {
                context.beginPath();
                for (let sample = 0; sample <= 64; sample += 1) {
                    const x = (sample / 64) * this.width;
                    const wave = Math.sin(x * 0.009 + time * 0.52 * stream.speed + stream.phase)
                        * stream.amplitude;
                    const detail = Math.sin(x * 0.018 - time * 0.3 + stream.phase)
                        * stream.amplitude * 0.12;
                    const y = this.centerY + stream.offset + wave + detail;
                    if (sample === 0) context.moveTo(x, y);
                    else context.lineTo(x, y);
                }
                context.strokeStyle = gradient;
                context.globalAlpha = index % 3 === 0 ? 0.82 : 0.52;
                context.lineWidth = index % 3 === 0 ? 1.4 : 0.8;
                context.shadowColor = index % 2 === 0 ? accentTwo : accent;
                context.shadowBlur = index % 3 === 0 ? 7 : 3;
                context.stroke();
                context.globalAlpha = 1;
                context.shadowBlur = 0;
            });
        }

        drawModules(time, accent, accentTwo) {
            const scale = Math.min(1, this.width / 900);
            this.drawNeuronModule(this.width * 0.28, this.height * 0.25, scale, time, accentTwo, accent);
            this.drawNeuronModule(this.width * 0.28, this.height * 0.75, scale, time + 1.2, accent, accentTwo);
            this.drawNeuronModule(this.width * 0.72, this.height * 0.25, scale, time + 0.6, accent, accentTwo);
            this.drawNeuronModule(this.width * 0.72, this.height * 0.75, scale, time + 1.8, accentTwo, accent);
            if (this.width >= 600) {
                this.drawDataModule(this.width * 0.86, this.height * 0.25, scale, accent, accentTwo);
                this.drawDataModule(this.width * 0.86, this.height * 0.75, scale, accentTwo, accent);
            }
        }

        drawNeuronModule(centerX, centerY, scale, time, accent, accentTwo) {
            const context = this.context;
            const controlX = (centerX + this.centerX) / 2;
            const controlY = (centerY + this.centerY) / 2;
            const connector = context.createLinearGradient(centerX, centerY, this.centerX, this.centerY);
            connector.addColorStop(0, this.rgba(accent, 0.38));
            connector.addColorStop(1, this.rgba(accentTwo, 0.44));
            context.beginPath();
            context.moveTo(centerX, centerY);
            context.quadraticCurveTo(controlX, controlY, this.centerX, this.centerY);
            context.strokeStyle = connector;
            context.lineWidth = 0.9 * scale;
            context.stroke();

            if (!reducedMotionQuery.matches) {
                const progress = (time * 0.19 + (centerX < this.centerX ? 0.12 : 0.62) + centerY / this.height * 0.13) % 1;
                const inverse = 1 - progress;
                const packetX = inverse * inverse * centerX
                    + 2 * inverse * progress * controlX
                    + progress * progress * this.centerX;
                const packetY = inverse * inverse * centerY
                    + 2 * inverse * progress * controlY
                    + progress * progress * this.centerY;
                context.beginPath();
                context.arc(packetX, packetY, 2.2 * scale, 0, Math.PI * 2);
                context.fillStyle = accentTwo;
                context.shadowColor = accentTwo;
                context.shadowBlur = 7 * scale;
                context.fill();
                context.shadowBlur = 0;
            }

            const points = Array.from({ length: 8 }, (_, index) => {
                const angle = (Math.PI * 2 * index) / 8 - Math.PI / 2;
                return {
                    x: centerX + Math.cos(angle) * 29 * scale,
                    y: centerY + Math.sin(angle) * 29 * scale
                };
            });

            points.forEach((point, index) => {
                const next = points[(index + 1) % points.length];
                context.beginPath();
                context.moveTo(point.x, point.y);
                context.lineTo(next.x, next.y);
                context.moveTo(centerX, centerY);
                context.lineTo(point.x, point.y);
                context.strokeStyle = this.rgba(index % 2 ? accent : accentTwo, 0.52);
                context.lineWidth = 0.8;
                context.stroke();

                const pulse = reducedMotionQuery.matches ? 1 : 0.8 + (Math.sin(time * 1.1 + index) + 1) * 0.12;
                context.beginPath();
                context.arc(point.x, point.y, 2.6 * scale * pulse, 0, Math.PI * 2);
                context.fillStyle = index % 2 ? accent : accentTwo;
                context.shadowColor = context.fillStyle;
                context.shadowBlur = 7 * scale;
                context.fill();
                context.shadowBlur = 0;
            });

            context.beginPath();
            context.arc(centerX, centerY, 3.1 * scale, 0, Math.PI * 2);
            context.fillStyle = accentTwo;
            context.shadowColor = accentTwo;
            context.shadowBlur = 11 * scale;
            context.fill();
            context.shadowBlur = 0;
        }

        drawDataModule(centerX, baseY, scale, accent, accentTwo) {
            const platformY = baseY + 10 * scale;
            const platform = [
                { x: centerX - 43 * scale, y: platformY },
                { x: centerX - 25 * scale, y: platformY - 9 * scale },
                { x: centerX + 43 * scale, y: platformY },
                { x: centerX + 25 * scale, y: platformY + 9 * scale }
            ];
            const context = this.context;
            context.beginPath();
            context.moveTo(platform[0].x, platform[0].y);
            platform.slice(1).forEach((point) => context.lineTo(point.x, point.y));
            context.closePath();
            context.fillStyle = this.rgba(accentTwo, 0.14);
            context.fill();
            context.strokeStyle = this.rgba(accentTwo, 0.78);
            context.lineWidth = 0.9;
            context.shadowColor = accentTwo;
            context.shadowBlur = 5;
            context.stroke();
            context.shadowBlur = 0;

            [
                { x: -28, width: 19, depth: 14, height: 30 },
                { x: -5, width: 20, depth: 16, height: 53 },
                { x: 19, width: 17, depth: 13, height: 39 }
            ].forEach((bar, index) => {
                this.drawWireBlock(
                    centerX + bar.x * scale,
                    platformY,
                    bar.width * scale,
                    bar.depth * scale,
                    bar.height * scale,
                    index % 2 ? accentTwo : accent
                );
            });
        }

        drawWireBlock(x, baseY, width, depth, height, color) {
            const context = this.context;
            const top = [
                { x, y: baseY - height },
                { x: x + width, y: baseY - height + depth * 0.48 },
                { x: x + width + depth * 0.55, y: baseY - height + depth },
                { x: x + depth * 0.55, y: baseY - height + depth * 0.52 }
            ];
            const bottom = top.map((point) => ({ x: point.x, y: point.y + height }));

            context.beginPath();
            context.moveTo(top[0].x, top[0].y);
            context.lineTo(top[1].x, top[1].y);
            context.lineTo(bottom[1].x, bottom[1].y);
            context.lineTo(bottom[0].x, bottom[0].y);
            context.closePath();
            context.fillStyle = this.rgba(color, 0.09);
            context.fill();

            context.beginPath();
            context.moveTo(top[0].x, top[0].y);
            context.lineTo(top[1].x, top[1].y);
            context.lineTo(top[2].x, top[2].y);
            context.lineTo(top[3].x, top[3].y);
            context.closePath();
            context.fillStyle = this.rgba(color, 0.14);
            context.fill();

            context.beginPath();
            context.moveTo(top[0].x, top[0].y);
            top.slice(1).forEach((point) => context.lineTo(point.x, point.y));
            context.closePath();
            [[0, 0], [1, 1], [2, 2], [3, 3]].forEach(([topIndex, bottomIndex]) => {
                context.moveTo(top[topIndex].x, top[topIndex].y);
                context.lineTo(bottom[bottomIndex].x, bottom[bottomIndex].y);
            });
            context.moveTo(bottom[0].x, bottom[0].y);
            context.lineTo(bottom[1].x, bottom[1].y);
            context.lineTo(bottom[2].x, bottom[2].y);
            context.lineTo(bottom[3].x, bottom[3].y);
            context.closePath();
            context.strokeStyle = this.rgba(color, 0.88);
            context.lineWidth = 1;
            context.shadowColor = color;
            context.shadowBlur = 6;
            context.stroke();
            context.shadowBlur = 0;
        }

        drawGlobe(time, accent, accentTwo) {
            const context = this.context;
            const rotation = reducedMotionQuery.matches ? 0 : time * 0.12;
            const tilt = -0.22;
            const projected = this.nodes.map((node) => {
                const rotatedX = node.x * Math.cos(rotation) - node.z * Math.sin(rotation);
                const rotatedZ = node.x * Math.sin(rotation) + node.z * Math.cos(rotation);
                const rotatedY = node.y * Math.cos(tilt) - rotatedZ * Math.sin(tilt);
                const depth = node.y * Math.sin(tilt) + rotatedZ * Math.cos(tilt);
                return {
                    x: this.centerX + rotatedX * this.radius,
                    y: this.centerY + rotatedY * this.radius,
                    depth,
                    phase: node.phase
                };
            });

            const halo = context.createRadialGradient(
                this.centerX,
                this.centerY,
                this.radius * 0.08,
                this.centerX,
                this.centerY,
                this.radius * 1.34
            );
            halo.addColorStop(0, this.rgba(accentTwo, 0.2));
            halo.addColorStop(0.48, this.rgba(accent, 0.075));
            halo.addColorStop(1, this.rgba(accent, 0));
            context.beginPath();
            context.arc(this.centerX, this.centerY, this.radius * 1.34, 0, Math.PI * 2);
            context.fillStyle = halo;
            context.fill();

            context.save();
            context.translate(this.centerX, this.centerY);
            context.rotate(-0.2);
            context.beginPath();
            context.ellipse(0, 0, this.radius * 1.15, this.radius * 0.42, 0, 0, Math.PI * 2);
            context.strokeStyle = this.rgba(accentTwo, 0.26);
            context.lineWidth = 0.8;
            context.stroke();
            context.restore();

            this.connections.forEach((connection) => {
                const first = projected[connection.source];
                const second = projected[connection.target];
                const depth = (first.depth + second.depth) / 2;
                const angle = (Math.atan2(first.y - this.centerY, first.x - this.centerX) + Math.PI) / (Math.PI * 2);
                const color = angle < 0.52 ? accentTwo : accent;
                context.beginPath();
                context.moveTo(first.x, first.y);
                context.lineTo(second.x, second.y);
                context.strokeStyle = this.rgba(color, depth > 0 ? 0.68 : 0.16);
                context.lineWidth = depth > 0 ? 1.05 : 0.65;
                if (depth > 0.35) {
                    context.shadowColor = color;
                    context.shadowBlur = 4;
                }
                context.stroke();
                context.shadowBlur = 0;
            });

            projected.forEach((point, index) => {
                if (point.depth < -0.4 || index % 2 !== 0) return;
                const pulse = reducedMotionQuery.matches ? 1 : 0.82 + Math.sin(time * 1.3 + point.phase) * 0.16;
                const nodeRadius = (1 + Math.max(0, point.depth) * 1.2) * pulse;
                const color = index % 6 < 3 ? accentTwo : accent;
                context.beginPath();
                context.arc(point.x, point.y, nodeRadius * 3.3, 0, Math.PI * 2);
                context.fillStyle = this.rgba(color, 0.17);
                context.fill();
                context.beginPath();
                context.arc(point.x, point.y, nodeRadius, 0, Math.PI * 2);
                context.fillStyle = color;
                context.globalAlpha = 0.5 + Math.max(0, point.depth) * 0.48;
                context.fill();
                context.globalAlpha = 1;
            });

            const coreRadius = Math.max(8, this.radius * 0.12);
            context.save();
            context.translate(this.centerX, this.centerY);
            context.rotate(reducedMotionQuery.matches ? 0 : time * 0.22);
            context.beginPath();
            context.moveTo(0, -coreRadius * 1.8);
            context.lineTo(coreRadius * 1.8, 0);
            context.lineTo(0, coreRadius * 1.8);
            context.lineTo(-coreRadius * 1.8, 0);
            context.closePath();
            context.strokeStyle = this.rgba(accentTwo, 0.52);
            context.lineWidth = 0.8;
            context.stroke();
            context.restore();

            const coreGlow = context.createRadialGradient(
                this.centerX,
                this.centerY,
                0,
                this.centerX,
                this.centerY,
                coreRadius * 3.8
            );
            coreGlow.addColorStop(0, this.rgba(accentTwo, 0.94));
            coreGlow.addColorStop(0.24, this.rgba(accentTwo, 0.46));
            coreGlow.addColorStop(1, this.rgba(accentTwo, 0));
            context.beginPath();
            context.arc(this.centerX, this.centerY, coreRadius * 3.8, 0, Math.PI * 2);
            context.fillStyle = coreGlow;
            context.fill();
            context.beginPath();
            context.arc(
                this.centerX,
                this.centerY,
                coreRadius * (reducedMotionQuery.matches ? 1 : 1 + Math.sin(time * 1.5) * 0.05),
                0,
                Math.PI * 2
            );
            context.fillStyle = accentTwo;
            context.shadowColor = accentTwo;
            context.shadowBlur = 20;
            context.fill();
            context.shadowBlur = 0;
        }

        destroy() {
            this.stop();
            if (this.resizeObserver) this.resizeObserver.disconnect();
        }
    }

    const canvas = document.getElementById("neural-network");
    let network = null;

    if (canvas) {
        network = new NeuralNetwork(canvas);
        document.addEventListener("visibilitychange", () => {
            if (!network) return;
            if (document.hidden) {
                network.visible = false;
                network.stop();
            } else {
                network.visible = true;
                network.start();
            }
        });

        const handleMotionChange = () => {
            if (!network) return;
            if (reducedMotionQuery.matches) {
                network.stop();
                network.draw(0);
            } else {
                network.start();
            }
        };
        reducedMotionQuery.addEventListener?.("change", handleMotionChange);
    }

    window.addEventListener("beforeunload", () => {
        if (network) network.destroy();
    }, { once: true });
})();
