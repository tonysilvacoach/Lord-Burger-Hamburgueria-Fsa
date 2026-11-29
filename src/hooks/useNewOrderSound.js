import { useEffect } from "react";
import { base44 } from "@/api/base44Client";

const playBeep = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
    osc.onended = () => ctx.close();
  } catch (error) {
    // navegador sem áudio disponível: segue sem o alerta sonoro
  }
};

export default function useNewOrderSound() {
  useEffect(() => {
    const unsubscribe = base44.entities.Order.subscribe((event) => {
      if (event.type !== "create") return;
      if (localStorage.getItem("chefflow:sound") === "off") return;
      playBeep();
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);
}