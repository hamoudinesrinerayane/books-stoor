        // Initialize Three.js scene
        const container = document.getElementById('scene-container');
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x000000);
        renderer.outputEncoding = THREE.sRGBEncoding;
        container.appendChild(renderer.domElement);
        
        // Add galaxy background
        const galaxyGeometry = new THREE.BufferGeometry();
        const starCount = 5000;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 2000;
            positions[i3 + 1] = (Math.random() - 0.5) * 2000;
            positions[i3 + 2] = (Math.random() - 0.5) * 2000;
        }
        
        galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const galaxyMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.8
        });
        const galaxy = new THREE.Points(galaxyGeometry, galaxyMaterial);
        scene.add(galaxy);
        
        // Add ambient and directional light
        const ambientLight = new THREE.AmbientLight(0x404040);
        scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(1, 1, 1);
        scene.add(directionalLight);
        
        // Create floating books
        const books = [];
        const bookInfo = [
            { title: "Cosmic Chronicles", author: "Elena Starlight", color: 0xff4d4d },
            { title: "Quantum Tales", author: "Dr. Orion Page", color: 0x4facfe },
            { title: "Stellar Legends", author: "Nova Writer", color: 0xf9cb28 },
            { title: "Galactic Archives", author: "Arthur Cosmos", color: 0x9c64ff }
        ];
        
        // Create book covers with different colors
        for (let i = 0; i < 4; i++) {
            const bookGroup = new THREE.Group();
            
            // Book cover
            const bookGeometry = new THREE.BoxGeometry(2, 3, 0.3);
            const bookMaterial = new THREE.MeshPhongMaterial({ 
                color: bookInfo[i].color,
                specular: 0x111111,
                shininess: 30
            });
            const book = new THREE.Mesh(bookGeometry, bookMaterial);
            
            // Book spine
            const spineGeometry = new THREE.BoxGeometry(2, 3, 0.05);
            const spineMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
            const spine = new THREE.Mesh(spineGeometry, spineMaterial);
            spine.position.z = -0.18;
            
            // Book pages
            const pagesGeometry = new THREE.BoxGeometry(1.9, 2.9, 0.35);
            const pagesMaterial = new THREE.MeshPhongMaterial({ color: 0xf5f5f5 });
            const pages = new THREE.Mesh(pagesGeometry, pagesMaterial);
            pages.position.z = 0.18;
            
            bookGroup.add(book);
            bookGroup.add(spine);
            bookGroup.add(pages);
            
            // Position books in a circle
            const angle = (i / 4) * Math.PI * 2;
            const radius = 5;
            bookGroup.position.x = Math.cos(angle) * radius;
            bookGroup.position.z = Math.sin(angle) * radius;
            bookGroup.rotation.y = -angle;
            
            // Add title texture
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const context = canvas.getContext('2d');
            context.fillStyle = `rgb(${bookInfo[i].color >> 16}, ${(bookInfo[i].color >> 8) & 255}, ${bookInfo[i].color & 255})`;
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.font = 'Bold 30px Montserrat';
            context.textAlign = 'center';
            context.fillStyle = 'white';
            context.fillText(bookInfo[i].title.split(' ')[0], canvas.width/2, canvas.height/2 - 15);
            context.fillText(bookInfo[i].title.split(' ')[1] || '', canvas.width/2, canvas.height/2 + 25);
            
            const texture = new THREE.CanvasTexture(canvas);
            const titleMaterial = new THREE.MeshPhongMaterial({ map: texture });
            const title = new THREE.Mesh(
                new THREE.PlaneGeometry(1.8, 1.8),
                titleMaterial
            );
            title.position.set(0, 0, 0.16);
            title.rotation.y = Math.PI;
            bookGroup.add(title);
            
            // Add interactive properties
            bookGroup.userData = {
                title: bookInfo[i].title,
                author: bookInfo[i].author,
                hovered: false,
                originalY: 0
            };
            
            scene.add(bookGroup);
            books.push(bookGroup);
        }
        
        // Position camera
        camera.position.set(0, 3, 10);
        camera.lookAt(0, 0, 0);
        
        // Add orbit controls
        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.maxPolarAngle = Math.PI/2;
        controls.minPolarAngle = Math.PI/3;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;
        
        // Raycaster for interaction
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        const bookDisplay = document.getElementById('book-display');
        
        // Handle mouse movement
        window.addEventListener('mousemove', (event) => {
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(books);
            
            books.forEach(book => {
                if (book.userData.hovered) {
                    book.scale.set(1, 1, 1);
                    book.userData.hovered = false;
                }
            });
            
            bookDisplay.style.opacity = '0';
            
            if (intersects.length > 0) {
                const book = intersects[0].object.parent;
                book.scale.set(1.1, 1.1, 1.1);
                book.userData.hovered = true;
                
                bookDisplay.querySelector('h2').textContent = book.userData.title;
                bookDisplay.querySelector('p').textContent = `by ${book.userData.author}`;
                bookDisplay.style.opacity = '1';
            }
        });
        
        // Navigation toggle
        const navToggle = document.getElementById('nav-toggle');
        const navigation = document.getElementById('navigation');
        
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navigation.classList.toggle('active');
            
            // Disable scroll when navigation is open
            if (navigation.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Close navigation when clicking on a link
        document.querySelectorAll('#navigation a').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navigation.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
        
        // About section toggle
        const aboutSection = document.getElementById('about-section');
        const aboutClose = document.getElementById('about-close');
        
        document.querySelector('#computer-nav a[href="#about"], #navigation a[href="#about"]').addEventListener('click', (e) => {
            e.preventDefault();
            aboutSection.classList.add('active');
            navigation.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = 'hidden';
            
            // Animate text in about section
            setTimeout(() => {
                document.querySelectorAll('.animated-text').forEach((el, index) => {
                    setTimeout(() => {
                        el.classList.add('visible');
                        // Animate each word
                        if (el.textContent.split(' ').length > 5) {
                            el.innerHTML = el.textContent.split(' ').map(word => 
                                `<span style="transition-delay: ${Math.random() * 0.3}s">${word}&nbsp;</span>`
                            ).join('');
                        }
                    }, index * 200);
                });
            }, 300);
        });
        
        aboutClose.addEventListener('click', () => {
            aboutSection.classList.remove('active');
            document.body.style.overflow = '';
            
            // Reset animated text
            document.querySelectorAll('.animated-text').forEach(el => {
                el.classList.remove('visible');
                el.innerHTML = el.textContent;
            });
        });
        
        // Logo click handler
        document.querySelector('.logo').addEventListener('click', () => {
            controls.reset();
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        // Initialize particle.js
        particlesJS('particles-js', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: "#ffffff" },
                shape: { type: "circle" },
                opacity: { value: 0.5, random: true },
                size: { value: 3, random: true },
                line_linked: { enable: true, distance: 150, color: "#ffffff", opacity: 0.2, width: 1 },
                move: { enable: true, speed: 2, direction: "none", random: true, straight: false, out_mode: "out" }
            },
            interactivity: {
                detect_on: "canvas",
                events: {
                    onhover: { enable: true, mode: "repulse" },
                    onclick: { enable: true, mode: "push" }
                }
            }
        });


  // إضافة تأثيرات لبطاقات سطور بوك
        document.querySelectorAll('.satoor-card').forEach((card, index) => {
            // تأخير ظهور البطاقات
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 150);
            
            // تأثير عند المرور
            card.addEventListener('mouseenter', () => {
                const gradient = `linear-gradient(to right, 
                    hsl(${Math.random() * 60 + 10}, 80%, 50%), 
                    hsl(${Math.random() * 60 + 200}, 80%, 50%))`;
                card.style.boxShadow = `0 15px 35px ${gradient.replace('linear-gradient', '')}`;
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.boxShadow = '0 10px 30px rgba(255, 77, 77, 0.2)';
            });
        });



        
        // Animation loop
        function animate() {
            requestAnimationFrame(animate);
            
            // Animate books
            books.forEach((book, index) => {
                book.rotation.y += 0.002;
                book.position.y = Math.sin(Date.now() * 0.001 + index) * 0.5;
            });
            
            // Rotate galaxy
            galaxy.rotation.y += 0.0005;
            
            controls.update();
            renderer.render(scene, camera);
        }
        
        animate();
        
        // Intersection Observer for scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        
        document.querySelectorAll('.book-card, .section-title, .testimonial-card').forEach(el => {
            observer.observe(el);
        });