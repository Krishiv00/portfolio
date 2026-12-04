const svg = (body, stroke = false) =>
    `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${stroke
        ? ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
        : ' fill="currentColor"'}>${body}</svg>`;

export const icons = {
    github: svg('<path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>'),
    linkedin: svg('<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'),
    mail: svg('<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>', true),
    pen: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>', true),
    arrow: svg('<path d="M7 17L17 7"/><path d="M8 7h9v9"/>', true),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>', true),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>', true),
};

export const cover = (postUrl) => new URL('images/cover.webp', postUrl.endsWith('/') ? postUrl : postUrl + '/').href;

export const site = {
    url: 'https://krishiv00.github.io/portfolio/',
    basePath: '/portfolio',

    title: 'Krishiv Goel | C++ Systems Programmer & Web Developer',
    description: 'Krishiv Goel is a self-taught C++ systems programmer and web developer building low-level engines, renderers, emulators, and publishing platforms from scratch.',
    keywords: 'Krishiv Goel, C++ developer, systems programmer, OpenGL, graphics programmer, web developer, portfolio',
    author: 'Krishiv Goel',
    siteName: 'Krishiv Goel Portfolio',
    locale: 'en_IN',
    websiteDescription: 'Portfolio of Krishiv Goel - C++ systems programmer and web developer.',

    og: {
        description: 'Self-taught systems programmer building low-level C++ engines, renderers, and web platforms from scratch. Creator of Elvin - a publishing platform built without any framework.',
        image: 'assets/images/profile.webp',
        imageAlt: 'Krishiv Goel - C++ Systems Programmer',
    },
    twitter: {
        description: 'Self-taught systems programmer building low-level C++ engines, renderers, and web platforms from scratch.',
    },

    googleSiteVerification: 'fXmJrUW70OXsoGgCF1Z1TZrL2lfOaI2FvZL3IHIqSG4',
    gtag: 'G-4BLRYYJWYK',

    person: {
        jobTitle: 'Systems Programmer & Web Developer',
        description: 'Self-taught C++ systems programmer and web developer building engines, renderers, emulators, and publishing platforms from scratch.',
        knowsAbout: ['C++', 'OpenGL', 'Systems Programming', 'Graphics Programming', 'Python', 'JavaScript', 'Reverse Engineering', 'Game Development'],
    },

    nav: ['about', 'featured', 'projects', 'writing', 'contact'],

    sections: {
        featured: {
            label: 'featured',
            title: 'Two things I took *all the way*',
            intro: 'The projects I would put in front of anyone: designed, built and shipped end to end.',
        },
        projects: {
            label: 'projects',
            title: 'Built *from scratch*',
            intro: 'Hover a project to preview it, click to read the full story. Tags are live - pick a few to narrow things down.',
        },
        explorations: {
            label: 'explorations',
            title: 'Smaller *experiments*',
        },
        writing: {
            label: 'writing',
            title: 'Making complex things *approachable*',
            intro: 'I built [elvinnn.com](https://elvinnn.com) from scratch - the platform, the design, the tooling. I also write there, from technical deep-dives to how people think and behave.',
            moreLabel: 'All articles',
            moreUrl: 'https://elvinnn.com/archive/?q=krishiv%20goel',
        },
        contact: {
            label: 'contact',
            title: "Let's *talk*",
            intro: "Whether you're looking for a developer, a collaborator, or just want to talk about low-level systems - my inbox is open.",
        },
    },

    footer: [
        { text: 'Krishiv Goel' },
        { text: 'Built with HTML, CSS & JS' },
        { label: 'GitHub', url: 'https://github.com/Krishiv00' },
    ],
};

export const profile = {
    name: { first: 'Krishiv', last: 'Goel' },
    greeting: 'hello, world',

    tagline: [
        'Systems programmer & web developer.',
        'I build from scratch - low-level engines to full publishing platforms.',
    ],

    buttons: [
        { label: 'View Projects', href: '#projects', style: 'primary' },
        { label: 'Get in Touch', href: '#contact', style: 'ghost' },
    ],

    photo: {
        src: 'assets/images/profile.webp',
        alt: 'Krishiv Goel - C++ Systems Programmer and Web Developer',
        width: 320,
        height: 320,
    },

    terminal: {
        host: 'krishiv@portfolio',
        whoami: 'Krishiv Goel',
        about: "Self-taught systems programmer and web developer. I started with Windows batch scripts, moved to Python, and landed in C++ - where I've stayed. I build things at the low level: engines, renderers, emulators, parsers, tools. I also built elvinnn.com from scratch - no framework, no CMS, just vanilla HTML, CSS, and JavaScript.",
        phrases: [
            '.\\portfolio.exe',
            'segmentation fault (core dumped)',
            'debugging...',
            'fixing null pointer...',
            'recompiling...',
            '.\\portfolio.exe',
            'fatal error: out of memory',
            'Alt F4',
        ],
    },

    skills: [
        'C++', 'Python', 'HTML & CSS', 'JavaScript', 'OpenGL',
        'Systems Programming', 'Graphics', 'Reverse Engineering', 'Algorithms', 'Content Writing',
    ],

    email: 'KrishivGoelXD@gmail.com',

    links: [
        { label: 'GitHub', url: 'https://github.com/Krishiv00', icon: icons.github },
        { label: 'Writing', url: 'https://elvinnn.com/authors/krishiv-goel/', icon: icons.pen },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/krishiv-goel/', icon: icons.linkedin },
    ],
};

export const tags = {
    graphics: { label: 'Graphics', accent: 'green' },
    games: { label: 'Games', accent: 'amber' },
    systems: { label: 'Systems', accent: 'purple' },
    parsing: { label: 'Parsing', accent: 'blue' },
    'reverse-engineering': { label: 'Reverse Engineering', accent: 'red' },
    performance: { label: 'Performance', accent: 'dim' },
};

export const writing = [
    {
        title: 'Behind Elvin - My Tech Journey and the Tools I Use Daily',
        summary: "I've spent years building custom tools for problems I made up. Here is how those useless projects taught me to solve a real problem for my writer friends.",
        url: 'https://elvinnn.com/posts/behind-elvin-my-tech-journey/',
        category: 'Technology',
        accent: 'green',
        featured: true,
    },
    {
        title: 'How Search Engines Work: A Complete Technical Dive',
        summary: "An in depth exploration of how search engines work. And how they find you",
        url: 'https://elvinnn.com/posts/how-search-engines-work/',
        category: 'Technology',
        accent: 'green',
    },
    {
        title: 'Backpropagation: How a neural network learns from its mistakes',
        summary: "A beginner's guide to backpropagation and gradient descent.",
        url: 'https://elvinnn.com/posts/backpropagation-how-a-neural-network-learns-from-its-mistakes/',
        category: 'Technology',
        accent: 'green',
    },
    {
        title: 'How Do Neural Networks Learn?',
        summary: "A beginner's guide to AI and the brain - exploring neural networks and AI architecture.",
        url: 'https://elvinnn.com/posts/how-do-neural-networks-learn/',
        category: 'Technology',
        accent: 'green',
    },
];

export const featured = [
    {
        id: 'elvin',
        title: 'Elvin',
        subtitle: 'A publishing platform built from scratch',
        accent: 'green',
        flip: true,
        description: [
            'Most blogs run on WordPress or some hosted CMS. Elvin runs on nothing but HTML, CSS, and vanilla JavaScript - no framework, no Node.js, no dependencies. I designed and built every part of it from the ground up, entirely on my own.',
            'The site has a full data layer: a single posts registry, author profiles, and topic definitions that drive every card, feed, archive, and sitemap entry across the whole platform. The design system lives in one CSS file of custom properties - change a token and it propagates everywhere.',
            "Writing for the site happens through a companion tool I built alongside it - a local Flask app with a block-based editor and a live, styled preview, running either in the browser or as its own native desktop window. The whole thing writes clean, SEO-ready post HTML straight into the site's file structure - no templates to fight, no boilerplate to copy by hand.",
        ],
        stats: [
            { value: 0, label: 'frameworks' },
            { value: 0, label: 'dependencies' },
            { value: 1, label: 'CSS file of tokens' },
        ],
        tags: ['HTML', 'CSS', 'JavaScript', 'Python', 'Flask'],
        links: [{ label: 'Visit the site', url: 'https://elvinnn.com', icon: icons.arrow }],
        media: {
            type: 'site',
            title: 'elvinnn.com',
            covers: writing.slice(0, 3).map((post) => cover(post.url)),
        },
    },
    {
        id: 'chess',
        title: 'Chess++',
        subtitle: 'A ~2900 Elo engine that grew into a full chess app',
        accent: 'amber',
        description: [
            'A chess engine written from scratch in C++, rated around 2900 Elo in blitz gauntlets against limited-strength Stockfish. Bitboards with magic attack generation, fully legal move generation, and a search built from the techniques of competitive engines: null-move pruning, late move reductions, singular extensions, and a lock-free transposition table shared across Lazy SMP threads.',
            'Around it grew a complete SFML 3 app: drag-and-drop play with animations, arrows, a live evaluation bar, inspection mode, themes that recreate Lichess and Chess.com, and sound. Play the engine, a friend on the same screen, or a friend online - found automatically on the LAN, or through a small relay with short game codes.',
            'The same engine also ships as a UCI executable for Arena or Cute Chess, and a benchmark tool plays two builds against each other and reports Elo with confidence intervals before any change lands.',
        ],
        stats: [
            { value: 2900, label: 'estimated Blitz Elo' },
            { value: 3500, label: 'opening book positions' },
            { value: 3, label: 'ways to play' },
        ],
        tags: ['C++', 'SFML', 'Bitboards', 'Lazy SMP', 'UCI'],
        links: [{ label: 'View on GitHub', url: 'https://github.com/Krishiv00/Chess', icon: icons.github }],
        media: {
            type: 'image',
            title: 'Chess++',
            src: 'assets/images/chess.webp',
            alt: 'Chess++ graphical interface with evaluation bar and move list',
            width: 900,
            height: 600,
        },
    },
];

export const projects = [
    {
        id: 'voiceink',
        title: 'VoiceInk',
        accent: 'purple',
        summary: 'Document-to-speech reader with word-level highlighting synced to the audio.',
        description: [
            'Turn any document into narrated audio. Drop in a `.docx`, `.pdf`, `.md`, or `.txt` file - or paste raw text - and VoiceInk reads it back with word-level highlighting synced to the audio, live speed and voice controls, and a customizable "vocabulary" for how punctuation and structure get spoken aloud.',
            'A custom narration engine parses documents into structural blocks, clusters sentences into natural speech-length chunks, and injects spoken cues for headings and paragraphs. The Python backend only reaches for packages where it has to - `docx` and `pdf` parsing, and `edge-tts` for speech - everything else is implemented from scratch.',
        ],
        image: { src: 'assets/images/voiceink.webp', alt: 'VoiceInk document-to-speech reader interface with synced word highlighting' },
        tags: ['parsing', 'systems'],
        links: [
            { label: 'Try it out', url: 'https://voiceink.onrender.com', icon: icons.arrow },
            { label: 'GitHub', url: 'https://github.com/Krishiv00/voiceink', icon: icons.github },
        ],
    },
    {
        id: 'mario',
        title: 'Super Mario Bros - Authentic Clone',
        accent: 'red',
        summary: 'Not a remake - a behavioral reconstruction of the NES original, parsed from ROM data with real collision points.',
        description: [
            'Not a remake - a behavioral reconstruction. The goal: if a speedrunner or TAS author can do it on real NES hardware, they can do it here.',
            "Collision uses interaction points pulled directly from the original NES assembly, not hitboxes. Level maps are parsed at runtime from the actual ROM's 2-byte object format - the same data Nintendo shipped in 1985. Mario's physics are reverse-engineered frame by frame. Every intentional bug - the Minus World, the flagpole glitch, timing-dependent micro-quirks - is preserved exactly.",
            'TAS support with deterministic frame-perfect input playback. Frame advance for stepping through the game one frame at a time, exactly like FCEUX.',
        ],
        image: { src: 'assets/images/mario.webp', alt: 'Super Mario Bros NES clone in C++ - pixel-accurate rendering with authentic physics' },
        tags: ['games', 'reverse-engineering'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00/Super-Mario-Bros-2', icon: icons.github }],
    },
    {
        id: 'glim',
        title: 'GLIM - Graphics Layer & Interactive Middleware',
        accent: 'green',
        status: 'wip',
        summary: 'A C++ framework on top of OpenGL that makes the boilerplate disappear - one toolkit for 2D and 3D.',
        description: [
            'A C++ framework built on top of OpenGL that makes the boilerplate disappear. A `Window` handles creation, input, vsync, and frame timing in one constructor call. A `Shader` loads, compiles, and links from two file paths - and its templated `SetUniform` picks the right GL call automatically. A `VertexArray` eliminates all stride and offset math: just call `PushLayout<type>(count)` per attribute.',
            'Full collision detection across 12+ shapes with every cross-type `Intersects()` pair implemented. Camera3D, input, clock, profiler, SSBO, textures - single framework for both 2D and 3D. The long-term goal: a complete, sellable game development toolkit.',
        ],
        code: {
            lang: 'cpp',
            caption: 'Setting up a 3D scene',
            previewLines: 9,
            text: `// Create window
gl::Window window(1280, 720, "My Game", gl::Mode::Mode3D);

// Load shader
gl::Shader shader("vert.glsl", "frag.glsl");

// Define vertex layout - no stride math, ever
gl::VertexArray vertices(gl::PrimitiveType::Triangles);
vertices.PushLayout<float>(3); // position
vertices.PushLayout<float>(3); // color

vertices.Append({ ... });
vertices.Draw();
window.Display(); // That's it.`,
        },
        tags: ['graphics', 'games'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00/GLIM', icon: icons.github }],
    },
    {
        id: 'chip8',
        title: 'CHIP-8 Toolchain',
        accent: 'purple',
        summary: 'An emulator, a decompiler and a compiler forming a closed loop - compile, decompile, compile is byte-for-byte lossless.',
        description: [
            'Not just an emulator - a complete toolchain. Three programs that form a closed loop: an **emulator** that runs any CHIP-8 ROM, a **decompiler** that converts the binary into a readable assembly-like format, and a **compiler** that converts it back.',
            'The roundtrip is lossless - compile → decompile → compile produces byte-for-byte identical output. Getting there required hours of raw hex comparison and manual instruction tracing to find a critical encoding inconsistency that caused silent data loss.',
        ],
        image: { src: 'assets/images/chip8.webp', alt: 'CHIP-8 emulator and assembler toolchain built in C++' },
        tags: ['reverse-engineering', 'parsing'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00', icon: icons.github }],
    },
    {
        id: 'graph-plotter',
        title: 'Graph Plotter',
        accent: 'blue',
        summary: 'Interactive 2D plotter for y = f(x), x = f(y) and parametric equations, with live preview while you type.',
        description: [
            'A lightweight interactive 2D graph plotting application written in C++. Supports standard function graphs (`y = f(x)`), inverse-style graphs (`x = f(y)`), and fully parametric equations. Built for exploring mathematical behaviour visually.',
            'Multiple equations can be rendered simultaneously with smooth panning, zooming, and live previews while typing. Each graph supports custom mathematical domains - including expression-based ranges like `{ -2 * pi <= x <= 2 * pi }`.',
        ],
        image: { src: 'assets/images/graph.webp', alt: 'Mathematical graph plotter built in C++ with real-time expression parsing' },
        tags: ['graphics', 'parsing'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00/Graph-Plotter', icon: icons.github }],
    },
    {
        id: 'shell',
        title: 'Custom Shell',
        accent: 'green',
        summary: 'A POSIX-style shell for Windows and Unix with pipes, redirects and a hand-written ReadLine for tab completion.',
        description: [
            'A full POSIX-style shell built from scratch in C++, running on both Windows and Unix. OS-specific code is abstracted into a clean platform layer with separate implementations per system.',
            'Full tokenization with edge cases handled. PATH search and execution, pipes (`|`), redirects (`> >> 2> 2>>`), and persistent `.shell_history`. Tab completion required writing a custom `ReadLine` from scratch - handling raw terminal mode, LCP resolution, double-tab listing, cursor movement, and word-jump navigation entirely by hand.',
        ],
        image: { src: 'assets/images/shell.webp', alt: 'Custom POSIX-style shell built in C++ with tab completion and piping' },
        tags: ['systems', 'parsing'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00', icon: icons.github }],
    },
    {
        id: 'terrain',
        title: 'Isometric Terrain Generator',
        accent: 'amber',
        summary: 'A voxel world projected into isometric view by hand, with live noise sliders, occlusion and frustum culling.',
        description: [
            'A 3D procedural terrain renderer that projects a voxel world into isometric view using manual coordinate transformation - built before diving into proper 3D rendering techniques.',
            'A side panel of live sliders controls noise parameters; the terrain updates in real time. Includes sky gradient and star rendering. A visibility map skips occluded tiles, and frustum culling skips off-screen geometry.',
        ],
        image: { src: 'assets/images/terrain.webp', alt: 'Isometric procedural terrain generator in C++ with real-time noise parameter controls' },
        tags: ['graphics', 'performance'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00', icon: icons.github }],
    },
    {
        id: 'editor',
        title: 'Text Editor',
        accent: 'blue',
        status: 'wip',
        summary: 'A native VSCode-style editor in C++ built for minimal resource usage - undo/redo stores actions, not file snapshots.',
        description: [
            'A native VSCode-style editor built in C++. The motivation is concrete: VSCode runs on Electron - a VM on a VM - and on older hardware it shows. This editor is built natively for minimal resource usage.',
            'Already working: file explorer with tree view, file tabs, image preview, full text editing with auto-indent, auto-brackets, comment toggle, and scrolling. The undo/redo system stores individual *actions* rather than full file snapshots - keeping memory usage minimal regardless of file size or edit history.',
            'The plan is to ship it and use it daily - forcing features to earn their place through real use rather than speculation.',
        ],
        image: { src: 'assets/images/editor.webp', alt: 'Native C++ text editor with file explorer, tabs, and minimal resource usage' },
        tags: ['systems', 'performance'],
        links: [{ label: 'GitHub', url: 'https://github.com/Krishiv00', icon: icons.github }],
    },
];

export const explorations = [
    {
        name: 'GPU Path Tracer',
        description: 'Ray-traced renderer with custom scene format, now being rebuilt as a GLIM showcase',
        tags: ['Graphics', 'OpenGL', 'Compute Shaders'],
    },
    {
        name: 'SPH Fluid Simulation',
        description: 'Smoothed-particle hydrodynamics fluid sim with spatial hashing for performance',
        tags: ['Physics', 'Simulation'],
    },
    {
        name: '2D Physics Engine',
        description: 'Rigid body physics engine with collision resolution, built from scratch',
        tags: ['Physics'],
    },
    {
        name: 'Neural Network from Scratch',
        description: 'Network, backpropagation, and training loop hand-coded in C++ with no libraries. Dynamic architecture, trained on MNIST. Custom binary serialization format',
        tags: ['Machine Learning', 'MNIST'],
    },
    {
        name: 'Voxel Engines',
        description: 'Minecraft and Terraria-style voxel world renderers',
        tags: ['Graphics', 'OpenGL', '3D'],
    },
    {
        name: 'TTF & PNG Parsers',
        description: 'File format parsers written from scratch - no libraries, just spec docs',
        tags: ['Parsing', 'Binary Formats'],
    },
];
