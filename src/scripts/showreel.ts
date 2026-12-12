import { createModal, type ModalController } from './modal';

let controller: { openAndPlay: (trigger?: HTMLElement | null) => void } | undefined;

function formatSeconds(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function initShowreelTheater(root: HTMLElement, initialTrigger?: HTMLElement | null) {
  if (controller) {
    controller.openAndPlay(initialTrigger);
    return;
  }

  const dialog = document.querySelector<HTMLDialogElement>('#showreel-dialog');
  const scrim = document.querySelector<HTMLElement>('[data-reel-scrim]');
  const video = dialog?.querySelector<HTMLVideoElement>('video');
  const toggleBtn = dialog?.querySelector<HTMLButtonElement>('[data-reel-toggle]');
  const muteBtn = dialog?.querySelector<HTMLButtonElement>('[data-reel-mute]');
  const seekInput = dialog?.querySelector<HTMLInputElement>('[data-reel-seek]');
  const timeEl = dialog?.querySelector<HTMLElement>('[data-reel-time]');
  const fullscreenBtn = dialog?.querySelector<HTMLButtonElement>('[data-reel-fullscreen]');
  const closeBtn = dialog?.querySelector<HTMLButtonElement>('[data-reel-close]');
  const controlsBar = dialog?.querySelector<HTMLElement>('[data-reel-controls]');
  const fallback = dialog?.querySelector<HTMLElement>('[data-reel-fallback]');

  if (!dialog || !scrim || !video) return;

  if (fullscreenBtn && !document.fullscreenEnabled) {
    fullscreenBtn.hidden = true;
  }

  const syncPlayState = () => {
    if (!toggleBtn) return;
    const paused = video.paused || video.ended;
    toggleBtn.setAttribute('aria-pressed', String(!paused));
    toggleBtn.setAttribute('aria-label', paused ? 'Play showreel' : 'Pause showreel');
    toggleBtn.dataset.playing = paused ? 'false' : 'true';
  };

  const syncMuteState = () => {
    if (!muteBtn) return;
    muteBtn.setAttribute('aria-pressed', String(video.muted));
    muteBtn.setAttribute('aria-label', video.muted ? 'Unmute showreel' : 'Mute showreel');
    muteBtn.dataset.muted = video.muted ? 'true' : 'false';
  };

  const syncTime = () => {
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const current = video.currentTime || 0;
    if (seekInput && duration > 0) {
      const pct = Math.min(100, Math.max(0, (current / duration) * 100));
      seekInput.value = pct.toFixed(1);
      seekInput.setAttribute('aria-valuetext', `${formatSeconds(current)} of ${formatSeconds(duration)}`);
    }
    if (timeEl) {
      const totalStr = duration > 0 ? formatSeconds(duration) : (dialog.dataset.duration ?? '00:16');
      timeEl.textContent = `${formatSeconds(current)} / ${totalStr}`;
    }
  };

  const enableFallback = () => {
    video.controls = true;
    if (controlsBar) controlsBar.hidden = true;
    if (fallback) fallback.hidden = false;
  };

  const modal: ModalController = createModal(dialog, scrim, {
    focusTarget: () => toggleBtn ?? closeBtn ?? null,
    onAfterClose: () => {
      if (!video.paused) video.pause();
      if (document.fullscreenElement && dialog.contains(document.fullscreenElement)) {
        void document.exitFullscreen().catch(() => {});
      }
      syncPlayState();
    },
  });

  const startPlayback = async () => {
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      enableFallback();
      return;
    }
    try {
      await video.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof DOMException && error.name === 'NotAllowedError' && !video.muted) {
        video.muted = true;
        syncMuteState();
        try {
          await video.play();
          return;
        } catch (retryError) {
          if (retryError instanceof DOMException && retryError.name === 'AbortError') return;
        }
      }
      enableFallback();
    }
  };

  const togglePlay = () => {
    if (video.paused || video.ended) {
      void startPlayback();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    video.muted = !video.muted;
    syncMuteState();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      const target = dialog.querySelector<HTMLElement>('.reel-frame') ?? video;
      void target.requestFullscreen().catch(() => {});
    }
  };

  toggleBtn?.addEventListener('click', togglePlay);
  muteBtn?.addEventListener('click', toggleMute);
  fullscreenBtn?.addEventListener('click', toggleFullscreen);
  closeBtn?.addEventListener('click', () => modal.close());

  seekInput?.addEventListener('input', () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = (Number(seekInput.value) / 100) * video.duration;
    syncTime();
  });

  video.addEventListener('play', syncPlayState);
  video.addEventListener('pause', syncPlayState);
  video.addEventListener('ended', syncPlayState);
  video.addEventListener('volumechange', syncMuteState);
  video.addEventListener('timeupdate', syncTime);
  video.addEventListener('loadedmetadata', syncTime);
  video.addEventListener('error', enableFallback);
  video.querySelector('source')?.addEventListener('error', enableFallback);

  dialog.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'k' || (event.key === ' ' && !(event.target instanceof HTMLButtonElement))) {
      event.preventDefault();
      togglePlay();
    } else if (key === 'm') {
      event.preventDefault();
      toggleMute();
    } else if (key === 'f' && document.fullscreenEnabled) {
      event.preventDefault();
      toggleFullscreen();
    } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target !== seekInput) {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        event.preventDefault();
        video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + (event.key === 'ArrowRight' ? 2 : -2)));
        syncTime();
      }
    }
  });

  syncPlayState();
  syncMuteState();
  syncTime();

  const openAndPlay = (trigger?: HTMLElement | null) => {
    modal.open(trigger ?? root.querySelector<HTMLElement>('[data-reel-launch]'));
    void startPlayback();
  };

  controller = { openAndPlay };

  root.querySelector<HTMLElement>('[data-reel-launch]')?.addEventListener('click', event => {
    openAndPlay(event.currentTarget as HTMLElement);
  });

  document.addEventListener('notebook:open-reel', event => {
    const trigger = (event as CustomEvent<{ trigger?: HTMLElement | null }>).detail?.trigger ?? null;
    openAndPlay(trigger);
  });

  if (initialTrigger) {
    openAndPlay(initialTrigger);
  }
}
