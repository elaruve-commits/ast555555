/**
 * Defensive DOM patch for React when browser translation / Google Translate
 * wraps text nodes in <font> tags during live DOM translation.
 * Without this, React's removeChild / insertBefore calls during route switches
 * or state updates throw NotFoundError on nodes moved inside <font> wrappers.
 */
export function installGoogleTranslateDomGuard(): void {
  if (typeof window === 'undefined' || typeof Node === 'undefined') return;
  const proto = Node.prototype as Node & { __dmTranslateGuardInstalled?: boolean };
  if (proto.__dmTranslateGuardInstalled) return;
  proto.__dmTranslateGuardInstalled = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child && child.parentNode !== this) {
      if (typeof console !== 'undefined' && console.debug) {
        console.debug('Skipped removeChild on externally translated DOM node');
      }
      return child;
    }
    return originalRemoveChild.apply(this, [child]) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      if (typeof console !== 'undefined' && console.debug) {
        console.debug('Fallback appendChild for externally translated DOM node');
      }
      return this.appendChild(newNode);
    }
    return originalInsertBefore.apply(this, [newNode, referenceNode]) as T;
  };
}
