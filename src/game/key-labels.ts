const keyLabels: Record<string, string> = {
  Control: 'Ctrl', Shift: 'Shift', Alt: 'Alt', Space: 'Space', Equal: '=', Minus: '−',
  Backquote: '`', Semicolon: ';',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', PageUp: 'Page Up', PageDown: 'Page Down',
};


export function keyLabel(code: string): string {
  return keyLabels[code] ?? code.replace(/^Key|^Digit/, '');
}

export function canonicalKey(code: string): string {
  return code.replace(/^(Control|Shift|Alt|Meta)(Left|Right)$/, '$1');
}
