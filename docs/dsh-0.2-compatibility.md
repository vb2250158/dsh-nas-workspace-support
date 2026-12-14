# DSH host compatibility

This release supports DSH 0.3.0-rc.2 source Web and retains the existing DSH 0.2 peer ranges. The verified Core revision is c2cdf419bb3a33e21dccc0879a1072cc2f5e9ac1.

Host settings use volatile Config values. The client reads ConfigForms and declares the Workspace Controller client that provides the workspace creation service. The NAS workspaces section edits mappings and the local plugin checkout root in one revision-fenced save.

Install the fixed commit reachable from the repository main branch through dsh plugin. The shared environment stores full commit ids; local source paths are not portable plugin pins.

The maintenance lockfile disables implicit peer installation and uses the current Cordis and schemastery versions. Git packages build without depending on the source checkout node_modules.
