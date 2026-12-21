# Local asset preview and audit evidence

The hardware and software reports list load, decode, first draw, synchronized rendering, camera framing, picking and animation sampling for every export. The separate material readback checks for duplicated definitions and unused materials. Additional logs cover the workshop assembly, Rapier simulation, LUMEN and ATRIUM controllers, KESTREL's release sequence, and the desktop and mobile kit pivots and collider shapes. These files stay outside the website staging output.

To reopen the temporary viewer, run the following from this directory. It binds to localhost and prints the preview URL. Choose a GLB and clip in its menus. Click to inspect a picked mesh, drag to orbit, and resize the browser to check framing.

    cd viewer
    npm install
    node preview.mjs --serve

For an automated run across the public catalog, use \`node preview.mjs\` with desktop Chrome installed. Add \`--software\` for SwiftShader or set \`AUDIT_CHROME\` to an alternate Chromium executable. The run writes timings and browser screenshots to a new temporary folder. The local rights-held helmet is available via \`--include-restricted\` if its files are present on the audit machine. Keep that preview local.
