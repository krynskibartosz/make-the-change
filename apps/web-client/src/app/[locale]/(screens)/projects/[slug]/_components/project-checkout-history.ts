// The checkout creates a history entry at the same project URL. Its traversal
// shouldn't replay the chapter hash. Native Back still reaches other entries.
const checkoutTraversals = new WeakSet<PopStateEvent>()

export function markProjectCheckoutTraversal(event: PopStateEvent) {
  checkoutTraversals.add(event)
}

export function isProjectCheckoutTraversal(event: PopStateEvent) {
  return checkoutTraversals.has(event)
}
