import { useState, useRef, useEffect, useCallback } from 'react';

// Rövid ideig látható üzenet (pl. "Mentve!"). Egy időzítőt használunk, amit minden új üzenet újraindít:
// így egy korábbi üzenet időzítője nem tünteti el idő előtt a következőt, és távozáskor sem fut tovább.
// mutat(szoveg) eltűnik ido ms múlva; mutat(szoveg, false) addig marad, amíg új üzenet nem jön.
export function useIdozitettUzenet(ido) {
  const [uzenet, setUzenet] = useState('');
  const idozito = useRef(null);

  useEffect(() => () => clearTimeout(idozito.current), []);

  const mutat = useCallback((szoveg, eltunik = true) => {
    clearTimeout(idozito.current);
    setUzenet(szoveg);
    if (szoveg && eltunik) idozito.current = setTimeout(() => setUzenet(''), ido);
  }, [ido]);

  return [uzenet, mutat];
}
