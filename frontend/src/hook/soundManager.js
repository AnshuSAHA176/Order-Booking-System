
import waiterSuccessSound from "../assets/sound/waiter-success.mp3";

let waiterAudio = null;

/**
 * Initialize audio instance.
 * Reuses the same instance to avoid unnecessary creation.
 */
const getWaiterAudio = () => {
  if (!waiterAudio) {
    waiterAudio = new Audio(waiterSuccessSound);
    waiterAudio.preload = "auto";
    waiterAudio.volume = 1;
  }

  return waiterAudio;
};

/**
 * Play waiter request success sound.
 */
export const playWaiterSuccessSound = async () => {
  try {
    const audio = getWaiterAudio();

    // Restart sound if it is already playing.
    audio.currentTime = 0;

    await audio.play();
  } catch (error) {
    console.warn("Waiter success sound could not play:", error);
  }
};
