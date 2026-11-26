import { MutedOutlined, SoundOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";
import { useEffect, useSyncExternalStore } from "react";
import { installAudioUnlock, isMuted, setMuted, sounds, subscribeMuted } from "../utils/sound";

/** Navbar button to mute/unmute game sounds (persisted). Also unlocks audio on first gesture. */
const SoundToggle = () => {
  const muted = useSyncExternalStore(subscribeMuted, isMuted);

  useEffect(() => installAudioUnlock(), []);

  const toggle = () => {
    setMuted(!muted);
    // Audible confirmation when turning sound back on.
    if (muted) setTimeout(sounds.ready, 30);
  };

  return (
    <Tooltip title={muted ? "Unmute sounds" : "Mute sounds"}>
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? "Unmute sounds" : "Mute sounds"}
        aria-pressed={muted}
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-ink-800 hover:text-fg"
      >
        {muted ? <MutedOutlined /> : <SoundOutlined />}
      </button>
    </Tooltip>
  );
};

export default SoundToggle;
