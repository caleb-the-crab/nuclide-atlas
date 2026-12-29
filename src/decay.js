// The inspector also lists limits and decays without a mapped daughter.
export function isTransition({child,op}){
  return child!=null&&op!=='<'&&op!=='>'
}

export function meetsBranchCutoff({p},cutoff){
  return cutoff===0||p>=cutoff
}

export function traceDecay(selected,cutoff=0){
  const nodes=new Set([selected]),edges=new Set()
  // Set iteration visits newly added daughters once, even when branches meet.
  for(const node of nodes){
    for(const edge of node.out){
      if(!isTransition(edge)||!meetsBranchCutoff(edge,cutoff))continue
      edges.add(edge)
      nodes.add(edge.child)
    }
  }
  // Include direct parents without following their other decay branches.
  for(const edge of selected.parents){
    if(!meetsBranchCutoff(edge,cutoff))continue
    edges.add(edge)
    nodes.add(edge.node)
  }
  return {nodes,edges}
}
