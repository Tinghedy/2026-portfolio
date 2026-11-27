// Author highlights in Blog posts are plain <mark> elements stored in the
// post HTML (the admin editor keeps them via @tiptap/extension-highlight).

/** Wrap every text node the range touches in <mark>, then merge neighbours. */
export function highlightRange(range, root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) =>
      range.intersectsNode(n) && n.textContent.trim() && !n.parentElement.closest("mark")
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  for (let node of nodes) {
    const isStart = node === range.startContainer;
    const isEnd = node === range.endContainer;
    // Split the end first so the start offset stays valid.
    if (isEnd && range.endOffset < node.length) node.splitText(range.endOffset);
    if (isStart && range.startOffset > 0) node = node.splitText(range.startOffset);
    if (!node.textContent) continue;
    const mark = document.createElement("mark");
    node.replaceWith(mark);
    mark.appendChild(node);
  }
  mergeAdjacent(root);
}

/** Unwrap one <mark>, keeping its text. */
export function removeHighlight(mark) {
  const parent = mark.parentNode;
  while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
  mark.remove();
  parent.normalize();
}

function mergeAdjacent(root) {
  root.querySelectorAll("mark").forEach((mark) => {
    let next = mark.nextSibling;
    while (next && next.nodeName === "MARK") {
      while (next.firstChild) mark.appendChild(next.firstChild);
      const gone = next;
      next = next.nextSibling;
      gone.remove();
    }
    mark.normalize();
  });
}
