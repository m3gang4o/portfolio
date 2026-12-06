import React, { useEffect, useState } from 'react';

const commands = [
  'WELCOME TO MEGAN OS...',
  'LOADING...',
  'INIT: DESIGN DEV DATA',
  '...............',
  'cd ~/PORTFOLIO',
  './OPEN',
];

const storageKey = 'megan-os.boot-complete';

export function recordFirstVisit() {
  try {
    if (window.localStorage.getItem(storageKey) === 'true') return false;
    window.localStorage.setItem(storageKey, 'true');
    return true;
  } catch {
    // Skip the intro if the browser cannot remember that it was shown.
    return false;
  }
}

export default function FirstVisitBoot({ onComplete }) {
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [line, setLine] = useState(0);
  const [letters, setLetters] = useState(0);

  useEffect(() => {
    const dismissOnRestore = event => {
      if (event.persisted) onComplete();
    };
    window.addEventListener('pageshow', dismissOnRestore);
    return () => window.removeEventListener('pageshow', dismissOnRestore);
  }, [onComplete]);

  useEffect(() => {
    let timer;
    if (reducedMotion || (line === commands.length - 1 && letters === commands[line].length)) {
      timer = window.setTimeout(onComplete, 500);
    } else if (letters < commands[line].length) {
      timer = window.setTimeout(() => setLetters(letters + 1), 40);
    } else {
      timer = window.setTimeout(() => {
        setLine(line + 1);
        setLetters(0);
      }, 300);
    }
    return () => window.clearTimeout(timer);
  }, [onComplete, reducedMotion, line, letters]);

  const visibleCommands = reducedMotion ? commands : commands.slice(0, line + 1);

  return (
    <div className="terminal-section" role="status" aria-label="Starting Megan OS">
      <div className="terminal-overlay" aria-hidden="true">
        <div className="terminal-content">
          {visibleCommands.map((command, index) => {
            const typing = !reducedMotion && index === line && letters < command.length;
            return (
              <div key={command} className="command-line visible">
                {typing ? command.slice(0, letters) : command}
                {typing && <span className="terminal-cursor-blink">_</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
