// Hook personalizado para gerenciar efeitos sonoros nos cards
import { useCallback, useRef } from "react";

// Interface para definir as configurações do som
interface UseSoundEffectProps {
  soundSrc: string;  // Caminho do arquivo de som (ex: "/sounds/hover.mp3")
  volume?: number;   // Volume do som (0 = mudo, 1 = máximo)
}

export const useSoundEffect = ({ soundSrc, volume = 0.3 }: UseSoundEffectProps) => {
  // useRef mantém o objeto de áudio entre renders sem causar recriação
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // useCallback evita que a função seja recriada a cada renderização
  const playSound = useCallback(() => {
    try {
      // Cria o elemento de áudio apenas na primeira vez
      if (!audioRef.current) {
        audioRef.current = new Audio(soundSrc);
        audioRef.current.volume = volume;
        // Pré-carrega o som para tocar mais rápido
        audioRef.current.preload = "auto";
      }
      
      // Reinicia o som do início (permite tocar várias vezes seguidas)
      audioRef.current.currentTime = 0;
      
      // Toca o som e captura qualquer erro
      audioRef.current.play().catch((error) => {
        // Navegadores podem bloquear autoplay, mas isso é normal
        console.log("Som não pode ser reproduzido automaticamente:", error);
      });
    } catch (error) {
      console.error("Erro ao criar áudio:", error);
    }
  }, [soundSrc, volume]);

  return { playSound };
};