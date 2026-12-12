Runnable web demos. One folder per project, each with its own index.html, e.g.

    demos/photo-booth/index.html

Then in projects.js:

    demo: { type: "iframe", src: "demos/photo-booth/index.html", camera: true }

`camera: true` grants webcam access inside the sandboxed frame (needed for the Photo Booth).
Only add demos built from the real project source; the Playground page lists them automatically.
