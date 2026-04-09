// Hook para gerar som de "click/beep" usando a Web Audio API
// NÃO precisa de arquivos de som baixados - tudo gerado via código!
import { useCallback, useRef } from "react";

interface UseBeepSoundProps {
  frequency?: number;  // Frequência do som em Hz (padrão: 800 - som de click)
  duration?: number;   // Duração em milissegundos (padrão: 100 - bem curto)
  volume?: number;     // Volume de 0 a 1 (padrão: 0.3 - suave)
  type?: OscillatorType; // Tipo de onda: 'sine', 'square', 'sawtooth', 'triangle'
}

export const useBeepSound = ({
  frequency = 800,    // 800Hz = tom de "click" agradável
  duration = 100,     // 100ms = curto como um clique
  volume = 0.25,      // 25% do volume máximo (não agressivo)
  type = "sine",      // Onda senoidal = som suave
}: UseBeepSoundProps = {}) => {
  
  // Referência para manter o AudioContext vivo entre renders
  const audioContextRef = useRef<AudioContext | null>(null);

  // Função que toca o som
  const playBeep = useCallback(() => {
    try {
      // 1. Cria ou reutiliza o AudioContext
      // Usamos window.AudioContext com fallback para webkit (Safari)
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioContextRef.current;

      // 2. Se o contexto está suspenso (política de autoplay do navegador), tenta ativar
      if (ctx.state === "suspended") {
        ctx.resume().then(() => {
          // Após ativar, toca o som
          playBeepInternal(ctx);
        });
        return;
      }

      // 3. Toca o som imediatamente
      playBeepInternal(ctx);
    } catch (error) {
      console.error("Erro ao gerar som:", error);
    }
  }, [frequency, duration, volume, type]);

  // Função interna que realmente gera e toca o som
  const playBeepInternal = (ctx: AudioContext) => {
    // Cria o oscilador (gera a onda sonora)
    const oscillator = ctx.createOscillator();
    // Cria o nó de ganho (controla o volume)
    const gainNode = ctx.createGain();

    // Configura o oscilador
    oscillator.type = type;                    // Tipo da onda
    oscillator.frequency.value = frequency;    // Frequência (tom)

    // Configura o volume inicial
    gainNode.gain.value = volume;

    // Conecta os nós: oscilador -> ganho -> destino (alto-falantes)
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Inicia o som AGORA (ctx.currentTime = momento exato)
    oscillator.start(ctx.currentTime);

    // Para o som após a duração especificada
    // Usamos exponentialRampToValueAtTime para um fade suave (evita clique de corte)
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,                              // Volume praticamente zero
      ctx.currentTime + duration / 1000    // Tempo de fade
    );
    
    // Para o oscilador após a duração + pequeno buffer
    oscillator.stop(ctx.currentTime + duration / 1000 + 0.05);
  };

  return { playBeep };
};