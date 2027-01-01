# Authoring lessons

[**Open the Atlas**](https://nuclideatlas.org/) · [README](../README.md) · [Learning guide](learning-guide.md) · [Data and methodology](data.md) · [Sharing views](sharing.md) · Authoring lessons

## Add a lesson

The catalogue in [learning.js](../src/learning.js) lists published lessons in order. Each entry is a locally authored JavaScript object. Put it in `src/lessons/`, import it and add it to `lessons`. Categories group entries automatically. Use a stable, URL-friendly ID independent of the title or category.

Here is a short example of the format.

```js
export const betaMinus={
  id:'beta-minus',title:'Beta minus decay',category:'Radioactive decay',
  description:'Follow the arrow from carbon-14 and count the particles.',
  view:{nucleus:'C-14',layout:'chart',states:'ground',modes:['beta-minus']},
  passages:[
    {title:'Follow the arrow',body:'<p>Find the β− arrow leaving C-14.</p>',
      question:'What happens to the mass number?'},
    {title:'Counting both kinds',body:'<p>It stays at 14. A neutron becomes a proton.</p>'}
  ]
}
```

- Use the [exploration model](sharing.md#using-the-exploration-api) for a complete `view`. Unspecified settings take their defaults. Moving between passages preserves the live scene unless the reader crosses a passage with a new `view`. Resume and **Restore example** use the latest prepared view up to that passage.
- Use trusted, bundled HTML for `body`. Use [reference(url, text) and equation(expression, spoken)](../src/lessons/format.js) for new-tab links and accessible equations. Keep questions plain text. An optional `prompt` supplies compact instructions on a passage without a question.
- Set optional lesson fields `beyond` (HTML) and `reading` (an array of objects with `url`, `title`, `source` and `level`) to append qualifications and reading to the last passage. See [Alpha decay](../src/lessons/alpha-decay.js).

## Attach an explanation

Add an entry to `concepts` in [concepts.js](../src/concepts.js). To open a lesson, set `lesson` to its published ID. The four beta explanations all lead to `beta-decay`. For external reading alone, omit `lesson` and include a `reference(url, text)` in the explanation, as in `doubleBeta`. Match the exact source mode, since `e+` means positron emission alone and `B+` groups electron capture and positron emission.

```js
const betaMinus=beta({
  mode:'B-',title:'Beta minus decay',change:1,
  what:parent=>`A neutron in ${parent} becomes a proton. An electron and an electron antineutrino leave the nucleus.`
})
```

The inspector uses the same concept in both directions. Always read `edge.node` as the parent and `edge.child` as the daughter. For beta decay, `change` gives the change in proton count. The neutron count changes by the opposite amount.

Use `matchesChange` to check the mode, both particle counts and the mapped destination. Limits, unresolved levels and missing daughters have no explanation. Notes in `assigned` identify the daughter’s energy level. The importer’s `capture` note is required for double electron capture because `2B+` can also cover positron emission. Fission and combined cluster entries have multiple possible products by definition. The O-13 breakup leaves no nucleus at all. Use `matchesProducts` for these specific modes to explain the parent entry without drawing an arrow.

Keep the explanation for estimates, unknown percentages and isotope totals, and use `qualification` to say what the data establish. For example, Li-9’s β− share excludes the separate β−n branch. The β−n branch changes the mass number and must never use the β− template.

Check displayed examples against `branchShare(edge)` and `readableLife(node.life,node.lifeDetail)` in [quantities.js](../src/quantities.js). Use the unrounded `edge.p` to test cutoffs. When an exercise uses only central values, say so. A conditional share excludes unobserved delayed modes. An unknown share cannot be treated as zero. The separate `node.possible` entries have no edge or concept button.

For a property, omit `mode` and call `learning.explain(key, record)` from the relevant control. Use the existing network and keep user input out of HTML templates.

[learn-ui.js](../src/learn-ui.js) handles the dialogs and non-modal drawer. The controller takes one exploration checkpoint before showing a lesson. Restarting keeps the same return point. A page reload retains only the last ID and zero-based passage index if storage works. Closing the drawer restores the session checkpoint with playback paused.

Extend [the lesson tests](../test/learning.test.js) to verify examples against the bundled records, run `npm test` and `npm run build`, then check the chart and drawer together on wide and narrow screens.
