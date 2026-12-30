# Authoring lessons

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

Add an entry to `concepts` in [concepts.js](../src/concepts.js). Its `lesson` must match the published ID. Use the exact source mode and validate both endpoints. For example, a limited first template could accept only well-resolved ground-state branches.

```js
betaMinus:{
  mode:'B-',title:'Beta minus decay',lesson:'beta-minus',
  matches(e){
    return e.mode===this.mode && isTransition(e) && !e.op && !e.note &&
      e.p!=null && !e.node.m && e.child.levels.length===1 &&
      e.child.z===e.node.z+1 && e.child.n===e.node.n-1
  },
  explain({node,child}){
    return `<p>When ${name(node)} becomes ${name(child)}, a neutron changes into a proton.
      The proton count rises from ${node.z} to ${child.z}.</p>`
  }
}
```

The inspector automatically uses a matching concept in both directions. Always read `edge.node` as the parent and `edge.child` as the daughter. Keep estimates, limits and unresolved feeding distinct. For a property, omit `mode` and call `learning.explain(key, record)` from the relevant affordance. Use the existing network and keep user input out of HTML templates.

[learn-ui.js](../src/learn-ui.js) handles the dialogs and non-modal drawer. The controller takes one exploration checkpoint before showing a lesson. Restarting keeps the same return point. A page reload retains only the last ID and zero-based passage index if storage works. Closing the drawer restores the session checkpoint with playback paused.

Extend [the lesson tests](../test/learning.test.js) to verify examples against the bundled records, run `npm test` and `npm run build`, then check the chart and drawer together on wide and narrow screens.
