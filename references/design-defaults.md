# Design defaults

Apply these defaults to new design work and check them on the rendered page. Follow project-specific visual requirements when the brief calls for a particular treatment. Keep facts and proof verifiable.

| Check | Default |
| --- | --- |
| Buttons | Give the action a clear verb. Keep routine labels on one line at supported sizes. With longer translations or enlarged text, stack or widen the controls and allow wrapping if needed to keep the full label readable. Use arrows where they communicate a direction or a distinct action. |
| Separators | Group with spacing and alignment. Use rules when they help people track rows, compare columns or see where a section ends. In prose use spaces, line breaks or ordinary punctuation. |
| Headline framing | Use an eyebrow only when it adds context the headline needs. Skip pills above headlines and decorative section numbering. Label a sequence by number when the order matters to the task. |
| Headline type | Give the headline a coherent treatment. Avoid a single italic word as decoration. Choose a typeface for the subject and the available font files. Skip Instrument Serif as a default. |
| Ground and accents | Use a project-specific color or a neutral ground. Skip default cream backgrounds, blurry glows behind the hero, decorative colored left borders and dithering. A deliberate material treatment, chart key or state indicator should have a concrete job. |
| Icons and status | Use meaningful symbols. Remove decorative sparkle icons and pulsing green dots. Name errors, urgency and the required action in words. Use a real deadline or consequence when it matters and add color or an icon as a supporting cue. |
| Composition | Let sections use the page grid and spacing. Group things in cards when they are comparable objects or need a shared boundary. Avoid putting every section in a card and avoid the generic three-across row of icons and headings. |
| Copy | Cut the words “quiet” and “real” when used as padding. Replace strings of two-word sentences with a complete thought. Keep short functional labels when they tell someone what they can do. |
| Proof | Trace stats, ratings and outcomes to supplied or verifiable sources. Omit unsupported claims. Identify simulated data where a visitor could mistake it for evidence. |
| Scroll and motion | Show content in its settled, readable state as it enters the viewport. Skip blanket fade-on-scroll. Use motion for changes in selection, hierarchy, space or feedback. A static page is a valid choice. |

Inspect the first screen, the main action, the transitions and two successive sections at desktop and phone widths. Read headings and copy aloud. Use automated findings as evidence and check visual composition, meaning and claim provenance with a human-readable pass.

## Optical details when the design calls for them

- Keep hue consistent within a single surface or tonal ramp when it helps the layers read as one material. Let brand, semantic states and contrast determine colors elsewhere. On a colored surface, compare a shadow tinted toward the surrounding surface with a neutral shadow and keep the one that reads as depth.
- If a fade or gradient looks abrupt, tune the positions and opacity of intermediate stops to soften the change. A standard `linear-gradient()` can use eased stops because the gradient direction and the spacing of the stops are separate choices. Keep text contrast over the whole gradient.
- Extend a decorative text highlight slightly on either side if the mark needs space around the glyphs. Keep it inside the layout at a narrow width and keep the text legible with the highlight absent. For display quotations, let the punctuation hang where the layout benefits. Treat `hanging-punctuation: first` as progressive enhancement and keep the normal inline quote legible in browsers without support. [Hanging punctuation specification](https://www.w3.org/TR/css-text-3/#hanging-punctuation).
