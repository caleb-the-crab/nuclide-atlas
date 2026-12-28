// The inspector also lists limits and decays without a mapped daughter.
export function isTransition({child,op}){
  return child!=null&&op!=='<'&&op!=='>'
}

export function traceDecay(selected){
  const nodes=new Set([selected]),edges=new Set()
  // Set iteration visits newly added daughters once, even when branches meet.
  for(const node of nodes){
    for(const edge of node.out){
      if(!isTransition(edge))continue
      edges.add(edge)
      nodes.add(edge.child)
    }
  }
  // Include direct parents without following their other decay branches.
  for(const edge of selected.parents){
    edges.add(edge)
    nodes.add(edge.node)
  }
  return {nodes,edges}
}
