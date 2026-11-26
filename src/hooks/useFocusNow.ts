import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

/**
 * Data e hora atual, renovada sempre que a tela ganha foco (o app antigo
 * recalculava as atividades a cada foco).
 */
export function useFocusNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
    }, []),
  );
  return now;
}
