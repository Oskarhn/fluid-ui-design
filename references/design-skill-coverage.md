# Design workflow and implementation

Use these instructions from Fluid UI Design. The [source inventory](../vendor/design-skills/sources.json) records where the methods came from and which versions are included.

## Choose a design direction

1. Identify the surface's job, its audience and the action that matters. Use the existing design for focused changes. For an open brief, collect the subject's specific objects, images, data and constraints. Identify a detail strong enough to build the first screen around.
2. Use [the direction draw](../scripts/draw.mjs) and its [local library](../library/) to compare three compositions when direction is open. Deal the selected composition in full. Choose a [style study](../styles/INDEX.md) when the brief already specifies a visual language. A product whose main action is editing or comparing starts with [app screens](app-screens.md).
3. Place the subject, headline and primary action before adding decorative detail. Give the mobile layout its own reading order and media crop. Use the [hero studies](hero-composition.md) and [media workflow](design-reference-workflow.md) as appropriate.
4. Review the rendered work with [surface and finish](surface-and-finish.md), including its primary action and a likely failure state. Fix visible hierarchy, readability and control problems before tuning polish. This follows Taste's subject-led direction and Impeccable's critique in a single pass through the project.

## Build and review components

- **Web UI.** Read the [local web review checklist](web-interface-guidelines.md) before implementation. Use semantic controls and test focus, dismissal, errors, reflow and loading through the actual route. Run the [local browser inspector](../scripts/inspect.mjs) and [performance workflow](web-performance.md) where applicable.
- **React.** Keep state at the closest owner shared by its consumers. Compose recurring slots, state and variants before a component grows a matrix of Boolean props. Start independent requests together, reserve client bundles for interactive work and defer code needed only after a user opens something. Compare the [bundled composition rules](../vendor/design-skills/vercel/skills/composition-patterns/rules/) or [React performance rules](../vendor/design-skills/vercel/skills/react-best-practices/rules/) to the version in the project.
- **React Native.** Follow the [mobile guide](mobile-platforms.md) and use platform press feedback and safe areas. Keep large lists virtualized, keep expensive work out of row renders and use UI-thread animation only when the stack already supports it or the interaction needs it. Check the matching [bundled native rules](../vendor/design-skills/vercel/skills/react-native-skills/rules/).
- **shadcn/ui.** Read `components.json`, the manifest and the local component source. Match the configured style, base primitive library, aliases, CSS variables and tokens. Use what the project already ships. For a missing part, inspect the [included official references](../vendor/design-skills/shadcn/skill/) and [Radix sources](../vendor/design-skills/shadcn/radix-ui/), or resolve the selected registry item for the project's configuration. Review new files and dependencies before applying it. Keep the primitive's roles, focus management, Escape, dismissal and keyboard selection in the receiving layout. Test open, close, disabled and error states where relevant.
- **Missing primitive.** Use [UI library picks](ui-library-picks.md) when the current stack has a concrete gap. Read the project manifest and match the implementation to that version.

## Implement motion and 3D

1. Define the input, start, intermediate and resting states. Give the timeline one owner, including resize, reduced motion, interruption and cleanup. Use [motion composition](motion-composition.md) and [runnable advanced motion studies](../blueprints/advanced-motion/index.html) to choose a pattern.
2. For GSAP, scope animations and selectors to the component and revert them on teardown. Use labeled timelines for coordinated sequences and map scroll progress only where it explains the scene. Use a single clock if the project pairs GSAP with Lenis. The [bundled timeline](../vendor/design-skills/gsap/skills/gsap-timeline/SKILL.md), [ScrollTrigger](../vendor/design-skills/gsap/skills/gsap-scrolltrigger/SKILL.md) and [performance](../vendor/design-skills/gsap/skills/gsap-performance/SKILL.md) references cover the relevant APIs.
3. For Three.js, decide what needs depth, camera, lighting or GPU buffers. Keep controls and essential copy in the accessible UI. Cap pixel ratio according to device performance, pause offscreen rendering, dispose of scene resources on teardown and provide a usable still state. Use [Three.js recipes](techniques/3d-and-webgl.md) and read the bundled [interaction](../vendor/design-skills/three-skill/skills/threejs-interaction/SKILL.md), [shaders](../vendor/design-skills/three-skill/skills/threejs-shaders/SKILL.md), or [performance](../vendor/design-skills/three-skill/skills/threejs-performance/SKILL.md) reference as needed.
4. For custom SVG, text or layout animation that fits Anime.js, use the [integration guide](animejs.md) and [pinned runnable workbench](../blueprints/animejs/index.html). Check that the same input and result work with reduced motion.

## Match the remaining guide to the task

| Task | Use within Fluid UI Design |
| --- | --- |
| Touch gestures, native controls and SwiftUI | [Mobile interfaces](mobile-platforms.md) and [Apple fluid interactions](apple-fluid-interfaces.md) |
| Site reference, component source or footage | [URL studies](url-reference-study.md), [component sourcing](component-sourcing.md), [design reference workflow](design-reference-workflow.md) and [recorded motion](recording-motion-studies.md) |
| Figma, Penpot, annotated frames or screen recordings | [Design handoff](design-handoff.md) |
| Scripted UI walkthrough, product illustration or cursor animation | [Included Stageshow workflow](../stageshow/SKILL.md), with [examples](../stageshow/examples/) and its [rehearsal runner](../stageshow/scripts/film.mjs) |
| Interface material, optical type and visual review | [Style studies](../styles/INDEX.md), [geometry and type](typography-and-geometry.md) and [design defaults](design-defaults.md) |

The [pinned source pack](../vendor/design-skills/README.md) and [background](../BACKGROUND.md) contain source and license details. Read the needed files as part of the workflow here.
