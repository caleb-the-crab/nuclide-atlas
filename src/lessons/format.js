// For trusted, locally authored lesson text only.
export function reference(url,text){
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}<span class="newTab" aria-hidden="true">↗</span><span class="srOnly"> (opens in a new tab)</span></a>`
}

export function equation(expression,spoken){
  return `<p class="equation" role="math" aria-label="${spoken}">${expression}</p>`
}
