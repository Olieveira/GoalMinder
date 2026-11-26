// Imagens importadas como modulo (o Metro entrega a referencia do asset).
declare module '*.png' {
  import type { ImageSourcePropType } from 'react-native';
  const value: ImageSourcePropType;
  export default value;
}
