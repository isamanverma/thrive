"use client";

import { Keyboard, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { MiuKbd } from "@/components/miu/MiuKbd";
import { useMiuSettings } from "@/hooks/useMiuSettings";
import { MIU_NAME } from "@/lib/miu/constants";
import { clearMiuRecents, updateMiuSettings } from "@/lib/miu/settings";

import { SettingsCardHeader } from "./SettingsCardHeader";
import { ToggleSwitch } from "./SettingsToggle";

const KEYBOARD_TIPS: Array<{ keys: string[]; label: string }> = [
  { keys: ["⌘", "K"], label: "Open or close miu (Ctrl K on Windows/Linux)" },
  { keys: ["↑", "↓"], label: "Move through results" },
  { keys: ["↵"], label: "Run a command or confirm" },
  { keys: ["Esc"], label: "Close miu" },
  { keys: [">"], label: "Search commands only (prefix)" },
  { keys: ["?"], label: "Ask miu a question (prefix)" },
];

const EXAMPLE_PROMPTS = [
  "2 eggs and toast",
  "log lunch yesterday: dal and rice",
  "plan dinner tomorrow: paneer bowl",
  "weigh 82.4",
  "what did I eat yesterday?",
  "dark mode",
];

export function MiuSection() {
  const { settings, recents, hydrated } = useMiuSettings();
  const disabled = !hydrated;

  return (
    <div className="space-y-4">
      <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
        miu is a keyboard-first command palette. These settings stay on this
        device and save automatically.
      </p>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader
          icon={Sparkles}
          title="miu on this device"
          description="Choose where the palette appears on this device."
        />
        <div className="mt-4 divide-y divide-border/60">
          <ToggleSwitch
            checked={settings.enabledOnMobile}
            label="Enable miu on phones and small screens"
            description="Off by default on phones. Turn this on to show the pill and open miu full screen on this device."
            disabled={disabled}
            onToggle={() =>
              updateMiuSettings({
                enabledOnMobile: !settings.enabledOnMobile,
              })
            }
          />
          <ToggleSwitch
            checked={settings.showPill}
            label="Show the miu pill on desktop"
            description="Keep the small pill at the bottom of dashboard pages. ⌘K / Ctrl K still opens miu when the pill is hidden."
            disabled={disabled}
            onToggle={() =>
              updateMiuSettings({ showPill: !settings.showPill })
            }
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader
          icon={Trash2}
          title="Local history"
          description="Recent commands are remembered on this device only."
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {recents.length === 0
              ? "No recent commands saved on this device."
              : `${recents.length} recent ${recents.length === 1 ? "command" : "commands"} saved on this device.`}{" "}
            Chat conversations are never saved.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || recents.length === 0}
            onClick={() => {
              clearMiuRecents();
              toast.success("Local miu history cleared");
            }}
            className="h-8 rounded-full px-3 text-xs"
          >
            Clear history
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-border/70 bg-card px-5 py-5 sm:px-6">
        <SettingsCardHeader
          icon={Keyboard}
          title="Keyboard tips"
          description="Everything works without leaving the keyboard."
        />
        <ul className="mt-4 space-y-2">
          {KEYBOARD_TIPS.map((tip) => (
            <li
              key={tip.label}
              className="flex items-center justify-between gap-3 text-xs text-muted-foreground"
            >
              <span>{tip.label}</span>
              <span className="flex shrink-0 items-center gap-1">
                {tip.keys.map((key) => (
                  <MiuKbd key={key} className="h-6 min-w-6 px-1.5 text-[11px]">
                    {key}
                  </MiuKbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-border/60 pt-3">
          <p className="text-[11px] font-medium text-muted-foreground">
            Try typing in {MIU_NAME}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <span
                key={prompt}
                className="rounded-full border border-border/70 bg-background px-2.5 py-1 text-[11px] text-muted-foreground"
              >
                {prompt}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
