# Design handoff

Use this workflow for a Figma frame, Penpot board, annotated screenshot or prototype recording. Start from the selected surface and requested deliverable. Record the exact frame or board, its visible bounds, viewport and state.

## Read the design

1. Collect the rendered frame and a smaller layout if supplied. Identify layout groups, size and alignment rules, named text and color roles, repeated instances and variants. Note component states and what triggers each transition. Record any behavior the supplied material leaves open.
2. For an accessible Figma file, use the selected frame's screenshot, component context and variable values where available. Map its instances to existing code components, reusing instances and properties the project already supports. Treat generated code as evidence for layout and tokens. [Figma's design and code workflows](https://help.figma.com/hc/en-us/articles/39166810751895-Figma-skills-for-MCP).
3. For an accessible Penpot file, use Inspect to read layout dimensions and styles and export the required assets. In Prototype view, record the source layer, target board or overlay, trigger, transition and return path. For production behavior, carry the state and trigger into the application's existing navigation and controls. [Penpot Inspect](https://help.penpot.app/user-guide/dev-tools/) · [Penpot prototypes](https://help.penpot.app/user-guide/prototyping-testing/prototyping/).
4. With exported material, use PNG or PDF for visual bounds, SVG for verified vector assets, and supplied tokens or annotations for exact values. Infer flexible behavior from multiple sizes only where evidence supports it. If a required frame is available only inside a service you cannot access, request its export with the relevant states. Continue working from any evidence already supplied.

## Implement and compare

- Make a small mapping from design roles to project tokens, component names and variants. Use responsive flow and intrinsic sizes for structure. Reserve absolute positioning for intentional overlap or scene layers.
- Rebuild semantics in the target platform. A drawn button becomes an accessible action with a name, focus and hit area. A prototype link becomes the applicable route or disclosure. Use the [native SwiftUI workflow](mobile-platforms.md#swiftui) when the target is iOS or iPadOS.
- For motion, write down the input, before state, timing cues, after state, reversal and reduced-motion result. Use [recorded motion](recording-motion-studies.md) when a clip is the source of truth. Verify clicks, keyboard, touch and scroll through the actual application where applicable.
- Compare the render to the source at matching frame bounds. Check layout, crop, line breaks, legibility and component states separately from interaction. Save the evidence in the project and use the [finish checks](surface-and-finish.md).

## Deliver editable design files when requested

Use the available editor or service connection for a requested live file. Start with reusable components and tokens, make named frames for distinct states, and wire the primary path and recovery path. Reopen the draft and check frame layout, component properties and prototype links before handing it over. For a code-to-design transfer, select the real route and capture the relevant sizes and states first. Record which interaction details were represented in the design file.

A portable handoff can include annotated PNGs, licensed SVG assets, a role-to-token map and an interaction table with trigger, target, result and reduced-motion behavior. Identify the artifact actually delivered when the destination file cannot be edited.
